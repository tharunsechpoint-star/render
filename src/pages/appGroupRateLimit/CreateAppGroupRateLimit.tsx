import {
  Backdrop,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Collapse,
  FormControl,
  FormHelperText,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import type { SxProps } from "@mui/material";
import {
  useCallback,
  useDeferredValue,
  useEffect,
  useRef,
  useState,
} from "react";
import { useTheme } from "@mui/material";
import HeaderBtn from "../../components/header/HeaderBtn";
import AccordianTab from "../../components/AccordiaonTab";
import { useSelectionManager } from "../../hooks/useSelectionManager";
import PanelItem from "../../components/PanelItem";
import DotComponent from "../../components/DotComponent";
import SearchInputs from "../../components/SearchInputs";
import { debouncedState } from "../../common/helper/helper";
import CustomFormControlLabel from "../../components/CustomFormControlLabel";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createAppGroupRateLimit,
  getAppGroups,
  getRatePlans,
  getSelectedAppGroupRateLimit,
  isAppGroupRateLimitExist,
} from "./appGroupRateLimitService";
import { useVirtualizer } from "@tanstack/react-virtual";
import type { getAppGroupRateLimitPayload, GetAppGroupsType, getRatePlanType } from "./appGroupRateLimitInterface";
import { TransitionGroup } from "react-transition-group";
import SvgComponent from "../../components/SvgComponent";
import CloseIcon from "@mui/icons-material/Close";
import { inputWidth } from "../../utils/constants";
import CustomOutlinedInput from "../../components/OutlinedInput";
import { Pattern } from "../../utils/patternEnum";
import { useToast } from "../../components/snackBar/SnackBarComponent";
import { useLocation, useNavigate } from "react-router-dom";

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

type Props = {
  onSuccess: () => void;
};

