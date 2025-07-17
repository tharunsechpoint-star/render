import React, {
  useState,
  useRef,
  useCallback,
  useEffect,
  useDeferredValue,
  useId,
  startTransition,
} from "react";
import {
  Box,
  Checkbox,
  CircularProgress,
  Collapse,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Paper,
  Stack,
  Typography,
  useTheme,
} from "@mui/material";
import HeaderBtn from "../../components/header/HeaderBtn";
import PanelItem from "../../components/PanelItem";
import AccordianTab from "../../components/AccordiaonTab";
import type { SxProps } from "@mui/material";
import DotComponent from "../../components/DotComponent";
import SearchInputs from "../../components/SearchInputs";
import { useInfiniteQuery, useMutation } from "@tanstack/react-query";
import {
  createSubscriberAppGroupRateLimit,
  getAppGroups,
  getRatePlans,
  getSubscribers,
} from "./subscriberAppGroupRateLimitService";
import CustomFormControlLabel from "../../components/CustomFormControlLabel";
import { Virtuoso } from "react-virtuoso";
import CloseIcon from "@mui/icons-material/Close";
import { TransitionGroup } from "react-transition-group";
import SvgComponent from "../../components/SvgComponent";
import { useVirtualizer } from "@tanstack/react-virtual";
import { debounce } from "lodash";
import { useToast } from "../../components/snackBar/SnackBarComponent";
import ConfirmModal from "../../components/ConfirmModal";
import type {
  createPayload,
  getRatePlanType,
} from "./subscriberAppGroupRateLimit.interface";
import { debouncedState } from "../../common/helper/helper";
import { useSelectionManager } from "../../hooks/useSelectionManager";

const SectionPanel = ({
  title,
  LeftChild,
  RightChild,
  searchValue,
  handleSearch,
  onClear,
  leftActionNode,
}: {
  title: string;
  LeftChild: React.ReactNode;
  RightChild: React.ReactNode;
  searchValue: string;
  handleSearch: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onClear: () => void;
  leftActionNode?: React.ReactNode;
}) => {
  const theme = useTheme();
  return (
    <Stack flex={1} gap={"4px"} sx={{ overflowY: "auto" }}>
      <Box
        sx={{
          width: "100%",
          backgroundColor: theme.palette.background.paper,
          borderRadius: "8px 8px 0px 0px",
          boxShadow: theme.customShadows.md,
          padding: 2,
        }}
      >
        <Stack alignItems={"center"} gap={1} direction={"row"}>
          <DotComponent />
          <Typography variant="h1" sx={{ fontSize: "15px", fontWeight: 600 }}>
            {title}
          </Typography>
        </Stack>
      </Box>
      <Box
        sx={{
          flex: 1,
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "10px",
          overflowY: "auto",
        }}
      >
        <Stack
          flex={1}
          sx={{
            backgroundColor: "background.bgColor",
            borderRadius: "0px 0px 8px 8px",
            border: `5px solid ${theme.palette.background.paper}`,
            overflowY: "auto",
            height: "100%",
          }}
          gap={"4px"}
        >
          <Paper
            sx={{
              padding: "4px 16px",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              boxShadow: theme.customShadows.sm,
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
              }}
            >
              {leftActionNode}
            </Box>
            <Box
              sx={{
                flex: 1,
              }}
            >
              <SearchInputs
                placeholder="Search"
                value={searchValue}
                handleSearch={handleSearch}
                colorBlue={true}
                onClear={onClear}
              />
            </Box>
          </Paper>
          <Stack flex={1} sx={{ overflowY: "auto" }}>
            {LeftChild}
          </Stack>
        </Stack>
        <Stack
          flex={1}
          sx={{
            backgroundColor: "background.bgColor",
            borderRadius: "0px 0px 8px 8px",
            border: `5px solid ${theme.palette.background.paper}`,
            overflowY: "auto",
            height: "100%",
          }}
        >
          <Stack
            direction={"row"}
            alignItems={"center"}
            gap={1}
            sx={{
              padding: "12px 16px",
              backgroundColor: "background.paper",
            }}
          >
            <DotComponent primaryBg={true} />
            <Typography variant="h1" sx={{ fontSize: "15px", fontWeight: 600 }}>
              Selected {title.split("Select ")[1]}
            </Typography>
          </Stack>
          <Stack flex={1}>{RightChild}</Stack>
        </Stack>
      </Box>
    </Stack>
  );
};

interface CreateSubcriberAppGroupRateLimitProps {
  onSuccess: () => void;
}

