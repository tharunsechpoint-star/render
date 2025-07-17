import {
  Box,
  Button,
  FormControl,
  FormHelperText,
  Grid,
  OutlinedInput,
  Stack,
  Typography,
  useTheme,
} from "@mui/material";
import AppDrawer from "../../components/AppDrawer";
import React, { useEffect, useRef, useState } from "react";
import AccordianTab from "../../components/AccordiaonTab";
import PanelItem from "../../components/PanelItem";
import { inputWidth } from "../../utils/constants";
import { Pattern } from "../../utils/patternEnum";
import { useToast } from "../../components/snackBar/SnackBarComponent";
import dayjs, { Dayjs } from "dayjs";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DemoContainer } from "@mui/x-date-pickers/internals/demo";
import HeaderBtn from "../../components/header/HeaderBtn";
import ReusableDatePicker from "../../components/ReUsableDatePicker";
import ReusableTimePicker from "../../components/ReusableTimePicker";
import { useNavigate, useParams } from "react-router-dom";
import SubscriberList from "./create/SubscriberList";
import type {
  BasePlan,
  DpiPolicy,
  DpiPolicyCreateRequest,
  DpiPolicyProfile,
  DpiPolicyResponse,
  DpiPolicySubscriber,
  DpiPolicyUpdatePayload,
  Plan,
  SelectedAppGroupWithPlan,
} from "./dpiPolicyInterfaces";
import Profile from "./create/Profile";
import AppGroupBlock from "./create/AppGroup";
import BasicPlan from "./create/BasicPlan";
import AppGroupPlan from "./create/AppGroupPlan";
import {
  getAppGroupBlock,
  getSubscribers,
  getDpiPolicyProfiles,
  getBasePlanPolicy,
  getAppGroupsWithPlans,
  checkDpiPolicyExists,
  updateDpiPolicy,
  createDpiPolicy,
  getDpiPolicyByName,
} from "./dpiPolicyService";
import {
  useMutation,
  useQueryClient,
  useQuery,
  useInfiniteQuery,
} from "@tanstack/react-query";

type CreateOrEditDPIPolicyContentProps = {
  isEditMode?: boolean;
  selectedDpiPolicy?: DpiPolicy | null;
  onSuccess: () => void;
};