const CreateAppGroupRateLimit = ({onSuccess}: Props) => {
  const theme = useTheme();
  const navigate = useNavigate();
  const {showToast} = useToast();
  const location = useLocation();
  const id = location.state?.id;
  const queryClient = useQueryClient();
  const [value, setValue] = useState<number>(0);
  const [name, setName] = useState<string>("");
  const [nameError, setNameError] = useState<string>("");
  const [searchAppGroup, setSearchAppGroup] = useState<string>("");
  const [debouncedSearchAppGroup, setDebouncedSearchAppGroup] = useState<
    string
  >("");
  const [allAppGroups, setAllAppGroups] = useState<GetAppGroupsType[]>([]);
  const [searchRatePlan, setSearchRatePlan] = useState<string>("");
  const [debouncedSearchRatePlan, setDebouncedSearchRatePlan] = useState<
    string
  >("");
  const appGroupsParentRef = useRef<HTMLUListElement>(null);
  const ratePlansParentRef = useRef<HTMLUListElement>(null);
  const ratePlansCheckedRef = useRef<getRatePlanType | undefined>(undefined);
  const [ratePlanUpdateTrigger, setRatePlanUpdateTrigger] = useState(0);
  // Use selection managers for better performance and cleaner code
  const appGroupSelection = useSelectionManager<number>();
  const tabsArr = [
    { label: "Policy Name", value: 0, selectCount: 0 },
    {
      label: "App Groups",
      value: 1,
      selectCount: 0,
    },
    {
      label: "Rate Plan",
      value: 2,
      selectCount: 0,
    },
  ];

  const {data: selectedAppGroupRateLimitData,isLoading: isLoadingSelectedAppGroupRateLimit} = useQuery({
    queryKey: ["getSelectedAppGroupRateLimit", id],
    queryFn: () => getSelectedAppGroupRateLimit(id),
    enabled: !!id,
    retry:false,
  });

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };
  const handleNext = () => {
    setValue((prev) => (prev < tabsArr.length - 1 ? prev + 1 : prev));
  };
  const handleBack = () => {
    setValue((prev) => (prev > 0 ? prev - 1 : prev));
  };

  const isNameValid = (newName: string) => {
    const nameRegex = new RegExp(Pattern.NAME);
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

  const checkNameExists = useCallback(
    async (name: string) => {
      const { data, message } = await queryClient.fetchQuery({
        queryKey: ["isAppGroupRateLimitExist", name],
        queryFn: () => isAppGroupRateLimitExist(name),
      });
      if (data.exists) {
        setNameError("App Group Rate Limit already exists");
      } else {
        isNameValid(name);
      }
    },
    [queryClient]
  );

  const handleNameChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const newName = event.target.value;
    setName(newName);
    isNameValid(newName);
    debouncedState(newName, checkNameExists);
  };

  const handleSubmitName = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!nameError) {
      setValue(1);
    }
  };
  const chunkSize = 20;

  const deferredAppGroupSearch = useDeferredValue(debouncedSearchAppGroup);
  const deferredRatePlanSearch = useDeferredValue(debouncedSearchRatePlan);
  const {
    data: appGroupsData,
    isLoading: isAppGroupsLoading,
    isError: isAppGroupsError,
    error: appGroupsError,
    fetchNextPage: fetchAppGroupsNextPage,
    hasNextPage: hasAppGroupsNextPage,
    isFetchingNextPage: fetchingNextAppGroups,
  } = useInfiniteQuery({
    queryKey: ["appGroupsForAppGroupRateLimit", deferredAppGroupSearch],
    queryFn: async ({ pageParam = 0 }) => {
      const response = await getAppGroups({
        searchParam: deferredAppGroupSearch,
        page: pageParam,
        chunkSize: chunkSize,
      });
      
      return {
        allAppGroups: response.data,
        totalAppGroups: response.total,
        totalPages: response.totalPages,
        currentPage: response.currentPage,
      };
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      if (lastPage.currentPage < lastPage.totalPages)
        return lastPage.currentPage + 1;
      return undefined;
    },
    retry: false,
    enabled: id ? !!id : true
  });

  useEffect(() => {
    if (appGroupsData?.pages?.length) {
      setAllAppGroups(appGroupsData.pages.flatMap((page) => page.allAppGroups));
    }
  }, [appGroupsData]);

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
        appGroupSelection.selectAll(
          allAppGroups.map((appGroup) => appGroup.id)
        );
      } else {
        appGroupSelection.clearAll();
      }
    },
    [allAppGroups, appGroupSelection]
  );

  const handleAppGroupsCheckboxChange = useCallback(
    (value: number) => {
      appGroupSelection.toggle(value);
    },
    [appGroupSelection]
  );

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
    setRatePlanUpdateTrigger((prev) => prev + 1);
  };

   useEffect(() => {
    if(selectedAppGroupRateLimitData){
      setName(selectedAppGroupRateLimitData.name);
      setValue(1);
      //push selected app groups to list
      setAllAppGroups(prev=> [...new Set([...prev, ...selectedAppGroupRateLimitData.appGroupNames])])
      appGroupSelection.selectAll(selectedAppGroupRateLimitData.appGroupNames.map((appGroup) => appGroup.id));
      //set rate plan
      ratePlansCheckedRef.current = allRatePlans.find((plan) => plan.id === selectedAppGroupRateLimitData.planPolicy.id);
    }
  }, [selectedAppGroupRateLimitData]);

  const {
    mutate,
    isPending,
  } = useMutation({
    mutationKey:["createAppGroupRateLimit"],
    mutationFn:(payload:getAppGroupRateLimitPayload)=>createAppGroupRateLimit(payload),
    onSuccess:(data)=>{
      showToast(data.message || "App Group Rate Limit created successfully","success");
      if (id){
        navigate(-1);
      }
      onSuccess();
    },
    onError:(error:any)=>{
      showToast(error.response.data.message || "Something went wrong","error");
    }
  });

  const handleSave = () => {
    let payload :getAppGroupRateLimitPayload = {
      appGroupIds: appGroupSelection.selectedCount ===
                            allAppGroups.length ? [] : Array.from(appGroupSelection.selectedItems).map(item=>item),
      planPolicyId: ratePlansCheckedRef.current?.id || 0,
      selectAll: appGroupSelection.selectedCount === allAppGroups.length ? true : false,
    };
    if(!id){
      payload.name = name;
    }
    if(id){
      payload.id = id;
    }
    mutate(payload);
  }

  const commonStyling: SxProps = {
    backgroundColor: "background.contentBgColor",
    width: "100%",
    padding: "8px",
    height: "100%",
    display: "flex",
    flexDirection: "column",
    gap: "16px",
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
          apiLoading={isPending}
          icon="save"
          handleOnclick={handleSave}
          disabled={isPending || !name || appGroupSelection.selectedCount === 0 || !ratePlansCheckedRef.current}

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
              <Box
                sx={{
                  backgroundColor: "background.bgColor",
                  width: "100%",
                  padding: "8px",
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
                    error={!!nameError}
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
                      Enter Profile Name
                    </label>
                    <CustomOutlinedInput
                      fullWidth
                      type={"text"}
                      placeholder="name"
                      value={name}
                      onChange={handleNameChange}
                      required
                      disabled={!!id}
                    />
                    <FormHelperText id="outlined-name-helper-text">
                      {nameError}
                    </FormHelperText>
                  </FormControl>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "flex-end",
                      marginTop: "16px",
                    }}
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
                </form>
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
                          appGroupSelection.selectedCount > 0 &&
                          appGroupSelection.selectedCount ===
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
                                    primary={appGroup?.name || ""}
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
                          {appGroupSelection
                            .getSelectedArray()
                            .map((appGroupId) => {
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
                                        {appGroup.name}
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
                            })}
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
                              setRatePlanUpdateTrigger((prev) => prev + 1);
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
      <Backdrop open={isLoadingSelectedAppGroupRateLimit}>
        <CircularProgress color="inherit" />
      </Backdrop>
    </Stack>
  );
};

export default CreateAppGroupRateLimit;