const CreateSubcriberAppGroupRateLimit = ({
  onSuccess,
}: CreateSubcriberAppGroupRateLimitProps) => {
  const theme = useTheme();
  const { showToast } = useToast();
  const [value, setValue] = useState<number>(0);
  const [searchSubscriber, setSearchSubscriber] = useState<string>("");
  const [debouncedSearchSubscriber, setDebouncedSearchSubscriber] = useState<
    string
  >("");
  const [searchAppGroup, setSearchAppGroup] = useState<string>("");
  const [debouncedSearchAppGroup, setDebouncedSearchAppGroup] = useState<
    string
  >("");
  const [searchRatePlan, setSearchRatePlan] = useState<string>("");
  const [debouncedSearchRatePlan, setDebouncedSearchRatePlan] = useState<
    string
  >("");
  
  // Use selection managers for better performance and cleaner code
  const subscriberSelection = useSelectionManager<number>();
  const appGroupSelection = useSelectionManager<number>();
  
  // Keep ref for rate plan single selection and previous subscribers tracking
  const previousSubscribersRef = useRef<Set<number>>(new Set());
  const ratePlansCheckedRef = useRef<getRatePlanType | undefined>(undefined);
  const [ratePlanUpdateTrigger, setRatePlanUpdateTrigger] = useState(0);
  
  // Use selectedCount from hooks
  const selectedRatePlansCount = ratePlansCheckedRef.current ? 1 : 0;
  const parentRef = useRef<HTMLUListElement>(null);
  const appGroupsParentRef = useRef<HTMLUListElement>(null);
  const ratePlansParentRef = useRef<HTMLUListElement>(null);
  const [openConfirmModal, setOpenConfirmModal] = useState(false);
  const pendingSubscriberActionRef = useRef<{
    type: "individual" | "selectAll";
    value?: number;
    checked?: boolean;
  } | null>(null);

  const tabsArr = [
    { label: "Subscriber List", value: 0, selectCount: subscriberSelection.selectedCount },
    {
      label: "App Groups",
      value: 1,
      selectCount: appGroupSelection.selectedCount,
    },
    {
      label: "Rate Plan",
      value: 2,
      selectCount: selectedRatePlansCount,
    },
  ];

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    if (newValue === 1 && subscriberSelection.selectedCount === 0) {
      showToast("Please select at least one subscriber", "error");
      return;
    }
    setValue(newValue);
  };
  const handleNext = () => {
    setValue((prev) => (prev < tabsArr.length - 1 ? prev + 1 : prev));
  };
  const handleBack = () => {
    setValue((prev) => (prev > 0 ? prev - 1 : prev));
  };

  const chunkSize = 30;

  // Use deferred values for better search performance
  const deferredSubscriberSearch = useDeferredValue(debouncedSearchSubscriber);
  const deferredAppGroupSearch = useDeferredValue(debouncedSearchAppGroup);
  const deferredRatePlanSearch = useDeferredValue(debouncedSearchRatePlan);

  // Helper function to detect subscriber selection changes
  const detectSubscriberChanges = (
    newSet: Set<number>,
    oldSet: Set<number>
  ) => {
    const added = Array.from(newSet).filter((id) => !oldSet.has(id));
    const removed = Array.from(oldSet).filter((id) => !newSet.has(id));

    return {
      hasAdditions: added.length > 0,
      hasRemovals: removed.length > 0,
      allRemoved: oldSet.size > 0 && newSet.size === 0,
    };
  };

  // Handle confirmed action from modal
  const handleConfirmedSubscriberAction = () => {
    if (!pendingSubscriberActionRef.current) return;

    const { type, value, checked } = pendingSubscriberActionRef.current;

    if (type === "individual" && value !== undefined) {
      // Execute individual selection
      subscriberSelection.toggle(value);
      
      // Clear app groups
      appGroupSelection.clearAll();

      // Update previous ref
      previousSubscribersRef.current = new Set(subscriberSelection.getSelectedArray());
    } else if (type === "selectAll" && checked !== undefined) {
      // Execute select all
      if (checked) {
        subscriberSelection.selectAll(allSubscribers.map((subscriber) => subscriber.id));
      } else {
        subscriberSelection.clearAll();
      }

      // Clear app groups
      appGroupSelection.clearAll();

      // Update previous ref
      previousSubscribersRef.current = new Set(subscriberSelection.getSelectedArray());
    }

    // Clear pending action and close modal
    pendingSubscriberActionRef.current = null;
    setOpenConfirmModal(false);
  };

  const {
    data: subscribersData,
    isLoading: isSubscribersLoading,
    isError: isSubscribersError,
    error: subscribersError,
    fetchNextPage: fetchSubscribersNextPage,
    hasNextPage: hasSubscribersNextPage,
    isFetchingNextPage: fetchingNextSubscribers,
  } = useInfiniteQuery({
    queryKey: ["subscribers", deferredSubscriberSearch],
    queryFn: async ({ pageParam = 1 }) => {
      const response = await getSubscribers({
        searchParam: deferredSubscriberSearch,
        page: pageParam,
        chunkSize: chunkSize,
      });
      return {
        allSubscribers: response.data.subscribers,
        totalSubscribers: response.data.length,
        totalPages: response.data.totalPages,
        currentPage: response.data.currentPage,
      };
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      if (lastPage.currentPage < lastPage.totalPages)
        return lastPage.currentPage + 1;
      return undefined;
    },
    retry: false,
  });

  const allSubscribers =
    subscribersData?.pages?.flatMap((page) => page.allSubscribers) || [];

  const virtualizer = useVirtualizer({
    count: allSubscribers.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 58,
    overscan: 10,
  });

  useEffect(() => {
    const lastItem = virtualizer.getVirtualItems().at(-1);
    if (!lastItem || !hasSubscribersNextPage || fetchingNextSubscribers) return;
    if (lastItem.index === allSubscribers.length - 1) {
      fetchSubscribersNextPage();
    }
  }, [
    hasSubscribersNextPage,
    fetchingNextSubscribers,
    fetchSubscribersNextPage,
    allSubscribers,
  ]);

  const handleAllSubscribersCheckboxChange = useCallback(
    (checked: boolean) => {
      console.log("checked", checked);

      // Create new selection based on checked state
      const newSelection = checked
        ? new Set(allSubscribers.map((subscriber) => subscriber.id))
        : new Set<number>();

      // Detect changes
      const changes = detectSubscriberChanges(
        newSelection,
        previousSubscribersRef.current
      );

      // Check if we need to show modal
      if (changes.hasAdditions && appGroupSelection.selectedCount > 0) {
        // Store pending action and show modal
        pendingSubscriberActionRef.current = { type: "selectAll", checked };
        setOpenConfirmModal(true);
        return; // Don't proceed with selection yet
      }

      // Apply clearing logic
      if (changes.hasAdditions || changes.allRemoved) {
        // Clear app groups when adding subscribers or removing all
        appGroupSelection.clearAll();
        console.log("Clearing app groups - additions or all removed");
      }

      // Update selections
      if (checked) {
        subscriberSelection.selectAll(allSubscribers.map((subscriber) => subscriber.id));
      } else {
        subscriberSelection.clearAll();
      }
      previousSubscribersRef.current = new Set(subscriberSelection.getSelectedArray());
    },
    [allSubscribers, appGroupSelection, subscriberSelection]
  );

  const handleSubscribersCheckboxChange = useCallback((value: number) => {
    // Create a copy of current selection
    const currentSelection = new Set(subscriberSelection.getSelectedArray());
    const newSelection = new Set(currentSelection);

    // Toggle the selection
    if (newSelection.has(value)) {
      newSelection.delete(value);
    } else {
      newSelection.add(value);
    }

    // Detect changes
    const changes = detectSubscriberChanges(
      newSelection,
      previousSubscribersRef.current
    );

    // Check if we need to show modal
    if (changes.hasAdditions && appGroupSelection.selectedCount > 0) {
      // Store pending action and show modal
      pendingSubscriberActionRef.current = { type: "individual", value };
      setOpenConfirmModal(true);
      return; // Don't proceed with selection yet
    }

    // Apply clearing logic
    if (changes.hasAdditions || changes.allRemoved) {
      // Clear app groups when adding subscribers or removing all
      appGroupSelection.clearAll();
      console.log("Clearing app groups - additions or all removed");
    }

    // Update selections
    subscriberSelection.toggle(value);
    previousSubscribersRef.current = new Set(subscriberSelection.getSelectedArray());
  }, [subscriberSelection, appGroupSelection]);

  const {
    data: appGroupsData,
    isLoading: isAppGroupsLoading,
    isError: isAppGroupsError,
    error: appGroupsError,
    fetchNextPage: fetchAppGroupsNextPage,
    hasNextPage: hasAppGroupsNextPage,
    isFetchingNextPage: fetchingNextAppGroups,
  } = useInfiniteQuery({
    queryKey: [
      "appGroups",
      deferredAppGroupSearch,
      Array.from(subscriberSelection.selectedItems),
    ],
    queryFn: async ({ pageParam = 0 }) => {
      const response = await getAppGroups({
        searchParam: deferredAppGroupSearch,
        page: pageParam,
        chunkSize: chunkSize,
        subscriberIds:
          subscriberSelection.selectedCount === allSubscribers.length
            ? []
            : subscriberSelection.getSelectedArray(),
        selectAllSubscribers:
          subscriberSelection.selectedCount === allSubscribers.length,
      });
      return {
        allAppGroups: response.data.appGroups,
        totalAppGroups: response.data.length,
        totalPages: response.data.totalPages,
        currentPage: response.data.currentPage,
      };
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      if (lastPage.currentPage < lastPage.totalPages)
        return lastPage.currentPage + 1;
      return undefined;
    },
    enabled: subscriberSelection.selectedCount > 0 && value === 1,
    retry: false,
  });

  const allAppGroups =
    appGroupsData?.pages?.flatMap((page) => page.allAppGroups) || [];

  const appGroupVirtualizer = useVirtualizer({
    count: allAppGroups.length,
    getScrollElement: () => appGroupsParentRef.current,
    estimateSize: () => 56,
  });

  useEffect(() => {
    const lastItem = appGroupVirtualizer.getVirtualItems().at(-1);
    if (!lastItem || !hasAppGroupsNextPage || fetchingNextAppGroups) return;
    if (lastItem.index === allAppGroups.length - 1) {
      fetchAppGroupsNextPage();
    }
  }, [
    hasAppGroupsNextPage,
    fetchingNextAppGroups,
    fetchAppGroupsNextPage,
    allAppGroups,
  ]);

  const handleAllAppGroupsCheckboxChange = useCallback(
    (checked: boolean) => {
      if (checked) {
        appGroupSelection.selectAll(allAppGroups.map((appGroup) => appGroup.id));
      } else {
        appGroupSelection.clearAll();
      }
    },
    [allAppGroups, appGroupSelection]
  );

  const handleAppGroupsCheckboxChange = useCallback((value: number) => {
    appGroupSelection.toggle(value);
  }, [appGroupSelection]);

  const {
    data: ratePlansData,
    isLoading: isRatePlansLoading,
    isError: isRatePlansError,
    error: ratePlansError,
    fetchNextPage: fetchRatePlansNextPage,
    hasNextPage: hasRatePlansNextPage,
    isFetchingNextPage: fetchingNextRatePlans,
  } = useInfiniteQuery({
    queryKey: ["planPolicies", deferredRatePlanSearch],
    queryFn: async ({ pageParam = 0 }) => {
      const response = await getRatePlans({
        searchParam: deferredRatePlanSearch,
        page: pageParam,
        chunkSize: chunkSize,
      });
      return {
        allPlanPolicies: response.data.planPolicyDetails,
        totalPlanPolicies: response.data.length,
        totalPages: response.data.totalPages,
        currentPage: response.data.currentPage,
      };
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      if (lastPage.currentPage < lastPage.totalPages)
        return lastPage.currentPage + 1;
      return undefined;
    },
    enabled: value === 2,
    retry: false,
  });

  const allRatePlans =
    ratePlansData?.pages?.flatMap((page) => page.allPlanPolicies) || [];

  const ratePlanVirtualizer = useVirtualizer({
    count: allRatePlans.length,
    getScrollElement: () => ratePlansParentRef.current,
    estimateSize: () => 56,
  });

  useEffect(() => {
    const lastItem = ratePlanVirtualizer.getVirtualItems().at(-1);
    if (!lastItem || !hasRatePlansNextPage || fetchingNextRatePlans) return;
    if (lastItem.index === allRatePlans.length - 1) {
      fetchRatePlansNextPage();
    }
  }, [
    hasRatePlansNextPage,
    fetchingNextRatePlans,
    fetchRatePlansNextPage,
    allRatePlans,
  ]);

  const handleRatePlanSelect = (plan: getRatePlanType) => {
    ratePlansCheckedRef.current = plan;
    setRatePlanUpdateTrigger(prev => prev + 1);
  };

  const { mutate, isPending } = useMutation({
    mutationKey: ["createSubscriberAppGroupRateLimit"],
    mutationFn: (payload: createPayload) =>
      createSubscriberAppGroupRateLimit(payload),
    onSuccess: (data) => {
      showToast(
        data.message || "Subscriber App Group Rate Limit created successfully",
        "success"
      );
      subscriberSelection.clearAll();
      appGroupSelection.clearAll();
      ratePlansCheckedRef.current = undefined;
      setRatePlanUpdateTrigger(prev => prev + 1);
      previousSubscribersRef.current.clear();
      onSuccess();
    },
    onError: (error: any) => {
      console.log(error);
      showToast(
        error.response.data.message ||
          "Failed to create subscriber app group rate limit",
        "error"
      );
    },
  });

  const commonStyling: SxProps = {
    backgroundColor: "background.contentBgColor",
    width: "100%",
    padding: "8px",
    height: "100%",
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  };

  const handleSubmit = () => {
    const payload: createPayload = {
      subscriberIds:
        subscriberSelection.selectedCount === allSubscribers.length
          ? []
          : subscriberSelection.getSelectedArray(),
      appGroupIds: appGroupSelection.selectedCount === allAppGroups.length ? [] : appGroupSelection.getSelectedArray(),
      planPolicyId: ratePlansCheckedRef.current?.id || 0,
      selectAllSubscriber:
        subscriberSelection.selectedCount === allSubscribers.length,
      selectAllAppGroup:
        appGroupSelection.selectedCount === allAppGroups.length,
    };
    mutate(payload);
  };
  return (
    <Stack sx={{ flex: 1, backgroundColor: "background.contentBgColor" }}>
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
          title="save"
          disabled={
            subscriberSelection.selectedCount === 0 ||
            appGroupSelection.selectedCount === 0 ||
            selectedRatePlansCount === 0 ||
            isPending
          }
          apiLoading={isPending}
          icon="save"
          handleOnclick={handleSubmit}
        />
      </Box>
      <Box
        sx={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          flex: 1,
        }}
      >
        <Box
          sx={{
            width: "100%",
            padding: "10px 24px 0px 24px",
          }}
        >
          <AccordianTab
            value={value}
            handleTabChange={handleTabChange}
            tabs={tabsArr}
            color="primary.main"
          />
        </Box>
        <Box
          sx={{
            flex: 1,
            width: "100%",
            padding: "0px 12px 10px 12px",
            height: "100%",
            overflowY: "auto",
          }}
        >
          <Box
            sx={{
              padding: "12px",
              backgroundColor: `${theme.palette.background.paper}`,
              borderRadius: "8px",
              width: "100%",
              height: "100%",
              overflowY: "auto",
            }}
          >
            <PanelItem index={0} value={value}>
              <Box sx={commonStyling}>
                <SectionPanel
                  title="Select Subscriber"
                  searchValue={searchSubscriber}
                  handleSearch={(e) => {
                    const text = e.target.value;
                    setSearchSubscriber(text);
                    debouncedState(text, setDebouncedSearchSubscriber);
                  }}
                  onClear={() => {
                    setSearchSubscriber("");
                    debouncedState("", setDebouncedSearchSubscriber);
                  }}
                  leftActionNode={
                    <CustomFormControlLabel
                      label="Select All"
                      controlProps={{
                        indeterminate:
                          subscriberSelection.selectedCount > 0 &&
                          subscriberSelection.selectedCount <
                            allSubscribers.length,
                        checked: subscriberSelection.selectedCount > 0 && subscriberSelection.selectedCount === allSubscribers.length,
                        onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
                          handleAllSubscribersCheckboxChange(e.target.checked);
                        },
                      }}
                    />
                  }
                  LeftChild={
                    <List
                      disablePadding
                      ref={parentRef}
                      sx={{
                        height: "fit-content",
                        overflow: "auto",
                        display: "flex",
                        flexDirection: "column",
                      }}
                    >
                      {isSubscribersLoading && (
                        <Box
                          sx={{
                            width: "100%",
                            height: "100%",
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "center",
                          }}
                        >
                          <CircularProgress />
                        </Box>
                      )}
                      {virtualizer.getVirtualItems().length === 0 && (
                        <Typography
                          sx={{
                            textAlign: "center",
                            padding: "10px",
                            color: "text.secondary",
                          }}
                        >
                          No Subscribers Found
                        </Typography>
                      )}
                      <Box
                        sx={{
                          height: `${virtualizer.getTotalSize()}px`,
                          width: "100%",
                          position: "relative",
                          // overflow: "auto",
                        }}
                      >
                        {virtualizer.getVirtualItems().map((vItem) => {
                          const subscriber = allSubscribers[vItem.index];
                          if (!subscriber) return null;
                          return (
                            <Box
                              key={vItem.key}
                              sx={{
                                position: "absolute",
                                top: 0,
                                left: 0,
                                width: "100%",
                                height: `${vItem.size}px`,
                                transform: `translateY(${vItem.start}px)`,
                              }}
                            >
                              <Paper
                                data-index={vItem.index}
                                sx={{ boxShadow: theme.customShadows.sm }}
                              >
                                <ListItemButton
                                  component={Paper}
                                  sx={{
                                    boxShadow: theme.customShadows.sm,
                                  }}
                                  onClick={() =>
                                    subscriber?.id &&
                                    handleSubscribersCheckboxChange(
                                      subscriber.id
                                    )
                                  }
                                  dense
                                >
                                  <ListItemIcon
                                    sx={{ minWidth: "fit-content" }}
                                  >
                                    <Checkbox
                                      edge={"start"}
                                      checked={
                                        subscriber?.id
                                          ? subscriberSelection.isSelected(
                                              subscriber.id
                                            )
                                          : false
                                      }
                                      tabIndex={-1}
                                    />
                                  </ListItemIcon>
                                  <ListItemText
                                    primary={subscriber?.subscriberId || ""}
                                  />
                                  <Box
                                    sx={{
                                      ml: "auto",
                                      display: "flex",
                                      gap: 1,
                                      alignItems: "center",
                                    }}
                                  >
                                    <Stack
                                      direction={"row"}
                                      spacing={1}
                                      alignItems={"center"}
                                    >
                                      <Typography variant="body2">
                                        IPv4
                                      </Typography>
                                      <Box
                                        sx={{
                                          padding: "2px 8px",
                                          backgroundColor: "grey.300",
                                          borderRadius: "16px",
                                        }}
                                      >
                                        <Typography
                                          variant="body2"
                                          sx={{ color: "text.secondary" }}
                                        >
                                          {subscriber.ipv4Count < 10
                                            ? subscriber.ipv4Count
                                                .toString()
                                                .padStart(2, "0")
                                            : subscriber.ipv4Count}
                                        </Typography>
                                      </Box>
                                    </Stack>
                                    <Stack
                                      direction={"row"}
                                      spacing={1}
                                      alignItems={"center"}
                                    >
                                      <Typography variant="body2">
                                        IPv6
                                      </Typography>
                                      <Box
                                        sx={{
                                          padding: "2px 8px",
                                          backgroundColor: "grey.300",
                                          borderRadius: "16px",
                                        }}
                                      >
                                        <Typography
                                          variant="body2"
                                          sx={{ color: "text.secondary" }}
                                        >
                                          {subscriber.ipv6Count < 10
                                            ? subscriber.ipv6Count
                                                .toString()
                                                .padStart(2, "0")
                                            : subscriber.ipv6Count}
                                        </Typography>
                                      </Box>
                                    </Stack>
                                  </Box>
                                </ListItemButton>
                              </Paper>
                            </Box>
                          );
                        })}
                      </Box>
                      {/* {hasSubscribersNextPage && !fetchingNextSubscribers && (
                        <Box ref={inViewRef} />
                      )} */}
                      {/* Loading indicator for infinite scroll */}
                      {fetchingNextSubscribers && (
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "center",
                            mt: 2,
                            py: 2,
                          }}
                        >
                          <CircularProgress size={24} />
                        </Box>
                      )}
                    </List>
                  }
                  RightChild={
                    <Stack
                      sx={{
                        padding: "4px 16px",
                        overflow: "auto",
                        height: "100%",
                      }}
                    >
                      {subscriberSelection.selectedCount === 0 ? (
                        <Typography
                          variant="body2"
                          sx={{
                            color: "text.secondary",
                            textAlign: "center",
                            mt: 2,
                          }}
                        >
                          No subscribers selected
                        </Typography>
                      ) : (
                        <TransitionGroup
                          style={{
                            display: "flex",
                            gap: "2px",
                            flexDirection: "column",
                          }}
                        >
                          {subscriberSelection.getSelectedArray().map(
                            (subscriberId) => {
                              const subscriber = allSubscribers.find(
                                (s) => s.id === subscriberId
                              );
                              if (!subscriber) return null;
                              return (
                                <Collapse
                                  key={subscriberId}
                                  timeout="auto"
                                  unmountOnExit
                                >
                                  <Paper
                                    sx={{
                                      p: 1.5,
                                      display: "flex",
                                      alignItems: "center",
                                      justifyContent: "space-between",
                                      mb: 1,
                                      "&:hover": {
                                        backgroundColor: "action.hover",
                                      },
                                    }}
                                  >
                                    <Stack
                                      direction={"row"}
                                      gap={1}
                                      alignItems={"center"}
                                    >
                                      <SvgComponent
                                        icon={"apps"}
                                        style={{
                                          fill: theme.palette.text.secondary,
                                        }}
                                      />
                                      <Typography variant="body2">
                                        {subscriber.subscriberId}
                                      </Typography>
                                    </Stack>
                                    <IconButton
                                      size="small"
                                      onClick={() => {
                                        subscriberSelection.toggle(subscriberId);
                                        // Update previous ref to track changes
                                        previousSubscribersRef.current = new Set(subscriberSelection.getSelectedArray());
                                      }}
                                      sx={{
                                        ml: 1,
                                        "&:hover": {
                                          backgroundColor: "error.light",
                                          color: "error.contrastText",
                                        },
                                      }}
                                    >
                                      <CloseIcon fontSize="small" />
                                    </IconButton>
                                  </Paper>
                                </Collapse>
                              );
                            }
                          )}
                        </TransitionGroup>
                      )}
                    </Stack>
                  }
                />
                <Box
                  sx={{ display: "flex", justifyContent: "flex-end", gap: 1 }}
                >
                  <HeaderBtn
                    title="Next"
                    buttonProps={{
                      variant: "outlined",
                      size: "medium",
                    }}
                    icon="arrowRight"
                    handleOnclick={handleNext}
                  />
                </Box>
              </Box>
            </PanelItem>
            <PanelItem value={value} index={1}>
              <Box sx={commonStyling}>
                <SectionPanel
                  title="Select Application Group"
                  searchValue={searchAppGroup}
                  handleSearch={(e) => {
                    const text = e.target.value;
                    setSearchAppGroup(text);
                    debouncedState(text, setDebouncedSearchAppGroup);
                  }}
                  onClear={() => {
                    setSearchAppGroup("");
                    debouncedState("", setDebouncedSearchAppGroup);
                  }}
                  leftActionNode={
                    <CustomFormControlLabel
                      label="Select All"
                      controlProps={{
                        checked:
                          appGroupSelection.selectedCount > 0 && appGroupSelection.selectedCount ===
                          allAppGroups.length,
                        indeterminate:
                          appGroupSelection.selectedCount > 0 &&
                          appGroupSelection.selectedCount < allAppGroups.length,
                        onChange: (e) =>
                          handleAllAppGroupsCheckboxChange(e.target.checked),
                      }}
                    />
                  }
                  LeftChild={
                    <List
                      disablePadding
                      ref={appGroupsParentRef}
                      sx={{
                        height: "fit-content",
                        overflow: "auto",
                        display: "flex",
                        flexDirection: "column",
                      }}
                    >
                      {isAppGroupsLoading && (
                        <Box
                          sx={{
                            width: "100%",
                            height: "100%",
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "center",
                          }}
                        >
                          <CircularProgress />
                        </Box>
                      )}
                      {appGroupVirtualizer.getVirtualItems().length === 0 && (
                        <Typography
                          sx={{
                            textAlign: "center",
                            padding: "10px",
                            color: "text.secondary",
                          }}
                        >
                          No Application Groups Found
                        </Typography>
                      )}
                      <Box
                        sx={{
                          height: `${appGroupVirtualizer.getTotalSize()}px`,
                          width: "100%",
                          position: "relative",
                        }}
                      >
                        {appGroupVirtualizer.getVirtualItems().map((vItem) => {
                          const appGroup = allAppGroups[vItem.index];
                          if (!appGroup) return null;
                          return (
                            <Box
                              key={vItem.key}
                              sx={{
                                position: "absolute",
                                top: 0,
                                left: 0,
                                width: "100%",
                                height: `${vItem.size}px`,
                                transform: `translateY(${vItem.start}px)`,
                              }}
                            >
                              <Paper
                                data-index={vItem.index}
                                sx={{ boxShadow: theme.customShadows.sm }}
                              >
                                <ListItemButton
                                  component={Paper}
                                  sx={{
                                    boxShadow: theme.customShadows.sm,
                                  }}
                                  onClick={() =>
                                    appGroup?.id &&
                                    handleAppGroupsCheckboxChange(appGroup.id)
                                  }
                                  dense
                                >
                                  <ListItemIcon
                                    sx={{ minWidth: "fit-content" }}
                                  >
                                    <Checkbox
                                      edge={"start"}
                                      checked={
                                        appGroup?.id
                                          ? appGroupSelection.isSelected(
                                              appGroup.id
                                            )
                                          : false
                                      }
                                      tabIndex={-1}
                                    />
                                  </ListItemIcon>
                                  <ListItemText
                                    primary={appGroup?.appGroupName || ""}
                                  />
                                </ListItemButton>
                              </Paper>
                            </Box>
                          );
                        })}
                      </Box>
                      {/* Loading indicator for infinite scroll */}
                      {fetchingNextAppGroups && (
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "center",
                            mt: 2,
                            py: 2,
                          }}
                        >
                          <CircularProgress size={24} />
                        </Box>
                      )}
                    </List>
                  }
                  RightChild={
                    <Stack
                      sx={{
                        padding: "4px 16px",
                        overflow: "auto",
                        height: "100%",
                      }}
                    >
                      {appGroupSelection.selectedCount === 0 ? (
                        <Typography
                          variant="body2"
                          sx={{
                            color: "text.secondary",
                            textAlign: "center",
                            mt: 2,
                          }}
                        >
                          No AppGroups selected
                        </Typography>
                      ) : (
                        <TransitionGroup
                          style={{
                            display: "flex",
                            gap: "2px",
                            flexDirection: "column",
                          }}
                        >
                          {appGroupSelection.getSelectedArray().map(
                            (appGroupId) => {
                              const appGroup = allAppGroups.find(
                                (s) => s.id === appGroupId
                              );
                              if (!appGroup) return null;
                              return (
                                <Collapse
                                  key={appGroupId}
                                  timeout="auto"
                                  unmountOnExit
                                >
                                  <Paper
                                    sx={{
                                      p: 1.5,
                                      display: "flex",
                                      alignItems: "center",
                                      justifyContent: "space-between",
                                      mb: 1,
                                      "&:hover": {
                                        backgroundColor: "action.hover",
                                      },
                                    }}
                                  >
                                    <Stack
                                      direction={"row"}
                                      gap={1}
                                      alignItems={"center"}
                                    >
                                      <SvgComponent
                                        icon={"apps"}
                                        style={{
                                          fill: theme.palette.text.secondary,
                                        }}
                                      />
                                      <Typography variant="body2">
                                        {appGroup.appGroupName}
                                      </Typography>
                                    </Stack>
                                    <IconButton
                                      size="small"
                                      onClick={() => {
                                        appGroupSelection.toggle(appGroupId);
                                      }}
                                      sx={{
                                        ml: 1,
                                        "&:hover": {
                                          backgroundColor: "error.light",
                                          color: "error.contrastText",
                                        },
                                      }}
                                    >
                                      <CloseIcon fontSize="small" />
                                    </IconButton>
                                  </Paper>
                                </Collapse>
                              );
                            }
                          )}
                        </TransitionGroup>
                      )}
                    </Stack>
                  }
                />
                <Box
                  sx={{ display: "flex", justifyContent: "flex-end", gap: 1 }}
                >
                  <HeaderBtn
                    title="Back"
                    buttonProps={{
                      variant: "outlined",
                      size: "medium",
                    }}
                    icon="arrowLeft"
                    handleOnclick={handleBack}
                  />
                  <HeaderBtn
                    title="Next"
                    buttonProps={{
                      variant: "outlined",
                      size: "medium",
                    }}
                    icon="arrowRight"
                    handleOnclick={handleNext}
                  />
                </Box>
              </Box>
            </PanelItem>
            <PanelItem value={value} index={2}>
              <Box sx={commonStyling}>
                <SectionPanel
                  title="Select Basic Plan"
                  searchValue={searchRatePlan}
                  handleSearch={(e) => {
                    const text = e.target.value;
                    setSearchRatePlan(text);
                    debouncedState(text, setDebouncedSearchRatePlan);
                  }}
                  onClear={() => {
                    setSearchRatePlan("");
                    debouncedState("", setDebouncedSearchRatePlan);
                  }}
                  LeftChild={
                    <List
                      disablePadding
                      ref={ratePlansParentRef}
                      sx={{
                        height: "100%",
                        overflow: "auto",
                        display: "flex",
                        flexDirection: "column",
                      }}
                    >
                      {isRatePlansLoading && (
                        <Box
                          sx={{
                            width: "100%",
                            height: "100%",
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "center",
                          }}
                        >
                          <CircularProgress />
                        </Box>
                      )}
                      {ratePlanVirtualizer.getVirtualItems().length === 0 && (
                        <Typography
                          sx={{
                            textAlign: "center",
                            padding: "10px",
                            color: "text.secondary",
                          }}
                        >
                          No Rate Plans Found
                        </Typography>
                      )}
                      <Box
                        sx={{
                          height: `${ratePlanVirtualizer.getTotalSize()}px`,
                          width: "100%",
                          position: "relative",
                        }}
                      >
                        {ratePlanVirtualizer.getVirtualItems().map((vItem) => {
                          const plan = allRatePlans[vItem.index];
                          return (
                            <Paper
                              key={plan.name}
                              sx={{
                                height: "56px",
                                p: 2,
                                mb: "4px",
                                display: "flex",
                                alignItems: "center",
                                cursor: "pointer",
                                boxShadow: theme.customShadows.sm,
                                position: "relative",
                              }}
                              onClick={() => handleRatePlanSelect(plan)}
                            >
                              <Box
                                sx={{
                                  display: "flex",
                                  alignItems: "center",
                                  width: "100%",
                                }}
                              >
                                <CustomFormControlLabel
                                  controlType="radio"
                                  controlProps={{
                                    checked:
                                      ratePlansCheckedRef.current?.id ===
                                      plan.id,
                                    onChange: () => handleRatePlanSelect(plan),
                                  }}
                                  label=""
                                />
                                <Box
                                  sx={{
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: "4px",
                                  }}
                                >
                                  <Typography
                                    variant="h1"
                                    sx={{
                                      fontSize: "15px",
                                      fontWeight: 400,
                                      fontFamily: "Montserrat",
                                      lineHeight: "100%",
                                      color: "475467",
                                    }}
                                  >
                                    <strong>{plan.name}</strong>
                                  </Typography>
                                  <Typography
                                    sx={{
                                      fontFamily: "Inter",
                                      fontSize: "12px",
                                      fontWeight: 400,
                                      lineHeight: "20px",
                                      color: "475467",
                                      textTransform: "capitalize",
                                    }}
                                  >
                                    Upload:{" "}
                                    <strong>
                                      {plan.uploadLimit}{" "}
                                      <span
                                        style={{ textTransform: "capitalize" }}
                                      >
                                        {plan.uploadLimit}
                                      </span>
                                    </strong>{" "}
                                    Download:{" "}
                                    <strong>
                                      {plan.downloadLimit}{" "}
                                      <span
                                        style={{ textTransform: "capitalize" }}
                                      >
                                        {plan.downloadLimit}
                                      </span>
                                    </strong>
                                  </Typography>
                                </Box>
                              </Box>
                            </Paper>
                          );
                        })}
                      </Box>
                    </List>
                  }
                  RightChild={
                    <Stack
                      sx={{
                        padding: "4px 16px",
                        overflow: "auto",
                        height: "100%",
                      }}
                    >
                      {!ratePlansCheckedRef.current ? (
                        <Typography
                          variant="body2"
                          sx={{
                            color: "text.secondary",
                            textAlign: "center",
                            mt: 2,
                          }}
                        >
                          No Plan Selected
                        </Typography>
                      ) : (
                        <Paper
                          key={ratePlansCheckedRef.current?.id}
                          sx={{
                            height: "52px",
                            p: 1,
                            mb: "4px",
                            display: "flex",
                            alignItems: "center",
                            boxShadow: theme.customShadows.sm,
                          }}
                          elevation={0}
                        >
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              width: "100%",
                            }}
                          >
                            <SvgComponent
                              icon="apps"
                              style={{ fill: "#717171" }}
                            />

                            <Typography
                              variant="subtitle1"
                              sx={{
                                flex: 1,
                                fontWeight: "medium",
                                fontSize: "14px",
                                color: "#717171",
                                ml: 1,
                                marginTop: "2px",
                              }}
                            >
                              {ratePlansCheckedRef.current?.name}
                            </Typography>

                            <Typography variant="body2" sx={{ flex: 1 }}>
                              <strong>Upload:</strong>{" "}
                              {ratePlansCheckedRef.current?.uploadLimit}{" "}
                              <span
                                style={{
                                  textTransform: "capitalize",
                                  marginRight: "8px",
                                }}
                              >
                                {ratePlansCheckedRef.current?.uploadLimit}
                              </span>{" "}
                              <strong>Download:</strong>{" "}
                              {ratePlansCheckedRef.current?.downloadLimit}{" "}
                              <span style={{ textTransform: "capitalize" }}>
                                {ratePlansCheckedRef.current?.downloadLimit}
                              </span>
                            </Typography>
                          </Box>
                          <IconButton
                            size="small"
                            onClick={() => {
                              ratePlansCheckedRef.current = undefined;
                              setRatePlanUpdateTrigger(prev => prev + 1);
                            }}
                          >
                            <CloseIcon />
                          </IconButton>
                        </Paper>
                      )}
                    </Stack>
                  }
                />
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "flex-end",
                    gap: 1,
                  }}
                >
                  <HeaderBtn
                    title="Back"
                    buttonProps={{
                      variant: "outlined",
                      size: "medium",
                    }}
                    icon="arrowLeft"
                    handleOnclick={handleBack}
                  />
                </Box>
              </Box>
            </PanelItem>
          </Box>
        </Box>
      </Box>
      <ConfirmModal
        open={openConfirmModal}
        handleModalClose={() => {
          pendingSubscriberActionRef.current = null;
          setOpenConfirmModal(false);
        }}
        handleOperation={handleConfirmedSubscriberAction}
        btnTitle="Confirm"
        color="primary"
        headerTitle="Clear App Groups?"
        headerSubText={`Adding new subscribers will clear your ${appGroupSelection.selectedCount} selected app group${
          appGroupSelection.selectedCount > 1 ? "s" : ""
        }. Do you want to continue?`}
      />
    </Stack>
  );
};

export default CreateSubcriberAppGroupRateLimit;