// Inner component that contains the actual form content
const CreateOrEditDPIPolicyContent = ({
  isEditMode = false,
  selectedDpiPolicy: propSelectedDpiPolicy,
  onSuccess,
}: CreateOrEditDPIPolicyContentProps) => {
  const { showToast } = useToast();
  const theme = useTheme();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { policyName } = useParams<{ policyName: string }>();
  const [name, setName] = useState<string>("");
  const [errorName, setNameError] = useState<string>("");
  const debounceTimer = useRef<number | null>(null);
  const [value, setValue] = useState<number>(0);
  const [selectedDpiPolicy, setSelectedDpiPolicy] = useState<DpiPolicy | null>(
    null
  );

  // Fetch policy data directly in the child component
  const {
    data: directFetchedPolicy,
    isLoading: isDirectFetchLoading,
    isError: isDirectFetchError,
    error: directFetchError,
  } = useQuery({
    queryKey: ["directDpiPolicy", policyName],
    queryFn: async () => {
      if (isEditMode && policyName) {
        try {
          const response = await getDpiPolicyByName(policyName);
          return response.data || null;
        } catch (error) {
          console.error("Error fetching policy:", error);
          throw error;
        }
      }
      return null;
    },
    enabled: isEditMode && !!policyName,
    staleTime: 0, // Always fetch fresh data
    gcTime: 0, // Don't cache (previously called cacheTime in older versions)
    refetchOnMount: true, // Refetch when component mounts
  });

  // Update local state when direct fetch completes
  useEffect(() => {
    if (directFetchedPolicy) {
      setSelectedDpiPolicy(directFetchedPolicy);
      if (isEditMode) {
        setName(directFetchedPolicy.name || "");
      }
    }
  }, [directFetchedPolicy, isEditMode, setName]);

  const [startDate, setStartDate] = useState<Dayjs | null>(null);
  const [endDate, setEndDate] = useState<Dayjs | null>(null);
  const [startTime, setStartTime] = useState<Dayjs | null>(null);
  const [endTime, setEndTime] = useState<Dayjs | null>(null);

  const [openStartDatePicker, setOpenStartDatePicker] = useState(false);
  const [openStartTimePicker, setOpenStartTimePicker] = useState(false);
  const [openEndDatePicker, setOpenEndDatePicker] = useState(false);
  const [openEndTimePicker, setEndTimePicker] = useState(false);

  const [startDateError, setStartDateError] = useState<string | null>(null);
  const [startTimeError, setStartTimeError] = useState<string | null>(null);
  const [endDateError, setEndDateError] = useState<string | null>(null);
  const [endTimeError, setEndTimeError] = useState<string | null>(null);

  const [selectedSubscribers, setSelectedSubscribers] = useState<
    DpiPolicySubscriber[]
  >([]);
  const [dpiPolicyData, setDpiPolicyData] = useState<DpiPolicy | undefined>(
    undefined
  );

  const [selectedAppGroup, setSelectedAppGroup] = useState<any | null>(null);
  const [selectedBasePlan, setSelectedBasePlan] = useState<any | null>(null);

  const [
    selectedProfile,
    setSelectedProfile,
  ] = useState<DpiPolicyProfile | null>(null);
  const [selectedAppGroupPlanPolicy, setSelectedAppGroupPlanPolicy] = useState<{
    [key: string]: { appGroup: AppGroup; plan: Plan };
  }>({});

  const [isSubscribersTabOpened, setIsSubscribersTabOpened] = useState<boolean>(
    false
  );
  const [subscribersChanged, setSubscribersChanged] = useState<boolean>(false);
  const [isProfileTabOpened, setIsProfileTabOpened] = useState<boolean>(false);
  const [isAppGroupTabOpened, setIsAppGroupTabOpened] = useState<boolean>(
    false
  );
  const [isBasicPlanTabOpened, setIsBasicPlanTabOpened] = useState<boolean>(
    false
  );
  const [isAppGroupPlanTabOpened, setIsAppGroupPlanTabOpened] = useState<
    boolean
  >(false);

  // Centralized API calls for subscribers with infinite scrolling

  const PAGE_SIZE = 20; // Number of subscribers to fetch per page

  // Debug counter to track API calls in edit mode

  const apiCallCount = useRef<number>(0);

  // Use a stable reference for the policy name that won't change during renders

  const policyNameRef = useRef<string | undefined>(undefined);

  // Track whether the component is mounted to prevent API calls during unmount

  const isMountedRef = useRef<boolean>(true);

  // Cleanup function to prevent API calls when unmounting

  useEffect(() => {
    isMountedRef.current = true;

    return () => {
      // Mark component as unmounted to prevent further API calls

      isMountedRef.current = false;

      console.log("Component unmounting - preventing further API calls");
    };
  }, []);

  useEffect(() => {
    // Only update the ref if component is mounted and we have a valid name and it's different

    if (
      isMountedRef.current &&
      isEditMode &&
      selectedDpiPolicy?.name &&
      policyNameRef.current !== selectedDpiPolicy.name
    ) {
      console.log(
        `Setting stable policy name reference: ${selectedDpiPolicy.name}`
      );

      policyNameRef.current = selectedDpiPolicy.name;
    }
  }, [isEditMode, selectedDpiPolicy]);

  // Infinite query that handles both create and edit modes

  const {
    data: subscribersInfiniteData,

    isLoading: isLoadingSubscribers,

    isError: isErrorSubscribers,

    error: subscribersError,

    fetchNextPage,

    hasNextPage,

    isFetchingNextPage,

    refetch: refetchSubscribers,
  } = useInfiniteQuery({
    queryKey: ["subscribers", isEditMode ? selectedDpiPolicy?.name : undefined],

    // In create mode: always enabled (as before)

    // In edit mode: only enabled when tab is open AND we have policy data

    enabled:
      !isEditMode || (isSubscribersTabOpened && !!selectedDpiPolicy?.name),

    // Standard caching settings

    staleTime: 60 * 1000, // 1 minute

    gcTime: 5 * 60 * 1000, // 5 minutes

    refetchOnWindowFocus: false,

    refetchOnMount: false,

    initialPageParam: 0,

    queryFn: async ({ pageParam }) => {
      let result;

      if (isEditMode && selectedDpiPolicy?.name) {
        console.log(
          `Executing subscribers queryFn in EDIT mode with policy=${selectedDpiPolicy.name}, pageParam=${pageParam}`
        );

        result = await getSubscribers(
          {
            searchString: "",

            chunkSize: PAGE_SIZE,

            initialOffset: pageParam,
          },
          selectedDpiPolicy.name
        );
      } else {
        console.log(
          `Executing subscribers queryFn in CREATE mode with pageParam=${pageParam}`
        );

        result = await getSubscribers({
          searchString: "",

          chunkSize: PAGE_SIZE,

          initialOffset: pageParam,
        });
      }

      console.log("API result for subscribers", {
        isEditMode,

        pageParam,

        policyName: isEditMode ? selectedDpiPolicy?.name : "none",

        totalResults: result?.data?.all?.length || 0,
      });

      return result;
    },

    getNextPageParam: (lastPage: any, allPages: any[]): number | undefined => {
      // If we have fewer results than page size, we've reached the end

      if (!lastPage?.data?.all) return undefined;

      const hasMore = lastPage.data.all.length === PAGE_SIZE;

      if (!hasMore) return undefined;

      // Calculate next offset based on current pages

      return allPages.length * PAGE_SIZE;
    },
  });

  // Process the infinite data into a format compatible with existing code

  const subscribersData = React.useMemo(() => {
    // Extract all subscribers from all pages with proper type checking

    const allSubscribers =
      subscribersInfiniteData?.pages.flatMap((page: any) => {
        // Safely handle the type by checking existence first

        return page?.data?.all ?? [];
      }) || [];

    // Get selected subscribers from the first page (typically comes with the first API call)

    const selectedSubscribers =
      subscribersInfiniteData?.pages[0]?.data?.selected ?? [];

    return {
      all: allSubscribers,

      selected: selectedSubscribers,
    };
  }, [subscribersInfiniteData]);

  // Handle subscriber tab opening and closing - simplified

  useEffect(() => {
    if (isSubscribersTabOpened) {
      console.log("Subscriber tab opened");

      // Load from localStorage when tab opens

      const storedSubscribers = localStorage.getItem("selectedSubscribers");

      if (storedSubscribers && storedSubscribers !== "null") {
        try {
          const parsed = JSON.parse(storedSubscribers);

          if (Array.isArray(parsed)) {
            setSelectedSubscribers(parsed);
          }
        } catch (error) {
          console.error("Error parsing subscribers from localStorage:", error);
        }
      }
    }
  }, [isSubscribersTabOpened]);

  // Simple debug logging for pagination

  useEffect(() => {
    console.log("Pagination state updated", {
      hasNextPage,
      isFetchingNextPage,
    });
  }, [hasNextPage, isFetchingNextPage]);

  // Centralized API calls for profiles
  const {
    data: profilesData = { all: [], selected: [] },
    isLoading: isLoadingProfiles,
    isError: isErrorProfiles,
    error: profilesError,
    refetch: refetchProfiles,
  } = useQuery({
    queryKey: ["profiles", selectedDpiPolicy?.name, isEditMode],
    queryFn: () =>
      isEditMode
        ? getDpiPolicyProfiles(selectedDpiPolicy?.name)
        : getDpiPolicyProfiles(),
    select: (apiResponse) => ({
      all: apiResponse.data.all ?? [],
      selected: apiResponse.data.selected ?? [],
    }),
    // Fetch only once when component mounts
    staleTime: Infinity,
    refetchOnMount: "always",
    refetchOnWindowFocus: false,
    enabled: !isEditMode || (isEditMode && !!selectedDpiPolicy?.name),
  });

  // Add an effect to refetch subscribers when selectedDpiPolicy changes in edit mode
  useEffect(() => {
    if (isEditMode && selectedDpiPolicy?.name) {
      refetchSubscribers();
      refetchProfiles();
    }
  }, [isEditMode, selectedDpiPolicy, refetchSubscribers, refetchProfiles]);

  // Centralized API calls for base plans - will be loaded only when tab is opened
  const {
    data: basePlansData = { all: [], selected: null, grayOut: [] },
    isLoading: isLoadingBasePlans,
    isError: isErrorBasePlans,
    error: basePlansError,
    refetch: refetchBasePlans,
  } = useQuery({
    queryKey: [
      "basePlans",
      selectedDpiPolicy?.name,
      isEditMode,
      isBasicPlanTabOpened,
    ],
    queryFn: () => {
      // Get selected policies from AppGroupPlan tab
      const selectedPolicies = Object.values(
        selectedAppGroupPlanPolicy || {}
      ).map((item) => item.plan?.name || "");
      return isEditMode
        ? getBasePlanPolicy(
            selectedPolicies.length > 0 ? selectedPolicies : [],
            selectedDpiPolicy?.name
          )
        : getBasePlanPolicy(
            selectedPolicies.length > 0 ? selectedPolicies : []
          );
    },
    select: (apiResponse) => {
      return {
        all: apiResponse.data.all ?? [],
        selected:
          apiResponse.data.selected && apiResponse.data.selected.length > 0
            ? apiResponse.data.selected[0]
            : null,
        grayOut: apiResponse.data.grayOut ?? [],
      };
    },
    staleTime: 0, // Set to 0 to ensure it refetches every time the tab is visited
    gcTime: Infinity, // Never remove from cache
    refetchOnWindowFocus: false,
    enabled: isBasicPlanTabOpened, // Only enabled when the Basic Plan tab is opened
    retry: false,
  });

  // Centralized API calls for app groups with plans - will be loaded only when tab is opened
  const {
    data: appGroupsWithPlansData = {
      all: { appGroups: [], plans: [] },
      selected: [],
      grayOut: [],
    },
    isLoading: isLoadingAppGroupsWithPlans,
    isError: isErrorAppGroupsWithPlans,
    error: appGroupsWithPlansError,
    refetch: refetchAppGroupsWithPlans,
  } = useQuery({
    queryKey: [
      "appGroupsWithPlans",
      selectedDpiPolicy?.name,
      isEditMode,
      isAppGroupPlanTabOpened,
    ],
    queryFn: () => {
      const appGroupBlock = selectedAppGroup
        ? selectedAppGroup.name
        : undefined;
      const basePlan = selectedBasePlan ? selectedBasePlan.name : undefined;
      return isEditMode
        ? getAppGroupsWithPlans(
            selectedDpiPolicy?.name,
            appGroupBlock,
            basePlan
          )
        : getAppGroupsWithPlans(undefined, appGroupBlock, basePlan);
    },
    select: (apiResponse) => {
      const result = {
        all: apiResponse.data.all ?? { appGroups: [], plans: [] },
        selected: apiResponse.data.selected ?? [],
        grayOut: apiResponse.data.grayOut ?? [],
      };
      return result;
    },
    staleTime: 0, // Set to 0 to ensure it refetches every time the tab is visited
    gcTime: Infinity, // Never remove from cache
    refetchOnWindowFocus: false,
    enabled: isAppGroupPlanTabOpened, // Only enabled when the App Group Plan tab is opened
    retry: false,
  });

  // Centralized API calls for app groups - will be loaded only when tab is opened
  // Define proper types for app group data
  type AppGroup = {
    id: number;
    name: string;
  };

  type AppGroupData = {
    all: AppGroup[];
    selected: AppGroup | null;
    grayOut: AppGroup[];
  };

  const {
    data: appGroupsData = {
      all: [],
      selected: null,
      grayOut: [],
    } as AppGroupData,
    isLoading: isLoadingAppGroups,
    isError: isErrorAppGroups,
    error: appGroupsError,
    refetch: refetchAppGroups,
  } = useQuery({
    queryKey: [
      "appGroups",
      selectedDpiPolicy?.name,
      isEditMode,
      isAppGroupTabOpened,
    ],
    queryFn: () => {
      const selectedAppGroups = Object.values(
        selectedAppGroupPlanPolicy || {}
      ).map((item) => item.appGroup.name);
      return isEditMode
        ? getAppGroupBlock(
            selectedAppGroups.length > 0 ? selectedAppGroups : [],
            selectedDpiPolicy?.name
          )
        : getAppGroupBlock(
            selectedAppGroups.length > 0 ? selectedAppGroups : []
          );
    },
    select: (apiResponse): AppGroupData => {
      return {
        all: apiResponse.data.all ?? [],
        selected:
          apiResponse.data.selected && apiResponse.data.selected.length > 0
            ? apiResponse.data.selected[0]
            : null,
        grayOut: apiResponse.data.grayOut ?? [],
      };
    },
    staleTime: 0,
    gcTime: Infinity,
    refetchOnWindowFocus: false,
    enabled: isAppGroupTabOpened,
    retry: false,
  });

  // Use the base plans data directly instead of making a duplicate API call
  const basicPlansData = {
    all: basePlansData.all ?? [],
    selected: null,
    grayOut: basePlansData.grayOut ?? [],
  };
  const isLoadingBasicPlans = isLoadingBasePlans;
  const isErrorBasicPlans = isErrorBasePlans;
  const basicPlansError = basePlansError;

  // Effect to set the selected basic plan when API data is loaded in edit mode
  useEffect(() => {
    if (isEditMode && selectedDpiPolicy?.basePlanPolicy) {
      setSelectedBasePlan(selectedDpiPolicy.basePlanPolicy);
      localStorage.setItem(
        "selectedBasicPlan",
        JSON.stringify(selectedDpiPolicy.basePlanPolicy)
      );
    }
    if (
      isEditMode &&
      selectedDpiPolicy?.appGroupBlocks &&
      selectedDpiPolicy.appGroupBlocks.length > 0
    ) {
      setSelectedAppGroup(selectedDpiPolicy.appGroupBlocks[0].appGroup);
      localStorage.setItem(
        "selectedAppGroup",
        JSON.stringify(selectedDpiPolicy.appGroupBlocks[0].appGroup)
      );
    }
  }, [isEditMode, selectedDpiPolicy]);

  // State for subscriber search with debounce

  const [subscriberSearchQuery, setSubscriberSearchQuery] =
    useState<string>("");

  const [debouncedSubscriberSearchQuery, setDebouncedSubscriberSearchQuery] =
    useState<string>("");

  const subscriberSearchDebounce = useRef<number | null>(null);

  // Handle search with debounce for infinite query

  useEffect(() => {
    // Clear any existing timer

    if (subscriberSearchDebounce.current) {
      clearTimeout(subscriberSearchDebounce.current);
    }

    // Set a new timeout

    subscriberSearchDebounce.current = setTimeout(() => {
      setDebouncedSubscriberSearchQuery(subscriberSearchQuery);
    }, 500); // 500ms debounce

    return () => {
      // Cleanup

      if (subscriberSearchDebounce.current) {
        clearTimeout(subscriberSearchDebounce.current);
      }
    };
  }, [subscriberSearchQuery]);

  // Refetch subscribers when search query changes

  const searchQueryKey = debouncedSubscriberSearchQuery;

  // Create a new infinite query for search

  const {
    data: searchSubscribersData,

    isLoading: isSearchingSubscribers,

    fetchNextPage: fetchNextSearchPage,

    hasNextPage: hasNextSearchPage,

    isFetchingNextPage: isFetchingNextSearchPage,

    refetch: refetchSearch,
  } = useInfiniteQuery({
    queryKey: ["subscribers-search", searchQueryKey, selectedDpiPolicy?.name],

    initialPageParam: 0,

    staleTime: 0,

    refetchOnWindowFocus: false,

    queryFn: async ({ pageParam }) => {
      return getSubscribers(
        {
          searchString: searchQueryKey,

          chunkSize: PAGE_SIZE,

          initialOffset: pageParam,
        },
        isEditMode ? selectedDpiPolicy?.name : undefined
      );
    },

    getNextPageParam: (lastPage: any, allPages: any[]): number | undefined => {
      if (!lastPage?.data?.all) return undefined;

      const hasMore = lastPage.data.all.length === PAGE_SIZE;

      if (!hasMore) return undefined;

      return allPages.length * PAGE_SIZE;
    },

    // Only enable search query when we have at least 1 character

    // enabled: searchQueryKey.length >= 1 && (!isEditMode || (isEditMode && !!selectedDpiPolicy?.name)),
  });

  // Create a merged subscribers object that prioritizes search results when available

  const mergedSubscribersData = React.useMemo(() => {
    // Check if we're in search mode

    const isSearchMode = searchQueryKey.length >= 1;

    // When searching, use search results; otherwise use regular data

    if (isSearchMode && searchSubscribersData) {
      const searchAllSubscribers = searchSubscribersData.pages.flatMap(
        (page: any) => {
          return page?.data?.all ?? [];
        }
      );

      return {
        all: searchAllSubscribers,

        selected: subscribersData.selected,

        isSearchActive: true,
      };
    }

    // Default to regular data

    return {
      all: subscribersData.all,

      selected: subscribersData.selected,

      isSearchActive: false,
    };
  }, [subscribersData, searchSubscribersData, searchQueryKey]);

  // Add an effect to refetch subscribers when selectedDpiPolicy changes in edit mode

  useEffect(() => {
    if (isEditMode && selectedDpiPolicy?.name) {
      refetchSubscribers();

      if (searchQueryKey.length >= 1) {
        refetchSearch();
      }

      refetchProfiles();
    }
  }, [
    isEditMode,

    selectedDpiPolicy,

    refetchSubscribers,

    refetchSearch,

    searchQueryKey,

    refetchProfiles,
  ]);

  // Fetch DPI policy data when in edit mode
  useEffect(() => {
    // Only fetch if in edit mode and we have a policy name
    if (isEditMode && selectedDpiPolicy?.name) {
      const fetchDpiPolicyData = async () => {
        try {
          const response = await getDpiPolicyByName(selectedDpiPolicy.name);
          const policyData = response.data;
          setDpiPolicyData(policyData);
          // Store basePlanPolicy in selectedBasePlan
          if (policyData?.basePlanPolicy) {
            setSelectedBasePlan(policyData.basePlanPolicy);
            localStorage.setItem(
              "selectedBasicPlan",
              JSON.stringify(policyData.basePlanPolicy)
            );
          }

          // Store appGroupBlocks in selectedAppGroup
          if (
            policyData?.appGroupBlocks &&
            policyData.appGroupBlocks.length > 0
          ) {
            const appGroup = policyData.appGroupBlocks[0].appGroup;
            setSelectedAppGroup(appGroup);
            localStorage.setItem("selectedAppGroup", JSON.stringify(appGroup));
          }

          // Store appGroupDpiPolicies in selectedAppGroupPlanPolicy in required format
          if (
            policyData?.appGroupDpiPolicies &&
            policyData.appGroupDpiPolicies.length > 0
          ) {
            const appGroupPlanPolicies: {
              [key: string]: { appGroup: AppGroup; plan: Plan };
            } = {};

            policyData.appGroupDpiPolicies.forEach((policy) => {
              if (policy.appGroup && policy.planPolicy) {
                const key = `${policy.appGroup.id.toString()}`;
                appGroupPlanPolicies[key] = {
                  appGroup: policy.appGroup,
                  plan: policy.planPolicy,
                };
              }
            });

            if (Object.keys(appGroupPlanPolicies).length > 0) {
              setSelectedAppGroupPlanPolicy(appGroupPlanPolicies);
              localStorage.setItem(
                "selectedAppGroupPlanPolicy",
                JSON.stringify(appGroupPlanPolicies)
              );
              setProcessedAppGroupPlanData(true);
            }
          }
        } catch (error) {
          console.error("Error fetching DPI policy data:", error);
        }
      };

      fetchDpiPolicyData();
    }

    // Clear any previous local changes flags when we're opening a new/edit policy
    localStorage.removeItem("subscribersHasLocalChanges");
    localStorage.removeItem("appGroupPlanHasLocalChanges");

    return () => {
      // Clean up localStorage when component unmounts
      if (!isEditMode) {
        localStorage.removeItem("selectedSubscribers");
        localStorage.removeItem("selectedProfile");
        localStorage.removeItem("selectedAppGroup");
        localStorage.removeItem("selectedBasicPlan");
        localStorage.removeItem("selectedAppGroupPlanPolicy");
        localStorage.removeItem("subscribersHasLocalChanges");
        localStorage.removeItem("appGroupPlanHasLocalChanges");
      }
    };
  }, [isEditMode]);

  useEffect(() => {
    localStorage.setItem("selectedAppGroupPlanPolicy", JSON.stringify({}));
  }, []);
  // Initialize subscribers and profile data from selected policy or API
  useEffect(() => {
    if (isEditMode && selectedDpiPolicy) {
      // In edit mode, initialize with selected policy data
      if (
        selectedDpiPolicy.subscribers &&
        selectedDpiPolicy.subscribers.length > 0
      ) {
        localStorage.setItem(
          "selectedSubscribers",
          JSON.stringify(selectedDpiPolicy.subscribers)
        );
        setSelectedSubscribers(selectedDpiPolicy.subscribers);
      }

      if (selectedDpiPolicy.profile) {
        localStorage.setItem(
          "selectedProfile",
          JSON.stringify(selectedDpiPolicy.profile)
        );
        setSelectedProfile(selectedDpiPolicy.profile);
      }
    } else {
      // In create mode, use API data when it arrives
      if (subscribersData.selected && subscribersData.selected.length > 0) {
        localStorage.setItem(
          "selectedSubscribers",
          JSON.stringify(subscribersData.selected)
        );
        setSelectedSubscribers(subscribersData.selected);
      } else {
        localStorage.setItem("selectedSubscribers", JSON.stringify([]));
      }

      if (profilesData.selected && profilesData.selected.length > 0) {
        localStorage.setItem(
          "selectedProfile",
          JSON.stringify(profilesData.selected[0])
        );
        setSelectedProfile(profilesData.selected[0]);
      } else {
        localStorage.setItem("selectedProfile", JSON.stringify(null));
      }
    }
  }, [
    isEditMode,
    selectedDpiPolicy,
    subscribersData.selected,
    profilesData.selected,
  ]);

  // Initialize app group and basic plan data separately
  useEffect(() => {
    if (!isEditMode) {
      if (appGroupsData.selected) {
        localStorage.setItem(
          "selectedAppGroup",
          JSON.stringify(appGroupsData.selected)
        );
        setSelectedAppGroup(appGroupsData.selected);
      } else {
        localStorage.setItem("selectedAppGroup", JSON.stringify(null));
      }
    }
  }, [isEditMode, appGroupsData.selected]);

  useEffect(() => {
    if (!isEditMode) {
      if (basicPlansData.selected) {
        localStorage.setItem(
          "selectedBasicPlan",
          JSON.stringify(basicPlansData.selected)
        );
        setSelectedBasePlan(basicPlansData.selected);
      } else {
        localStorage.setItem("selectedBasicPlan", JSON.stringify(null));
      }
    }
  }, [isEditMode, basicPlansData.selected]);

  // Handle app group plan data with its own useEffect
  // to avoid dependency cycles
  const [processedAppGroupPlanData, setProcessedAppGroupPlanData] = useState(
    false
  );

  useEffect(() => {
    // Check if we've already processed this data to avoid loops
    if (
      !processedAppGroupPlanData &&
      !isEditMode &&
      appGroupsWithPlansData.selected
    ) {
      if (appGroupsWithPlansData.selected.length > 0) {
        // Convert the array format from the API to the expected object format for the state
        const formattedAppGroupPlanPolicy = appGroupsWithPlansData.selected.reduce(
          (
            acc: { [key: string]: { appGroup: AppGroup; plan: Plan } },
            item: SelectedAppGroupWithPlan
          ) => {
            if (item.appGroups && item.plans) {
              // Use the appGroups.id as the key and transform to the expected format
              acc[item.appGroups.id.toString()] = {
                appGroup: item.appGroups,
                plan: item.plans,
              };
            }
            return acc;
          },
          {}
        );

        localStorage.setItem(
          "selectedAppGroupPlanPolicy",
          JSON.stringify(formattedAppGroupPlanPolicy)
        );
        setSelectedAppGroupPlanPolicy(formattedAppGroupPlanPolicy);
      } else {
        localStorage.setItem("selectedAppGroupPlanPolicy", JSON.stringify({}));
        setSelectedAppGroupPlanPolicy({});
      }
      setProcessedAppGroupPlanData(true);
    }
  }, [isEditMode, appGroupsWithPlansData.selected, processedAppGroupPlanData]);

  useEffect(() => {
    if (
      isEditMode &&
      selectedDpiPolicy?.appGroupDpiPolicies &&
      !processedAppGroupPlanData
    ) {
      const appGroupPlanPolicies: {
        [key: string]: { appGroup: AppGroup; plan: Plan };
      } = {};
      selectedDpiPolicy.appGroupDpiPolicies.forEach((policy) => {
        if (policy.appGroup && policy.planPolicy) {
          const key = `${policy.appGroup.id.toString()}`;
          appGroupPlanPolicies[key] = {
            appGroup: policy.appGroup,
            plan: policy.planPolicy,
          };
        }
      });

      if (Object.keys(appGroupPlanPolicies).length > 0) {
        localStorage.setItem(
          "selectedAppGroupPlanPolicy",
          JSON.stringify(appGroupPlanPolicies)
        );
        setSelectedAppGroupPlanPolicy(appGroupPlanPolicies);
      }
      setProcessedAppGroupPlanData(true);
    }
  }, [isEditMode, selectedDpiPolicy, processedAppGroupPlanData]);

  const handleSubscribersSelection = (subscribers: DpiPolicySubscriber[]) => {
    setSelectedSubscribers(subscribers);
    setSubscribersChanged(true);
    localStorage.setItem("selectedSubscribers", JSON.stringify(subscribers));

    // Also update dpiPolicyData if it exists, to ensure consistency
    if (dpiPolicyData) {
      setDpiPolicyData({
        ...dpiPolicyData,
        subscribers: subscribers,
      });
    }
  };

  const handleProfileSelection = (profile: DpiPolicyProfile | null) => {
    setSelectedProfile(profile);
    localStorage.setItem("selectedProfile", JSON.stringify(profile));
  };

  const handleAppGroupSelection = (appGroup: AppGroup | null) => {
    setSelectedAppGroup(appGroup);
    localStorage.setItem("selectedAppGroup", JSON.stringify(appGroup));
  };

  const handleBasicPlanSelection = (basicPlan: BasePlan | null) => {
    setSelectedBasePlan(basicPlan);
    localStorage.setItem("selectedBasicPlan", JSON.stringify(basicPlan));
  };

  const handleAppGroupPlanPolicySelection = (policy: {
    [key: string]: { appGroup: AppGroup; plan: Plan };
  }) => {
    setSelectedAppGroupPlanPolicy(policy);
    localStorage.setItem("selectedAppGroupPlanPolicy", JSON.stringify(policy));
    localStorage.setItem("appGroupPlanHasLocalChanges", "true");
  };

  const tabsArr =
    name === "SHUNTING Policy"
      ? [
          { label: "Name", value: 0, selectCount: 0 },
          {
            label: "Subscriber List",
            value: 1,
            selectCount: 0,
          },
          {
            label: "Profile",
            value: 2,
            selectCount: 0,
          },
        ]
      : [
          { label: "Name", value: 0, selectCount: 0 },
          {
            label: "Subscriber List",
            value: 1,
            selectCount: 0,
          },
          {
            label: "Profile",
            value: 2,
            selectCount: 0,
          },
          {
            label: "App Group",
            value: 3,
            selectCount: 0,
          },
          {
            label: "Basic Plan Policy",
            value: 4,
            selectCount: 0,
          },
          {
            label: "App Group Plan Policy",
            value: 5,
            selectCount: 0,
          },
          // {
          //   label: "Schedule",
          //   value: 7,
          //   selectCount: 0,
          // },
        ];

  const createDpiPolicyMutation = useMutation<
    DpiPolicyResponse,
    Error,
    DpiPolicyCreateRequest
  >({
    mutationFn: (payload: DpiPolicyCreateRequest) => createDpiPolicy(payload),
    onSuccess: (response) => {
      showToast(response.message, "success", 3000);
      onSuccess();
    },
    onError: (error) => {
      console.error("Error creating DPI policy:", error);
      const errorMessage =
        (error as any).response?.data?.message || "Unknown error occurred";
      showToast(`Failed to create DPI policy - ${errorMessage}`, "error", 3000);
    },
  });

  const updateDpiPolicyMutation = useMutation<
    DpiPolicyResponse,
    Error,
    DpiPolicyUpdatePayload
  >({
    mutationFn: (payload: DpiPolicyUpdatePayload) => updateDpiPolicy(payload),
    onSuccess: (response) => {
      showToast(response.message, "success", 3000);
      onSuccess();
    },
    onError: (error) => {
      console.error("Error updating DPI policy:", error);
      const errorMessage =
        (error as any).response?.data?.message || "Unknown error occurred";
      showToast(`Failed to update DPI policy - ${errorMessage}`, "error", 3000);
    },
  });

  const checkNameExists = async (groupName: string) => {
    try {
      const response = await checkDpiPolicyExists(groupName);
      if (response.data.isExists) {
        setNameError("Policy already exists");
      } else {
        isNameValid(groupName);
      }
    } catch (error) {
      console.error("Error checking if DPI policy exists:", error);
    }
  };

  // We don't need to track first render anymore as we've simplified the implementation

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);

    // Reset all tab flags first
    setIsSubscribersTabOpened(false);
    setIsProfileTabOpened(false);
    setIsAppGroupTabOpened(false);
    setIsBasicPlanTabOpened(false);
    setIsAppGroupPlanTabOpened(false);

    // Set tab opened flags - API calls will be triggered automatically by the enabled flag in useQuery
    switch (newValue) {
      case 0: // Subscribers tab
        setIsSubscribersTabOpened(true);
        break;
      case 1: // Subscriber List tab
        setIsSubscribersTabOpened(true);
        break;
      case 2: // Profile tab
        setIsProfileTabOpened(true);
        break;
      case 3: // App Group tab
        setIsAppGroupTabOpened(true);
        break;
      case 4: // Basic Plan tab
        setIsBasicPlanTabOpened(true);
        break;
      case 5: // App Group Plan tab
        setIsAppGroupPlanTabOpened(true);

        // Load app group plan policy from localStorage if it exists
        const savedState = localStorage.getItem("selectedAppGroupPlanPolicy");
        if (savedState) {
          try {
            const parsedState = JSON.parse(savedState);
            setSelectedAppGroupPlanPolicy(parsedState);
          } catch (error) {
            console.error("Error loading saved app group plan state:", error);
          }
        }
        break;
      default:
        break;
    }
  };

  const isNameValid = (newName: string) => {
    const nameRegex = new RegExp(Pattern.POLICY_NAME);
    const isValid = nameRegex.test(newName);
    if (isValid) {
      if (newName.length < 4) {
        setNameError("minimum 4 characters required");
      } else {
        setNameError("");
      }
    } else {
      setNameError("Special characters not allowed except '_' , '-'");
    }
  };
  const handleNameChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const newName = event.target.value;
    setName(newName);
    isNameValid(newName);
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current); // Clear existing timeout if the user types again
    }

    debounceTimer.current = setTimeout(() => {
      checkNameExists(newName); // Call API after debounce delay
    }, 500);
  };
  const handleSubmitName = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setValue(1);
    setName(name);
  };

  const handleBack = () => {
    setValue((prev) => (prev > 0 ? prev - 1 : 0));
  };
  const handleNext = () => {
    setValue((prev) =>
      prev < tabsArr.length - 1 ? prev + 1 : tabsArr.length - 1
    );
  };

  const handlekeyEnter = (event: React.KeyboardEvent) => {
    if (
      event.type === "keydown" &&
      (event as React.KeyboardEvent).key === "Enter"
    ) {
      handleNext();
    }
  };

  const handleApplyClick = async () => {
    if (isValidPayload(true)) {
      const requestData = {
        name: name,
        subscribers: selectedSubscribers.map(
          (subscriber) => subscriber.subscriberId
        ),
        profile: selectedProfile?.name || "",
        appGroup: selectedAppGroup ? [selectedAppGroup.name] : [],
        basePlan: selectedBasePlan ? selectedBasePlan.name : "",
        appGroupPlan: Object.values(selectedAppGroupPlanPolicy).map(
          (policy) => ({
            appGroup: policy.appGroup.name,
            appPlan: policy.plan.name,
          })
        ),
      };

      createDpiPolicyMutation.mutate(requestData);
    }
  };

  const handleApplyChanges = () => {
    if (isEditMode && selectedDpiPolicy) {
      const updatedFields: DpiPolicyUpdatePayload = {
        name: selectedDpiPolicy.name,
      };

      // Always use selectedSubscribers if there have been changes, otherwise fallback to original data
      if (subscribersChanged || selectedSubscribers.length > 0) {
        updatedFields.subscribers = selectedSubscribers.map(
          (sub) => sub.subscriberId
        );
      } else if (
        dpiPolicyData?.subscribers &&
        dpiPolicyData.subscribers.length > 0
      ) {
        updatedFields.subscribers = dpiPolicyData.subscribers.map(
          (sub) => sub.subscriberId
        );
      }

      // Always include profile in the payload
      updatedFields.profile = selectedProfile?.name;

      if (selectedAppGroup) {
        updatedFields.appGroup = [selectedAppGroup.name];
      }

      if (selectedBasePlan) {
        updatedFields.basePlan = selectedBasePlan.name;
      }

      updatedFields.appGroupPlan =
        Object.entries(selectedAppGroupPlanPolicy).map(
          ([key, { appGroup, plan }]) => ({
            appGroup: appGroup.name,
            appPlan: plan.name,
          })
        ) || [];

      updateDpiPolicyMutation.mutate(updatedFields);
    }
  };

  const isValidPayload = (defaultCheck = true) => {
    if (defaultCheck) {
      if (name.length === 0) {
        showToast("Name is required", "error", 3000);
        setValue(0);
      } else {
        return true;
      }
    }
    return true;
  };

  const handleStartDateChange = (newValue: Dayjs | null) => {
    setStartDate(newValue);
    // validateDateTime(newValue, startTime, endDate, endTime);
    validateStartDate(endDate, newValue);
  };

  const handleEndDateChange = (newValue: Dayjs | null) => {
    setEndDate(newValue);
    // validateDateTime(startDate, startTime, newValue, endTime);
    validateEndDate(newValue, startDate);
  };

  const handleStartTimeChange = (newValue: Dayjs | null) => {
    setStartTime(newValue);
    validateStartTime(endTime, newValue);
    // validateDateTime(startDate, newValue, endDate, endTime);
  };

  const handleEndTimeChange = (newValue: Dayjs | null) => {
    setEndTime(newValue);
    // validateDateTime(startDate, startTime, endDate, newValue);
    validateEndTime(newValue, startTime);
  };

  const validateStartDate = (
    endDate: Dayjs | null,
    startDate: Dayjs | null
  ) => {
    if (startDate && endDate && startDate.isAfter(endDate, "day")) {
      setStartDateError("Start date cannot be later than end date.");
    } else {
      setStartDateError(null);
    }
  };

  const validateEndDate = (endDate: Dayjs | null, startDate: Dayjs | null) => {
    if (endDate && startDate && endDate.isBefore(startDate, "day")) {
      setEndDateError("End date cannot be earlier than start date.");
    } else {
      setEndDateError(null);
    }
  };

  const validateStartTime = (
    endTime: Dayjs | null,
    startTime: Dayjs | null
  ) => {
    if (endTime && startTime && startTime.isAfter(endTime)) {
      setStartTimeError("Start time cannot be later than end time.");
    } else {
      setStartTimeError(null);
    }
  };

  const validateEndTime = (endTime: Dayjs | null, startTime: Dayjs | null) => {
    if (endTime && startTime && endTime.isBefore(startTime)) {
      setEndTimeError("End time cannot be earlier than start time.");
    } else {
      setEndTimeError(null);
    }
  };

  const getUtcDateTimeString = (
    date: Dayjs | null,
    time: Dayjs | null
  ): string | null => {
    if (!date || !time) return null;

    // Combine date and time
    const combinedDateTime = dayjs(date)
      .set("hour", time.hour())
      .set("minute", time.minute())
      .set("second", time.second());

    return combinedDateTime.toISOString(); // Return UTC string
  };

  const scheduleValidation = () => {
    const isStartDateSelected = !!startDate;
    const isStartTimeSelected = !!startTime;
    const isEndDateSelected = !!endDate;
    const isEndTimeSelected = !!endTime;

    // Check if all fields are either selected or all are unselected
    const allSelected =
      isStartDateSelected &&
      isStartTimeSelected &&
      isEndDateSelected &&
      isEndTimeSelected;

    const noneSelected =
      !isStartDateSelected &&
      !isStartTimeSelected &&
      !isEndDateSelected &&
      !isEndTimeSelected;

    // Return true to disable the button if it's a partial selection
    return !(allSelected || noneSelected);
  };

  const disableSchedule =
    startDateError || startTimeError || endDateError || endTimeError
      ? true
      : false || scheduleValidation();

  const inputStyles = {
    borderRadius: "8px",
    width: "100%",
    backgroundColor: theme.palette.background.paper,
    boxShadow: "0px 1px 2px 0px rgba(16, 24, 40, 0.05)",
    "& .MuiInputBase-input": {
      fontSize: "14px",
      height: "100%",
      // fontFamily:'Space Grotesk',
      fontWeight: "500",
    },
  };
  // Initial setup runs once on component mount
  // useEffect(() => {
  //   // Only initialize localStorage on first load, not in edit mode
  //   if (!isEditMode) {
  //     localStorage.setItem('selectedSubscribers', JSON.stringify([]));
  //     localStorage.setItem('selectedProfile', JSON.stringify(null));
  //   } else if (selectedDpiPolicy && selectedDpiPolicy.profile) {
  //     // In edit mode, initialize with the selected policy's profile
  //       setSelectedProfile(selectedDpiPolicy.profile);
  //       localStorage.setItem('selectedProfile', JSON.stringify(selectedDpiPolicy.profile));
  //   }
  // }, []);

  // This initialization is now handled in the useEffect that depends on API data

  // Function to handle API call for App Group Block tab
  const handleAppGroupBlockApiCall = (name?: string) => {
    // Get selected app groups from AppGroupPlan tab if available
    const selectedAppGroups = Object.values(
      selectedAppGroupPlanPolicy || {}
    ).map((item) => item.appGroup.name);
    return getAppGroupBlock(
      selectedAppGroups.length > 0 ? selectedAppGroups : [],
      name
    );
  };

  // Function to handle API call for Base Plan Policy tab
  const handleBasePlanPolicyApiCall = (name?: string) => {
    // Get selected policies from AppGroupPlan tab
    const selectedPolicies = Object.values(
      selectedAppGroupPlanPolicy || {}
    ).map((item) => item.plan.name);
    return getBasePlanPolicy(
      selectedPolicies.length > 0 ? selectedPolicies : [],
      name
    );
  };

  const handleAppGroupPlanApiCall = (name?: string) => {
    const appGroupBlock = selectedAppGroup ? selectedAppGroup.name : undefined;
    const basePlan = selectedBasePlan ? selectedBasePlan.name : undefined;
    return getAppGroupsWithPlans(name, appGroupBlock, basePlan);
  };

  useEffect(() => {
    if (value === 1) {
      // Subscriber tab
      setIsSubscribersTabOpened(true);

      // When switching to Subscribers tab, update selectedSubscribers from localStorage if it exists
      const storedSubscribers = localStorage.getItem("selectedSubscribers");
      if (storedSubscribers) {
        try {
          const parsedSubscribers = JSON.parse(storedSubscribers);

          // Always update from localStorage when switching tabs
          if (parsedSubscribers && Array.isArray(parsedSubscribers)) {
            setSelectedSubscribers(parsedSubscribers);
          }
        } catch (error) {
          console.error("Error parsing subscribers from localStorage:", error);
        }
      }
    } else {
      setIsSubscribersTabOpened(false);
    }

    if (value === 2) {
      // Profile tab
      setIsProfileTabOpened(true);

      // When switching to Profile tab, update selectedProfile from localStorage if it exists
      const storedProfile = localStorage.getItem("selectedProfile");
      if (storedProfile) {
        try {
          const parsedProfile = JSON.parse(storedProfile);

          // Always update from localStorage when switching tabs
          if (parsedProfile) {
            setSelectedProfile(parsedProfile);
          }
        } catch (error) {
          console.error("Error parsing profile from localStorage:", error);
        }
      }
    } else {
      setIsProfileTabOpened(false);
    }

    if (value === 3) {
      // App Group tab
      setIsAppGroupTabOpened(true);

      // When switching to App Group tab, update selectedAppGroup from localStorage if it exists
      const storedAppGroup = localStorage.getItem("selectedAppGroup");
      if (storedAppGroup) {
        try {
          const parsedAppGroup = JSON.parse(storedAppGroup);

          // Always update from localStorage when switching tabs
          if (parsedAppGroup) {
            setSelectedAppGroup(parsedAppGroup);
          }
        } catch (error) {
          console.error("Error parsing app group from localStorage:", error);
        }
      } else if (
        isEditMode &&
        selectedDpiPolicy?.appGroupBlocks &&
        selectedDpiPolicy.appGroupBlocks[0]
      ) {
        // No localStorage but we're in edit mode, try to set from policy
        setSelectedAppGroup(selectedDpiPolicy.appGroupBlocks[0].appGroup);
      }
    } else {
      setIsAppGroupTabOpened(false);
    }

    if (value === 4) {
      // Basic Plan tab
      setIsBasicPlanTabOpened(true);

      // When switching to Basic Plan tab, update selectedBasicPlan from localStorage if it exists
      const storedBasicPlan = localStorage.getItem("selectedBasicPlan");
      if (storedBasicPlan) {
        try {
          const parsedBasicPlan = JSON.parse(storedBasicPlan);

          // Always update from localStorage when switching tabs
          if (parsedBasicPlan) {
            setSelectedBasePlan(parsedBasicPlan);
          }
        } catch (error) {
          console.error("Error parsing basic plan from localStorage:", error);
        }
      } else if (isEditMode && selectedDpiPolicy?.basePlanPolicy) {
        // No localStorage but we're in edit mode, try to set from policy
        setSelectedBasePlan(selectedDpiPolicy.basePlanPolicy);
      }
    } else {
      setIsBasicPlanTabOpened(false);
    }

    if (value === 5) {
      // App Group Plan tab
      setIsAppGroupPlanTabOpened(true);

      // When switching to App Group Plan tab, update state from localStorage if it exists
      const storedAppGroupPlanPolicy = localStorage.getItem(
        "selectedAppGroupPlanPolicy"
      );
      if (storedAppGroupPlanPolicy) {
        try {
          const parsedAppGroupPlanPolicy = JSON.parse(storedAppGroupPlanPolicy);

          // Always update from localStorage when switching tabs
          if (parsedAppGroupPlanPolicy) {
            setSelectedAppGroupPlanPolicy(parsedAppGroupPlanPolicy);
          }
        } catch (error) {
          console.error(
            "Error parsing app group plan policy from localStorage:",
            error
          );
        }
      } else if (isEditMode && selectedDpiPolicy?.appGroupDpiPolicies) {
        // No localStorage but we're in edit mode, try to set from policy
        const appGroupPlanPolicies: {
          [key: string]: { appGroup: AppGroup; plan: Plan };
        } = {};
        selectedDpiPolicy.appGroupDpiPolicies.forEach((policy, index) => {
          if (policy.appGroup && policy.planPolicy) {
            const key = `${policy.appGroup.id}-${policy.planPolicy.id}`;
            appGroupPlanPolicies[key] = {
              appGroup: policy.appGroup,
              plan: policy.planPolicy,
            };
          }
        });

        if (Object.keys(appGroupPlanPolicies).length > 0) {
          setSelectedAppGroupPlanPolicy(appGroupPlanPolicies);
        }
      }
    } else {
      setIsAppGroupPlanTabOpened(false);
    }
  }, [value, isEditMode]);

  return (
    <>
      <Box
        sx={{
          position: "absolute",
          top: 0,
          right: 0,
          display: "flex",
          padding: "10px 24px",
          gap: 1,
        }}
      >
        <HeaderBtn
          title="Apply"
          icon="save"
          disabled={
            selectedDpiPolicy?.name !== "SHUNTING Policy" &&
            (errorName.length > 0 ||
              name.length === 0 ||
              disableSchedule ||
              selectedSubscribers.length === 0 ||
              selectedProfile === null)
          }
          apiLoading={
            isEditMode
              ? updateDpiPolicyMutation.isPending
              : createDpiPolicyMutation.isPending
          }
          handleOnclick={isEditMode ? handleApplyChanges : handleApplyClick}
        />
      </Box>
      <Box
        sx={{
          p: "16px",
          display: "flex",
          flexDirection: "column",
          height: "100%",
          width: "100%",
          // overflowY: "auto",
        }}
      >
        <AccordianTab
          value={value}
          handleTabChange={handleTabChange}
          tabs={tabsArr}
          color="primary.main"
        />
        <Box
          sx={{
            backgroundColor: "background.paper",
            padding: "12px",
            borderRadius: "8px",
            flex: 1,
            height: "100%",
            overflowY: "auto",
          }}
        >
          <PanelItem value={value} index={0}>
            <Box
              sx={{
                flex: 1,
                height: "100%",
                backgroundColor: "background.paper",
                borderRadius: "8px",
                p: "6px",
              }}
            >
              <Box
                sx={{
                  backgroundColor: "background.contentBgColor",
                  padding: "12px",
                }}
              >
                <form
                  noValidate
                  autoComplete="off"
                  style={{}}
                  onSubmit={handleSubmitName}
                >
                  <FormControl
                    sx={{ width: inputWidth, gap: "6px" }}
                    error={!!errorName}
                  >
                    <label
                      htmlFor="user-name"
                      style={{
                        width: "fit-content",
                        color: theme.palette.text.primary,
                        fontSize: "13px",
                        fontWeight: "500",
                        lineHeight: "20px",
                      }}
                    >
                      Enter Your DPI Policy Name
                    </label>
                    <OutlinedInput
                      fullWidth
                      type={"text"}
                      placeholder="name"
                      value={isEditMode ? selectedDpiPolicy?.name : name}
                      onChange={handleNameChange}
                      required
                      disabled={isEditMode}
                      sx={{
                        width: "100%",
                        borderRadius: "8px",
                        "& .MuiInputBase-input": {
                          boxShadow: "0px 1px 2px 0px rgba(16, 24, 40, 0.05)",
                          borderRadius: "8px",
                          position: "relative",
                          backgroundColor: theme.palette.background.paper,
                          border: "1px solid",
                          borderColor:
                            theme.palette.mode === "light"
                              ? "#D0D5DD"
                              : "#2D3843",
                          fontSize: "14px",
                          padding: "10px 14px",
                        },
                      }}
                    />
                    <FormHelperText id="outlined-name-helper-text">
                      {errorName}
                    </FormHelperText>
                  </FormControl>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "flex-end",
                      marginTop: "16px",
                    }}
                  >
                    <Button
                      type="submit"
                      variant="outlined"
                      color="primary"
                      disabled={
                        !isEditMode &&
                        (errorName.length > 0 || name.length === 0)
                      }
                      //   startIcon={isPending ? <CircularProgress size={20} /> : null}
                    >
                      {/* {isPending ? "Loading..." : "Next"} */}
                      Next
                    </Button>
                  </Box>
                </form>
              </Box>
            </Box>
          </PanelItem>
          <PanelItem value={value} index={1}>
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                flex: 1,
                height: "100%",
                gap: "6px",
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  height: "100%",
                  backgroundColor: "background.contentBgColor",
                }}
              >
                <SubscriberList
                  onSubscribersSelected={handleSubscribersSelection}
                  isEditMode={isEditMode}
                  selectedDpiPolicy={selectedDpiPolicy}
                  isSubscribersTabOpened={isSubscribersTabOpened}
                  subscribersData={mergedSubscribersData}
                  isLoading={
                    mergedSubscribersData.isSearchActive
                      ? isSearchingSubscribers
                      : isLoadingSubscribers
                  }
                  error={subscribersError as Error}
                  // Pass infinite query props

                  fetchNextPage={
                    mergedSubscribersData.isSearchActive
                      ? fetchNextSearchPage
                      : fetchNextPage
                  }
                  hasNextPage={
                    mergedSubscribersData.isSearchActive
                      ? hasNextSearchPage
                      : hasNextPage
                  }
                  isFetchingNextPage={
                    mergedSubscribersData.isSearchActive
                      ? isFetchingNextSearchPage
                      : isFetchingNextPage
                  }
                  subscriberSearchQuery={subscriberSearchQuery}
                  setSubscriberSearchQuery={setSubscriberSearchQuery}
                />
              </Box>
              <Stack direction={"row"} gap={"20px"} justifyContent={"end"}>
                <Button
                  variant="outlined"
                  onClick={handleBack}
                  disabled={value === 0}
                >
                  Back
                </Button>
                <Button
                  variant="outlined"
                  onClick={handleNext}
                  onKeyDown={handlekeyEnter}
                  disabled={false}
                >
                  next
                </Button>
              </Stack>
            </Box>
          </PanelItem>
          <PanelItem value={value} index={2}>
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                flex: 1,
                height: "100%",
                gap: "6px",
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  height: "100%",
                  backgroundColor: "background.contentBgColor",
                }}
              >
                <Profile
                  handleProfileSelection={handleProfileSelection}
                  isEditMode={isEditMode}
                  selectedDpiPolicy={selectedDpiPolicy}
                  isProfileTabOpened={isProfileTabOpened}
                  profilesData={profilesData}
                  isLoading={isLoadingProfiles}
                  error={profilesError}
                />
              </Box>
              <Stack direction={"row"} gap={"20px"} justifyContent={"end"}>
                <Button variant="outlined" onClick={handleBack}>
                  back
                </Button>
                {name !== "SHUNTING Policy" && (
                  <Button
                    variant="outlined"
                    onClick={handleNext}
                    onKeyDown={handlekeyEnter}
                    disabled={false}
                  >
                    next
                  </Button>
                )}
              </Stack>
            </Box>
          </PanelItem>
          <PanelItem value={value} index={3}>
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                flex: 1,
                height: "100%",
                gap: "6px",
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  height: "100%",
                  backgroundColor: "background.contentBgColor",
                }}
              >
                <AppGroupBlock
                  selectedAppGroup={selectedAppGroup}
                  onAppGroupSelected={handleAppGroupSelection}
                  isEditMode={isEditMode}
                  selectedDpiPolicy={selectedDpiPolicy}
                  isAppGroupTabOpened={isAppGroupTabOpened}
                  appGroupsData={appGroupsData}
                  isLoading={isLoadingAppGroups}
                  error={appGroupsError}
                />
              </Box>
              <Stack direction={"row"} gap={"20px"} justifyContent={"end"}>
                <Button
                  variant="outlined"
                  onClick={handleBack}
                  disabled={value === 0}
                >
                  Back
                </Button>
                <Button
                  variant="outlined"
                  onClick={handleNext}
                  onKeyDown={handlekeyEnter}
                  disabled={false}
                >
                  next
                </Button>
              </Stack>
            </Box>
          </PanelItem>
          <PanelItem value={value} index={4}>
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                flex: 1,
                height: "100%",
                gap: "6px",
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  height: "100%",
                  backgroundColor: "background.contentBgColor",
                }}
              >
                <BasicPlan
                  selectedBasePlan={selectedBasePlan}
                  onBasicPlanSelected={handleBasicPlanSelection}
                  isEditMode={isEditMode}
                  selectedDpiPolicy={selectedDpiPolicy}
                  isBasicPlanTabOpened={isBasicPlanTabOpened}
                  basicPlansData={basicPlansData}
                  isLoading={isLoadingBasicPlans}
                  error={basicPlansError}
                />
              </Box>
              <Stack direction={"row"} gap={"20px"} justifyContent={"end"}>
                <Button
                  variant="outlined"
                  onClick={handleBack}
                  disabled={value === 0}
                >
                  Back
                </Button>
                <Button
                  variant="outlined"
                  onClick={handleNext}
                  onKeyDown={handlekeyEnter}
                  disabled={false}
                >
                  next
                </Button>
              </Stack>
            </Box>
          </PanelItem>
          <PanelItem value={value} index={5}>
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                flex: 1,
                height: "100%",
                gap: "6px",
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  height: "100%",
                  backgroundColor: "background.contentBgColor",
                }}
              >
                <AppGroupPlan
                  selectedAppGroup={selectedAppGroup}
                  selectedBasePlan={selectedBasePlan}
                  handleAppGroupPlanPolicySelection={
                    handleAppGroupPlanPolicySelection
                  }
                  isEditMode={isEditMode}
                  selectedDpiPolicy={selectedDpiPolicy}
                  appGroupsWithPlansData={appGroupsWithPlansData}
                  isLoadingAppGroupsWithPlans={isLoadingAppGroupsWithPlans}
                  isErrorAppGroupsWithPlans={isErrorAppGroupsWithPlans}
                  appGroupsWithPlansError={appGroupsWithPlansError}
                />
              </Box>
              <Stack direction={"row"} gap={"20px"} justifyContent={"end"}>
                <Button
                  variant="outlined"
                  onClick={handleBack}
                  disabled={value === 0}
                >
                  Back
                </Button>
                {/* <Button
                  variant="outlined"
                  onClick={handleNext}
                  onKeyDown={handlekeyEnter}
                  disabled={false}
                >
                  next
                </Button> */}
              </Stack>
            </Box>
          </PanelItem>
          <PanelItem value={value} index={7}>
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                backgroundColor: "background.contentBgColor",
                padding: "12px 16px 0px 16px",
                gap: "12px",
              }}
            >
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6} md={6}>
                    <DemoContainer components={["DatePicker"]}>
                      <ReusableDatePicker
                        label="Start Date"
                        value={startDate}
                        onChange={handleStartDateChange}
                        minDate={dayjs()}
                        open={openStartDatePicker}
                        onOpen={() => setOpenStartDatePicker(true)}
                        onClose={() => setOpenStartDatePicker(false)}
                        error={!!startDateError}
                        helperText={startDateError as string}
                        inputStyles={inputStyles}
                      />
                    </DemoContainer>
                    {startDateError && (
                      <Typography color="error" variant="body2">
                        {startDateError}
                      </Typography>
                    )}
                  </Grid>
                  <Grid item xs={12} sm={6} md={6}>
                    <DemoContainer components={["TimePicker"]}>
                      <ReusableTimePicker
                        label="Start Time"
                        value={startTime}
                        onChange={handleStartTimeChange}
                        open={openStartTimePicker}
                        onOpen={() => setOpenStartTimePicker(true)}
                        onClose={() => setOpenStartTimePicker(false)}
                        inputStyles={inputStyles}
                      />
                    </DemoContainer>
                  </Grid>
                  <Grid item xs={12} sm={6} md={6}>
                    <DemoContainer components={["DatePicker"]}>
                      <ReusableDatePicker
                        label="End Date"
                        value={endDate}
                        onChange={handleEndDateChange}
                        minDate={dayjs()}
                        open={openEndDatePicker}
                        onOpen={() => setOpenEndDatePicker(true)}
                        onClose={() => setOpenEndDatePicker(false)}
                        error={!!endDateError}
                        helperText={endDateError as string}
                        inputStyles={inputStyles}
                      />
                    </DemoContainer>
                  </Grid>
                  <Grid item xs={12} sm={6} md={6}>
                    <DemoContainer components={["TimePicker"]}>
                      <ReusableTimePicker
                        label="End Time"
                        value={endTime}
                        onChange={handleEndTimeChange}
                        open={openEndTimePicker}
                        onOpen={() => setEndTimePicker(true)}
                        onClose={() => setEndTimePicker(false)}
                        inputStyles={inputStyles}
                      />
                    </DemoContainer>
                  </Grid>
                </Grid>
              </LocalizationProvider>
              <Stack
                direction={"row"}
                gap={"20px"}
                justifyContent={"end"}
                sx={{
                  paddingBottom: "12px",
                }}
              >
                <Button
                  variant="contained"
                  onClick={handleBack}
                  disabled={value === 0}
                >
                  Back
                </Button>
              </Stack>
            </Box>
          </PanelItem>
        </Box>
      </Box>
    </>
  );
};

