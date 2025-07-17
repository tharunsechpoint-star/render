import {
  alpha,
  Box,
  Checkbox,
  CircularProgress,
  Collapse,
  FormControl,
  IconButton,
  InputLabel,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Paper,
  Select,
  Stack,
  Typography,
  useTheme,
} from "@mui/material";
import MenuItem from "@mui/material/MenuItem";
import {
  useDeferredValue,
  useRef,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import { useToast } from "../../components/snackBar/SnackBarComponent";
import { useInfiniteQuery, useMutation } from "@tanstack/react-query";
import {
  getAppGroups,
  getAppGroupsForUpdate,
  getRatePlans,
  updateSubscriber,
} from "./subscriberAppGroupRateLimitService";
import { useVirtualizer } from "@tanstack/react-virtual";
import HeaderBtn from "../../components/header/HeaderBtn";
import SearchInputs from "../../components/SearchInputs";
import { useSelectionManager } from "../../hooks/useSelectionManager";
import type {
  getRatePlanType,
  getAppGroupsType,
  updatePayload,
  GetAppGroupsType,
} from "./subscriberAppGroupRateLimit.interface";
import { debouncedState } from "../../common/helper/helper";
import SvgComponent from "../../components/SvgComponent";
import { useInView } from "react-intersection-observer";

type Props = {
  onSuccess: () => void;
  id: number;
};

type RatePlanState = Record<number, getRatePlanType | null>;
type OriginalPlansState = Record<number, number | null>;

const EditSubscriberAppGroupRateLimit = ({ onSuccess, id }: Props) => {
  const theme = useTheme();
  const { showToast } = useToast();
  const [searchAppGroup, setSearchAppGroup] = useState<string>("");
  const [debouncedSearchAppGroup, setDebouncedSearchAppGroup] = useState<
    string
  >("");

  const chunkSize = 30;
  const deferredAppGroupSearch = useDeferredValue(debouncedSearchAppGroup);
  const appGroupsParentRef = useRef<HTMLUListElement>(null);
  const appGroupSelection = useSelectionManager<number>();

  const [ratePlans, setRatePlans] = useState<RatePlanState>({});
  const [originalPlans, setOriginalPlans] = useState<OriginalPlansState>({});
  const [newAppGroup, setNewAppGroup] = useState<{
    isAddedd: boolean;
    appGroup: GetAppGroupsType | undefined;
    ratePlan: getRatePlanType | undefined;
  }>({
    isAddedd: false,
    appGroup: undefined,
    ratePlan: undefined,
  });

  const { ref: newAppGroupRef, inView: newAppGroupInView } = useInView();
  const { ref: newRatePlanRef, inView: newRatePlanInView } = useInView();

  const {
    data: appGroupsData,
    isLoading: isAppGroupsLoading,
    isError: isAppGroupsError,
    error: appGroupsError,
    fetchNextPage: fetchAppGroupsNextPage,
    hasNextPage: hasAppGroupsNextPage,
    isFetchingNextPage: fetchingNextAppGroups,
    refetch: refetchAppGroups,
  } = useInfiniteQuery({
    queryKey: [
      "getAppGroupsForUpdate",
      deferredAppGroupSearch,
      Array.from([id]),
    ],
    queryFn: async ({ pageParam = 0 }) => {
      const response = await getAppGroupsForUpdate({
        searchParam: deferredAppGroupSearch,
        page: pageParam,
        chunkSize: chunkSize,
        subscriberIds: [id],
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
    enabled: !!id,
  });

  const allAppGroups =
    appGroupsData?.pages?.flatMap((page) => page.allAppGroups) || [];
    
    const appGroupVirtualizer = useVirtualizer({
      count: allAppGroups.length,
      getScrollElement: () => appGroupsParentRef.current,
      estimateSize: () => 60,
    });
    console.log(appGroupsData)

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
    refetch: refetchRatePlans,
  } = useInfiniteQuery({
    queryKey: ["planPoliciesForUpdate"],
    queryFn: async ({ pageParam = 0 }) => {
      const response = await getRatePlans({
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

  useEffect(() => {
    if (newRatePlanInView && hasRatePlansNextPage && !fetchingNextRatePlans) {
      fetchRatePlansNextPage();
    }
  }, [newRatePlanInView, hasRatePlansNextPage, fetchingNextRatePlans]);

  // Update the initialization effect to prevent unnecessary updates
  useEffect(() => {
    if (appGroupsData?.pages && Object.keys(ratePlans).length === 0) {
      const newPlans: RatePlanState = {};
      const newOriginalPlans: OriginalPlansState = {};

      appGroupsData.pages.forEach((page) => {
        page.allAppGroups?.forEach((group) => {
          if (group.planPolicyId) {
            const plan = allRatePlans.find((p) => p.id === group.planPolicyId);
            if (plan) {
              newPlans[group.id] = plan;
              newOriginalPlans[group.id] = group.planPolicyId;
            }
          } else {
            newOriginalPlans[group.id] = null;
          }
        });
      });

      // Only update if we have new data
      if (
        Object.keys(newPlans).length > 0 ||
        Object.keys(newOriginalPlans).length > 0
      ) {
        setRatePlans((prev) => ({ ...prev, ...newPlans }));
        setOriginalPlans((prev) => ({ ...prev, ...newOriginalPlans }));
      }
    }
  }, [appGroupsData?.pages, allRatePlans, ratePlans]); // Only run when these dependencies change

  const {
    data: newAppGroupsData,
    isLoading: isNewAppGroupsLoading,
    isError: isNewAppGroupsError,
    error: newAppGroupsError,
    fetchNextPage: fetchNewAppGroupsNextPage,
    hasNextPage: hasNewAppGroupsNextPage,
    isFetchingNextPage: fetchingNextNewAppGroups,
    refetch: refetchNewAppGroups,
  } = useInfiniteQuery({
    queryKey: ["newAppGroups" [id]],
    queryFn: async ({ pageParam = 0 }) => {
      const response = await getAppGroups({
        searchParam: "",
        page: pageParam,
        chunkSize: chunkSize,
        subscriberIds: [id],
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
    enabled: true,
    retry: false,
  });

  const allNewAppGroups =
    newAppGroupsData?.pages?.flatMap((page) => page.allAppGroups) || [];
  useEffect(() => {
    if (
      newAppGroupInView &&
      hasNewAppGroupsNextPage &&
      !fetchingNextNewAppGroups
    ) {
      fetchNewAppGroupsNextPage();
    }
  }, [newAppGroupInView, hasNewAppGroupsNextPage, fetchingNextNewAppGroups]);

  const hasChanges = useMemo(() => {
    const allAppGroupIds = new Set(
      [...Object.keys(ratePlans), ...Object.keys(originalPlans)].map(Number)
    );

    return Array.from(allAppGroupIds).some((id) => {
      const currentPlanId = ratePlans[id]?.id ?? null;
      const originalPlanId = originalPlans[id] ?? null;
      return currentPlanId !== originalPlanId;
    });
  }, [ratePlans, originalPlans]);

  const { mutate: updateSubscriberAppGroupRateLimit, isPending } = useMutation({
    mutationKey: ["updateSubscriber", id],
    mutationFn: (payload: updatePayload) => updateSubscriber(payload),
    onSuccess: async (data) => {
      showToast(data.message || "Updated Successfully", "success");
      setNewAppGroup({
        isAddedd: false,
        appGroup: undefined,
        ratePlan: undefined,
      });
      appGroupSelection.clearAll();
      await refetchAppGroups();
      await refetchRatePlans();
      await refetchNewAppGroups();
      setRatePlans({});
      setOriginalPlans({});
    },
    onError: (error: any) => {
      showToast(error.response.data.message || "Failed to update", "error");
    },
  });

  const handleSave = () => {
    if (!ratePlans) return;
    const changedAppGroups = Object.entries(ratePlans).filter(([id, plan]) => {
      const originalPlanId = originalPlans[Number(id)] ?? null;
      return plan?.id !== originalPlanId;
    });
    const payload: updatePayload = {
      subscriberId: id,
      updateAppGroupRate: changedAppGroups.map(([id, plan]) => ({
        appGroupId: Number(id),
        planPolicyId: plan?.id || 0,
      })),
      deleteAppGroupRate: [],
      deleteAllAppGroupRate: false,
      newAppGroupRate: [],
    };
    updateSubscriberAppGroupRateLimit(payload);
  };

  const handleSaveNewRow = () => {
    if (!newAppGroup) return;
    const payload: updatePayload = {
      subscriberId: id,
      newAppGroupRate: [
        {
          appGroupId: newAppGroup.appGroup?.id || 0,
          planPolicyId: newAppGroup.ratePlan?.id || 0,
        },
      ],
      updateAppGroupRate: [],
      deleteAppGroupRate: [],
      deleteAllAppGroupRate: false,
    };
    updateSubscriberAppGroupRateLimit(payload);
  };

  const deleteAppGroups = () => {
    console.log(appGroupSelection.selectedItems);
    const payload: updatePayload = {
      subscriberId: id,
      deleteAppGroupRate:
        appGroupSelection.selectedCount === allAppGroups.length
          ? []
          : Array.from(appGroupSelection.selectedItems).map((item) => item),
      updateAppGroupRate: [],
      deleteAllAppGroupRate:
        appGroupSelection.selectedCount === allAppGroups.length ? true : false,
      newAppGroupRate: [],
    };
    updateSubscriberAppGroupRateLimit(payload);
  };

  return (
    <Stack
      sx={{
        flex: 1,
        gap: 1,
        backgroundColor: "background.contentBgColor",
        paddingBottom: "18px",
      }}
    >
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
          icon="save"
          disabled={!hasChanges || isPending}
          handleOnclick={handleSave}
          apiLoading={isPending}
        />
      </Box>
      <Stack sx={{ overflowY: "auto", gap: 0.5, height: "auto" }}>
        <Paper
          sx={{
            padding: "10px 16px",
            borderRadius: "8px 8px 0px 0px",
            boxShadow: theme.customShadows.sm,
            display: "flex",
            alignItems: "center",
            gap: 1,
          }}
        >
          <Checkbox
            checked={
              appGroupSelection.selectedCount > 0 &&
              appGroupSelection.selectedCount === allAppGroups.length
            }
            indeterminate={
              appGroupSelection.selectedCount > 0 &&
              appGroupSelection.selectedCount < allAppGroups.length
            }
            onChange={(e) => handleAllAppGroupsCheckboxChange(e.target.checked)}
          />
          <Stack flex={1} direction={"row"} alignItems={"center"} gap={1}>
            <SearchInputs
              placeholder="Search"
              value={searchAppGroup}
              handleSearch={(e) => {
                const value = e.target.value;
                setSearchAppGroup(value);
                debouncedState(value, setDebouncedSearchAppGroup);
              }}
              onClear={() => {
                setSearchAppGroup("");
                debouncedState("", setDebouncedSearchAppGroup);
              }}
            />
          </Stack>
          <HeaderBtn
            title="Delete"
            color={"error"}
            icon="delete"
            disabled={appGroupSelection.selectedCount === 0 || isPending}
            handleOnclick={deleteAppGroups}
          />
        </Paper>
        <Stack sx={{ flex: 1 }}>
          {isAppGroupsLoading ? (
            <Box
              sx={{
                flex: 1,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <CircularProgress />
            </Box>
          ) : !allAppGroups.length ? (
            <Box
              sx={{
                flex: 1,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <Typography>No Application Groups Found</Typography>
            </Box>
          ) : (
            <Stack
              sx={{
                overflowY: "auto",
                backgroundColor: "background.paper",
                borderRadius: "8px",
                flex: 1,
                paddingBottom: "16px",
                display: "flex",
                flexDirection: "column",
                gap: 1,
              }}
            >
              <List
                disablePadding
                ref={appGroupsParentRef}
                sx={{
                  height: "100%",
                  overflow: "auto",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <Box
                  sx={{
                    height: `${appGroupVirtualizer.getTotalSize()}px`,
                    width: "100%",
                    position: "relative",
                  }}
                >
                  {appGroupVirtualizer.getVirtualItems().map((vItem) => {
                    const appGroup = allAppGroups[
                      vItem.index
                    ] as getAppGroupsType;
                    if (!appGroup) return null;
                    return (
                      <ListItem
                        key={vItem.key}
                        sx={{ width: "100%" }}
                        disablePadding
                      >
                        <ListItemButton
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            width: "100%",
                            borderBottom: `1px solid ${theme.palette.divider}`,
                            gap: 1,
                          }}
                          dense
                          // onClick={(e) => {
                          //   e.stopPropagation();
                          //   handleAppGroupsCheckboxChange(appGroup.id)
                          // }}
                        >
                          <Stack direction="row" alignItems="center" gap={1}>
                            <Checkbox
                              checked={appGroupSelection.isSelected(
                                appGroup.id
                              )}
                              onChange={(e) =>
                                handleAppGroupsCheckboxChange(appGroup.id)
                              }
                              onClick={(e) => e.stopPropagation()}
                            />
                            <ListItemText
                              sx={{ fontWeight: 600 }}
                              primary={appGroup.appGroupName + ": "}
                            />
                          </Stack>
                          <Box sx={{ flex: 1 }}>
                            <FormControl fullWidth size="small">
                              <Select
                                labelId={`ratePlan-${appGroup.id}`}
                                value={ratePlans[appGroup.id]?.id || ""}
                                onChange={(e) => {
                                  const selectedPlan = allRatePlans.find(
                                    (plan) => plan.id === e.target.value
                                  );
                                  if (selectedPlan) {
                                    setRatePlans((prev) => ({
                                      ...prev,
                                      [appGroup.id]: selectedPlan,
                                    }));
                                  }
                                }}
                                displayEmpty
                                renderValue={(selected) => {
                                  if (!selected) {
                                    return <em>Select Rate Plan</em>;
                                  }
                                  const plan = allRatePlans.find(
                                    (p) => p.id === selected
                                  );
                                  return plan ? (
                                    <Typography
                                      sx={{
                                        color: "text.primary",
                                      }}
                                    >
                                      {plan.name}
                                      <Typography
                                        sx={{ color: "text.secondary" }}
                                        component={"span"}
                                      >
                                        {" "}
                                        ( ↑ {plan.uploadLimit} / ↓{" "}
                                        {plan.downloadLimit} )
                                      </Typography>
                                    </Typography>
                                  ) : (
                                    selected
                                  );
                                }}
                                inputProps={{
                                  "aria-label": "Select rate plan",
                                }}
                              >
                                <MenuItem value="">
                                  <em>None</em>
                                </MenuItem>
                                {allRatePlans.map((plan) => (
                                  <MenuItem key={plan.id} value={plan.id}>
                                    {plan.name}
                                  </MenuItem>
                                ))}
                                {fetchingNextRatePlans && (
                                  <MenuItem disabled>
                                    <Box
                                      sx={{
                                        display: "flex",
                                        justifyContent: "center",
                                        width: "100%",
                                      }}
                                    >
                                      <CircularProgress size={20} />
                                    </Box>
                                  </MenuItem>
                                )}
                                <Box
                                  ref={newRatePlanRef}
                                  sx={{ display: "none" }}
                                />
                              </Select>
                            </FormControl>
                          </Box>
                        </ListItemButton>
                      </ListItem>
                    );
                  })}
                </Box>
                <Collapse
                  in={newAppGroup.isAddedd}
                  timeout="auto"
                  unmountOnExit
                >
                  <ListItem
                    disablePadding
                    sx={{
                      padding: "8px",
                    }}
                  >
                    <Box
                      sx={{
                        width: "100%",
                        display: "flex",
                        alignItems: "center",
                        border: `1px solid ${theme.palette.divider}`,
                        gap: 2,
                        borderRadius: 1,
                        p: 1,
                      }}
                    >
                      <Stack
                        direction={"row"}
                        flex={2}
                        alignItems={"center"}
                        gap={1}
                        sx={{}}
                      >
                        <Typography
                          sx={{
                            color: "text.secondary",
                            fontSize: "14px",
                            fontWeight: 500,
                          }}
                        >
                          App Group Mapping :{" "}
                        </Typography>
                        <FormControl sx={{ flex: 1 }} size="small">
                          <InputLabel id="select-label-app-group" sx={{}}>
                            App Group
                          </InputLabel>
                          <Select
                            labelId="select-label-app-group"
                            id="select-label-app-group"
                            label="App Group"
                            color="primary"
                            sx={{
                              "& .MuiSelect-select": {
                                // paddingY: "8px",
                              },
                            }}
                            value={newAppGroup.appGroup?.id?.toString() || ""}
                            onChange={(e) => {
                              setNewAppGroup({
                                ...newAppGroup,
                                appGroup: allNewAppGroups.find(
                                  (appGroup) =>
                                    appGroup.id === Number(e.target.value)
                                ),
                              });
                            }}
                          >
                            {allNewAppGroups.length === 0 && (
                              <MenuItem disabled>
                                <Typography sx={{ color: "text.secondary" }}>
                                  No App Groups Found
                                </Typography>
                              </MenuItem>
                            )}
                            {allNewAppGroups.map((appGroup) => (
                              <MenuItem
                                key={appGroup.id}
                                value={appGroup.id.toString()}
                              >
                                {appGroup.appGroupName}
                              </MenuItem>
                            ))}
                            <Box
                              ref={newAppGroupRef}
                              sx={{ display: "none" }}
                            />
                            {fetchingNextAppGroups && (
                              <MenuItem disabled>
                                <Box
                                  sx={{
                                    display: "flex",
                                    justifyContent: "center",
                                    width: "100%",
                                  }}
                                >
                                  <CircularProgress size={20} />
                                </Box>
                              </MenuItem>
                            )}
                          </Select>
                        </FormControl>
                      </Stack>
                      <FormControl sx={{ flex: 1.2 }} size="small">
                        <InputLabel id="select-label-rate" sx={{}}>
                          Rate Plan
                        </InputLabel>
                        <Select
                          labelId="select-label-rate"
                          id="select-label-rate"
                          color="primary"
                          label="Rate Plan"
                          sx={{
                            "& .MuiSelect-select": {
                              // paddingY: "8px",
                            },
                          }}
                          value={newAppGroup.ratePlan?.id?.toString() || ""}
                          onChange={(e) => {
                            setNewAppGroup({
                              ...newAppGroup,
                              ratePlan: allRatePlans.find(
                                (ratePlan) =>
                                  ratePlan.id === Number(e.target.value)
                              ),
                            });
                          }}
                        >
                          {allRatePlans.length === 0 && (
                            <MenuItem disabled>
                              <Typography sx={{ color: "text.secondary" }}>
                                No Rate Plans Found
                              </Typography>
                            </MenuItem>
                          )}
                          {allRatePlans.map((ratePlan) => (
                            <MenuItem
                              key={ratePlan.id}
                              value={ratePlan.id.toString()}
                            >
                              {ratePlan.name}
                            </MenuItem>
                          ))}
                          {fetchingNextRatePlans && (
                            <MenuItem disabled>
                              <Box
                                sx={{
                                  display: "flex",
                                  justifyContent: "center",
                                  width: "100%",
                                }}
                              >
                                <CircularProgress size={20} />
                              </Box>
                            </MenuItem>
                          )}
                          <Box ref={newRatePlanRef} sx={{ display: "none" }} />
                        </Select>
                      </FormControl>
                      <Stack direction={"row"} alignItems={"center"} gap={1}>
                        <IconButton
                          size="small"
                          sx={{
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "center",
                            backgroundColor: alpha(
                              theme.palette.success.main,
                              0.16
                            ),
                            borderRadius: "50%",
                            color: theme.palette.success.main,
                          }}
                          disabled={
                            newAppGroup.appGroup?.id === undefined ||
                            newAppGroup.ratePlan?.id === undefined ||
                            isPending
                          }
                          onClick={handleSaveNewRow}
                        >
                          {isPending ? (
                            <CircularProgress size={20} />
                          ) : (
                            <SvgComponent
                              icon={"check"}
                              style={{ fill: "currentcolor" }}
                            />
                          )}
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={() => {
                            setNewAppGroup({
                              isAddedd: false,
                              appGroup: undefined,
                              ratePlan: undefined,
                            });
                          }}
                        >
                          <SvgComponent
                            icon={"close"}
                            style={{ fill: "currentcolor" }}
                          />
                        </IconButton>
                      </Stack>
                    </Box>
                  </ListItem>
                </Collapse>
              </List>
            </Stack>
          )}
        </Stack>
        {appGroupVirtualizer.getVirtualItems().length === 0 && (
          <Collapse in={newAppGroup.isAddedd} timeout="auto" unmountOnExit>
            <ListItem
              disablePadding
              sx={{
                padding: "8px",
              }}
            >
              <Box
                sx={{
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  border: `1px solid ${theme.palette.divider}`,
                  gap: 2,
                  borderRadius: 1,
                  p: 1,
                }}
              >
                <Stack
                  direction={"row"}
                  flex={2}
                  alignItems={"center"}
                  gap={1}
                  sx={{}}
                >
                  <Typography
                    sx={{
                      color: "text.secondary",
                      fontSize: "14px",
                      fontWeight: 500,
                    }}
                  >
                    App Group Mapping :{" "}
                  </Typography>
                  <FormControl sx={{ flex: 1 }} size="small">
                    <InputLabel id="select-label-app-group" sx={{}}>
                      App Group
                    </InputLabel>
                    <Select
                      labelId="select-label-app-group"
                      id="select-label-app-group"
                      label="App Group"
                      color="primary"
                      sx={{
                        "& .MuiSelect-select": {
                          // paddingY: "8px",
                        },
                      }}
                      value={newAppGroup.appGroup?.id?.toString() || ""}
                      onChange={(e) => {
                        setNewAppGroup({
                          ...newAppGroup,
                          appGroup: allNewAppGroups.find(
                            (appGroup) => appGroup.id === Number(e.target.value)
                          ),
                        });
                      }}
                    >
                      {allNewAppGroups.length === 0 && (
                        <MenuItem disabled>
                          <Typography sx={{ color: "text.secondary" }}>
                            No App Groups Found
                          </Typography>
                        </MenuItem>
                      )}
                      {allNewAppGroups.map((appGroup) => (
                        <MenuItem
                          key={appGroup.id}
                          value={appGroup.id.toString()}
                        >
                          {appGroup.appGroupName}
                        </MenuItem>
                      ))}
                      <Box ref={newAppGroupRef} sx={{ display: "none" }} />
                      {fetchingNextAppGroups && (
                        <MenuItem disabled>
                          <Box
                            sx={{
                              display: "flex",
                              justifyContent: "center",
                              width: "100%",
                            }}
                          >
                            <CircularProgress size={20} />
                          </Box>
                        </MenuItem>
                      )}
                    </Select>
                  </FormControl>
                </Stack>
                <FormControl sx={{ flex: 1.2 }} size="small">
                  <InputLabel id="select-label-rate" sx={{}}>
                    Rate Plan
                  </InputLabel>
                  <Select
                    labelId="select-label-rate"
                    id="select-label-rate"
                    color="primary"
                    label="Rate Plan"
                    sx={{
                      "& .MuiSelect-select": {
                        // paddingY: "8px",
                      },
                    }}
                    value={newAppGroup.ratePlan?.id?.toString() || ""}
                    onChange={(e) => {
                      setNewAppGroup({
                        ...newAppGroup,
                        ratePlan: allRatePlans.find(
                          (ratePlan) => ratePlan.id === Number(e.target.value)
                        ),
                      });
                    }}
                  >
                    {allRatePlans.length === 0 && (
                      <MenuItem disabled>
                        <Typography sx={{ color: "text.secondary" }}>
                          No Rate Plans Found
                        </Typography>
                      </MenuItem>
                    )}
                    {allRatePlans.map((ratePlan) => (
                      <MenuItem
                        key={ratePlan.id}
                        value={ratePlan.id.toString()}
                      >
                        {ratePlan.name}
                      </MenuItem>
                    ))}
                    {fetchingNextRatePlans && (
                      <MenuItem disabled>
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "center",
                            width: "100%",
                          }}
                        >
                          <CircularProgress size={20} />
                        </Box>
                      </MenuItem>
                    )}
                    <Box ref={newRatePlanRef} sx={{ display: "none" }} />
                  </Select>
                </FormControl>
                <Stack direction={"row"} alignItems={"center"} gap={1}>
                  <IconButton
                    size="small"
                    sx={{
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      backgroundColor: alpha(theme.palette.success.main, 0.16),
                      borderRadius: "50%",
                      color: theme.palette.success.main,
                    }}
                    disabled={
                      newAppGroup.appGroup?.id === undefined ||
                      newAppGroup.ratePlan?.id === undefined ||
                      isPending
                    }
                    onClick={handleSaveNewRow}
                  >
                    {isPending ? (
                      <CircularProgress size={20} />
                    ) : (
                      <SvgComponent
                        icon={"check"}
                        style={{ fill: "currentcolor" }}
                      />
                    )}
                  </IconButton>
                  <IconButton
                    size="small"
                    onClick={() => {
                      setNewAppGroup({
                        isAddedd: false,
                        appGroup: undefined,
                        ratePlan: undefined,
                      });
                    }}
                  >
                    <SvgComponent
                      icon={"close"}
                      style={{ fill: "currentcolor" }}
                    />
                  </IconButton>
                </Stack>
              </Box>
            </ListItem>
          </Collapse>
        )}
      </Stack>
      <Stack
        direction={"row"}
        alignItems={"center"}
        justifyContent={"flex-end"}
        sx={{
          backgroundColor: "background.bgColor",
          paddingY: "6px",
        }}
      >
        <HeaderBtn
          title="Add"
          icon="add_circle"
          disabled={newAppGroup.isAddedd}
          color="primary"
          handleOnclick={() => {
            allNewAppGroups.length === 0 ? showToast("Please create app groups","info") :
            setNewAppGroup({
              isAddedd: true,
              appGroup: undefined,
              ratePlan: undefined,
            });
          }}
        />
      </Stack>
    </Stack>
  );
};

export default EditSubscriberAppGroupRateLimit;