// Main wrapper component that includes the AppDrawer
const CreateOrEditDPIPolicy = () => {
  const navigate = useNavigate();
  const { policyName } = useParams<{ policyName: string }>();
  const isEditMode = !!policyName;
  const queryClient = useQueryClient();
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [selectedDpiPolicy, setSelectedDpiPolicy] = useState<DpiPolicy | null>(
    null
  );

  // Fetch policy data if in edit mode
  const { data: fetchedDpiPolicy, isLoading: isLoadingDpiPolicy } = useQuery({
    queryKey: ["dpiPolicy", policyName],
    queryFn: () => getDpiPolicyByName(policyName as string),
    select: (response) => response.data || null, // Transform undefined to null and return the data
    enabled: isEditMode && !!policyName,
    staleTime: Infinity, // Prevent unnecessary refetching
    refetchOnWindowFocus: false, // Prevent refetching on window focus
  });

  // Update state when data is fetched
  useEffect(() => {
    if (fetchedDpiPolicy) {
      setSelectedDpiPolicy(fetchedDpiPolicy);
    }
  }, [fetchedDpiPolicy]);

  const clearLocalStorage = () => {
    localStorage.removeItem("selectedProfile");
    localStorage.removeItem("selectedSubscribers");
    localStorage.removeItem("selectedAppGroup");
    localStorage.removeItem("selectedBasicPlan");
    localStorage.removeItem("selectedAppGroupPlanPolicy");
    queryClient.removeQueries({ queryKey: ["subscribers"] });
    queryClient.removeQueries({ queryKey: ["subscribers-search"] });
  };
  const handleSuccess = () => {
    // Invalidate queries to refresh the list
    queryClient.invalidateQueries({ queryKey: ["dpiPolicies"] });
    // Navigate directly to the policy list
    setDrawerOpen(false);
    navigate("/dpi-policy", { replace: true });
    clearLocalStorage();
  };

  const handleClose = () => {
    setDrawerOpen(false);
    navigate("/dpi-policy", { replace: true });
    clearLocalStorage();
  };

  const title = isEditMode
    ? `Edit DPI Policy${
        selectedDpiPolicy ? ` - ${selectedDpiPolicy.name}` : ""
      }`
    : "Create DPI Policy";

  return (
    <AppDrawer
      drawerOpen={drawerOpen}
      fullWidth
      handleDrawerClose={handleClose}
      title={title}
      content={
        isEditMode && isLoadingDpiPolicy ? (
          <Box sx={{ display: "flex", justifyContent: "center", p: 3 }}>
            <Typography>Loading policy data...</Typography>
          </Box>
        ) : (
          <CreateOrEditDPIPolicyContent
            isEditMode={isEditMode}
            selectedDpiPolicy={selectedDpiPolicy}
            onSuccess={handleSuccess}
          />
        )
      }
    />
  );
};

export default CreateOrEditDPIPolicy;
