import React, {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  Typography,
  Box,
  alpha,
  Divider,
  Paper,
  Fade,
  useTheme,
  Tooltip,
  IconButton,
  useMediaQuery,
} from "@mui/material";
import EmptyPage from "../../components/EmptyPage";
import { useLocation, useNavigate } from "react-router-dom";
import {
  useQuery,
  useQueryClient,
  keepPreviousData,
} from "@tanstack/react-query";
import { getPlanSubscribers } from "./subscriberRateLimitService";
import type { SubscriberListResponse } from "./subscriberRateLimitInterface";

import { Drawer, Main } from "../../components/buttons/drawer/InnerDrawer";
import { drawerWidth } from "../../utils/constants";
import SvgComponent from "../../components/SvgComponent";
import HeaderBtn from "../../components/header/HeaderBtn";
import { TransitionGroup } from "react-transition-group";
import { getFormattedDate } from "../../common/helper/helper";
import { useToast } from "../../components/snackBar/SnackBarComponent";
import SearchInputs from "../../components/SearchInputs";
import SomethingWentWrong from "../../components/SomethingWentWrong";
import { useCcsConfig } from "../../hooks/useCcsConfig";
import type {
  RateLimitPlan,
  RateLimitResponse,
  RatePlanListResponse,
  UpdateSubscriberPlanPayload,
  Response,
} from "./subscriberRateLimitInterface";
import {
  getAllRateLimitPlans,
  updatePlanSubscribers,
} from "./subscriberRateLimitService";
import SubscriberTable from "../../components/SubscriberTable";
import SubscriberSelectionModal from "../../components/SubscriberSelectionModal";
import type { AxiosError } from "axios";

const SubscriberRateLimit: React.FC = () => {
  const queryClient = useQueryClient();
  const location = useLocation();
  const navigate = useNavigate();
  const theme = useTheme();
  const { showToast } = useToast();

  // State for subscriber edit modal
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [currentPlanId, setCurrentPlanId] = useState<number | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [innerDrawerOpen, setInnerDrawerOpen] = useState(true);
  const [activeIndex, setActiveIndex] = useState<{
    name: string;
    index: number;
    hasSubscribers: boolean;
  }>({ name: "", index: 0, hasSubscribers: false });

  const [apiFailed, setApiFailed] = useState(false);

  const [searchRatePlans, setSearchRatePlans] = useState<string>("");

  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [searchQuery, setSearchQuery] = useState("");

  // Fetch subscribers for the selected plan
  const {
    data: subscribersData,
    isLoading: isLoadingSubscribers,
    error: subscribersError,
  } = useQuery<RateLimitResponse<SubscriberListResponse>>({
    queryKey: [
      "planSubscribers",
      activeIndex.index,
      page,
      pageSize,
      searchQuery,
    ],
    queryFn: () =>
      getPlanSubscribers(activeIndex.index, {
        chunkSize: pageSize,
        initialOffset: page * pageSize,
        searchParam: searchQuery,
      }),
    enabled: !!activeIndex.index,
    placeholderData: keepPreviousData,
    retry: false,
  });

  // Handle page change
  const handlePageChange = useCallback((newPage: number) => {
    setPage(newPage);
  }, []);

  // Handle page size change
  const handlePageSizeChange = useCallback((newPageSize: number) => {
    setPageSize(newPageSize);
    setPage(0); // Reset to first page when changing page size
  }, []);

  // Handle search
  const handleSearch = useCallback((value: string) => {
    setSearchQuery(value);
    setPage(0); // Reset to first page when searching
  }, []);

  useEffect(() => {
    console.log("openEditModal", editModalOpen);
  }, [editModalOpen]);
  // Handle opening the edit modal
  const handleOpenEditModal = (planId: number) => {
    setCurrentPlanId(planId);
    setEditModalOpen(true);
  };

  const handleSaveSubscribers = useCallback(
    async (subscriberChanges: UpdateSubscriberPlanPayload) => {
      if (!currentPlanId) return;

      setIsSaving(true);
      try {
        const response = await updatePlanSubscribers(
          currentPlanId,
          subscriberChanges
        );

        await Promise.all([
          queryClient.invalidateQueries({
            queryKey: ["getPlansubscribers"],
            refetchType: "all",
            exact: false,
          }),
          queryClient.invalidateQueries({
            queryKey: ["getAllRateLimitPlans"],
            refetchType: "all",
            exact: false,
          }),
        ]);

        setActiveIndex((prev) => ({
          ...prev,
          hasSubscribers: true,
        }));

        showToast(response?.message, "success", 3000);
        setEditModalOpen(false);
      } catch (error: any) {
        const errorMessage = error.response?.data?.message;
        showToast(errorMessage, "error", 3000);
      } finally {
        setIsSaving(false);
      }
    },
    [currentPlanId, queryClient]
  );

  const toggelDrawer = () => {
    setInnerDrawerOpen((prev) => !prev);
  };

  const {
    data: gmsConfig,
    isLoading: gmsLoading,
    isError: gmsError,
    refetch: refetchGms,
  } = useCcsConfig();

  const {
    data,
    isLoading,
    isError: isRateLimitError,
    error,
    refetch,
  } = useQuery<
    RateLimitResponse<RatePlanListResponse>,
    AxiosError<Response>,
    RateLimitPlan[]
  >({
    queryKey: ["getAllRateLimitPlans"],
    queryFn: () =>
      getAllRateLimitPlans({
        chunkSize: 10,
        initialOffset: 0,
        searchParam: "",
      }),
    retry: false,
    select: (response) => response.data.planPolicyDetails,
    placeholderData: keepPreviousData,
  });

  useEffect(() => {
    if (isRateLimitError) {
      const errorMessage = error?.response?.data?.message || "";
      showToast(errorMessage, "error", 3000);
    }
  }, [isRateLimitError]);

  const filteredRatePlans = useMemo(() => {
    const searchTerm = searchRatePlans.toLowerCase();
    if (data && data.length > 0) {
      return data?.filter((item: RateLimitPlan) =>
        item.name.toLowerCase().includes(searchTerm)
      );
    }
    return [];
  }, [data, searchRatePlans]);

  // Memoize the rate plans data to prevent unnecessary re-renders
  const memoizedRatePlans = useMemo(() => data || [], [data]);

  useEffect(() => {
    if (memoizedRatePlans && memoizedRatePlans.length > 0) {
      const ratePlan =
        memoizedRatePlans.find((item) =>
          activeIndex.name
            ? item.name === activeIndex.name
            : item.id === activeIndex.index
        ) || memoizedRatePlans[0]; // Fallback to first rate plan if not found

      // Only update if something actually changed
      if (
        ratePlan &&
        (ratePlan.id !== activeIndex.index ||
          ratePlan.name !== activeIndex.name ||
          Boolean(ratePlan.subscriberAttached) !== activeIndex.hasSubscribers)
      ) {
        setActiveIndex({
          index: ratePlan.id,
          name: ratePlan.name,
          hasSubscribers: Boolean(ratePlan.subscriberAttached),
        });
      }
    } else if (
      memoizedRatePlans?.length === 0 &&
      (activeIndex.name !== "" ||
        activeIndex.index !== 0 ||
        activeIndex.hasSubscribers !== false)
    ) {
      setActiveIndex({
        name: "",
        index: 0,
        hasSubscribers: false,
      });
    }
  }, [
    memoizedRatePlans,
    activeIndex.name,
    activeIndex.index,
    activeIndex.hasSubscribers,
  ]);

  // Update activeIndex.hasSubscribers based on current subscribers data
  useEffect(() => {
    if (subscribersData?.data?.subscribers && activeIndex.index) {
      const hasSubscribers = subscribersData.data.subscribers.length > 0;
      if (hasSubscribers !== activeIndex.hasSubscribers) {
        setActiveIndex((prev) => ({
          ...prev,
          hasSubscribers: hasSubscribers,
        }));
      }
    }
  }, [subscribersData, activeIndex.index, activeIndex.hasSubscribers]);

  useEffect(() => {
    if (apiFailed && !isRateLimitError && !gmsError) {
      setApiFailed(false);
    }
  }, [apiFailed, isRateLimitError, gmsError]);
  const handleRetry = useCallback(async () => {
    setApiFailed(true); // ✅ Reset state before retrying
    await refetch();
    await refetchGms();
  }, [isRateLimitError, gmsError]);
  // const profiles:profileObj[] = [];

  const belowLarge = useMediaQuery(theme.breakpoints.down("lg"));
  useEffect(() => {
    if (belowLarge && innerDrawerOpen) {
      // If below 'lg' and the drawer is open, toggle (close) it
      setInnerDrawerOpen((prev) => !prev);
    } else if (!belowLarge && !innerDrawerOpen) {
      // If above 'lg' and the drawer is closed, toggle (open) it
      setInnerDrawerOpen((prev) => !prev);
    }
  }, [belowLarge]);

  const handleSetTab = (item: RateLimitPlan, index: number) => {
    if (activeIndex.index === index) {
      return;
    }
    setActiveIndex({
      name: item.name,
      index,
      hasSubscribers: item.subscriberAttached > 0,
    });
  };

  return apiFailed || isRateLimitError || gmsError ? (
    <SomethingWentWrong onRetry={handleRetry} isLoading={isLoading} />
  ) : memoizedRatePlans.length === 0 && !isLoading ? (
    <Fragment>
      <EmptyPage
        backgroundIcon={false}
        title="No Rate Plans are created !!"
        subTitle={"Start creating Rate Plans by selecting different limits."}
        // btnText="create"
        // onClickHandle={openCreate}
        disabled={!!gmsConfig?.ccsStatus}
      />
    </Fragment>
  ) : (
    <Fragment>
      <Box
        sx={{
          display: "flex",
          width: "100%",
          height: "100%",
          overflow: "hidden",
        }}
      >
        <Drawer
          sx={{
            zIndex: innerDrawerOpen ? 1 : 0,
            position: "relative",
            width: drawerWidth,
            flexShrink: 0,
            "& .MuiDrawer-paper": {
              width: drawerWidth,
              boxSizing: "border-box",
              borderRight: "1px solid transparent",
              borderColor: "divider",
            },
          }}
          variant="persistent"
          anchor="left"
          open={innerDrawerOpen}
        >
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              // height: "92%",
              flex: 1,
              backgroundColor: "background.bgColor",
              overflow: "hidden",
            }}
          >
            <Box
              sx={{
                padding: "16px 24px",
                display: "flex",
                flexDirection: "column",
                gap: "8px",
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "row",
                  justifyContent: "flex-start",
                  gap: "12px",
                  alignItems: "center",
                  position: "relative",
                }}
              >
                <Box
                  sx={{
                    padding: "5px",
                    borderRadius: "50%",
                    display: "flex",
                    alignItem: "center",
                    backgroundColor: alpha("#00BCD4", 0.16),
                  }}
                >
                  <SvgComponent
                    icon="folder"
                    style={{ fill: "#00BCD4", width: "22px", height: "22px" }}
                  />
                </Box>
                <Typography
                  variant={"h6"}
                  sx={{
                    fontWeight: 600,
                    fontFamily: "Montserrat",
                    fontSize: "18px",
                    textTransform: "capitalize",
                  }}
                >
                  Subscriber Rate Limit
                </Typography>
              </Box>
            </Box>
            <Divider />
            <Box
              sx={{
                position: "relative",
                display: "flex",
                height: "100%",
                flexDirection: "column",
                overflowY: "auto",
              }}
            >
              <Box
                sx={{
                  flex: 1,
                  display: "flex",
                  gap: "8px",
                  flexDirection: "column",
                  overflowY: "auto",
                  padding: "8px",
                  alignItems: "center",
                  width: "100%",
                }}
              >
                <Paper
                  sx={{
                    width: "100%",
                    padding: "4px 8px",
                    borderRadius: "8px",
                  }}
                >
                  <SearchInputs
                    value={searchRatePlans}
                    handleSearch={(e: any) =>
                      setSearchRatePlans(e.target.value)
                    }
                    placeholder="Search Rate Limit Plans"
                    colorBlue
                    onClear={() => setSearchRatePlans("")}
                  />
                </Paper>
                <TransitionGroup
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "8px",
                    alignItems: "center",
                    width: "100%",
                    flex: 1,
                    overflowY: "auto",
                  }}
                >
                  {memoizedRatePlans.length === 0 && !isLoading && (
                    <Typography
                      sx={{
                        width: "100%",
                        textAlign: "center",
                        padding: "6px",
                      }}
                    >
                      No results found
                    </Typography>
                  )}
                  {filteredRatePlans &&
                    filteredRatePlans.map((item, index) => (
                      <Fade key={index} in={true}>
                        <Paper
                          sx={{
                            width: "100%",
                            cursor: "pointer",
                            borderRadius: "8px",
                            padding: "12px",
                            display: "flex",
                            flexDirection: "column",
                            boxShadow:
                              activeIndex.name === item.name
                                ? theme.customShadows.md
                                : theme.customShadows.sm,
                            backgroundColor:
                              activeIndex.name === item.name
                                ? "initial"
                                : theme.palette.action.selected,
                            border: "1.5px solid",
                            borderColor:
                              activeIndex.name === item.name
                                ? "primary.main"
                                : "transparent",
                            transition: "all 200ms ease-in",
                            position: "relative",
                          }}
                          onClick={() => handleSetTab(item, item.id)}
                        >
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              gap: "8px",
                            }}
                          >
                            <Box
                              sx={{
                                flex: 1,
                                display: "flex",
                                alignItems: "center",
                                gap: "4px",
                                alignItem: "center",
                                color: "primary.main",
                              }}
                            >
                              <SvgComponent
                                icon={"urlFile"}
                                style={{
                                  fill: "currentcolor",
                                }}
                              />
                              <Typography
                                variant="h1"
                                sx={{
                                  flex: 1,
                                  textTransform: "capitalize",
                                  fontSize: "15px",
                                  fontWeight: 600,
                                  color: "text.secondary",
                                }}
                              >
                                {item.name}
                              </Typography>
                            </Box>
                          </Box>
                          <Divider
                            sx={{ marginTop: "6px", marginBottom: "8px" }}
                          />
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                            }}
                          >
                            <Typography
                              sx={{
                                fontSize: "14px",
                                fontWeight: 500,
                                maxWidth: "172px",
                                overflow: "hidden",
                                color: "text.secondary",
                              }}
                            >
                              Subscribers Attached
                            </Typography>

                            <Typography
                              variant={"h1"}
                              sx={{
                                fontSize: "13px",
                                fontWeight: 500,
                                textOverflow: "ellipsis",
                                maxWidth: "120px",
                                overflow: "auto",
                                minWidth: "88px",
                                textAlign: "left",
                                textDecoration:
                                  item.subscriberAttached > 0
                                    ? "underline"
                                    : "none",
                                color:
                                  item.subscriberAttached > 0
                                    ? theme.palette.primary.light
                                    : "text.secondary",
                              }}
                            >
                              {item.subscriberAttached > 0
                                ? item.subscriberAttached + " Subscribers"
                                : "---"}
                            </Typography>
                          </Box>
                          <Divider
                            sx={{ marginTop: "6px", marginBottom: "8px" }}
                          />
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                            }}
                          >
                            <Typography
                              sx={{
                                fontSize: "14px",
                                fontWeight: 500,
                                maxWidth: "172px",
                                overflow: "hidden",
                                color: "text.secondary",
                              }}
                            >
                              Upload/Download Limit
                            </Typography>

                            <Typography
                              variant="body2"
                              sx={{
                                maxWidth: "88px",
                                color: "text.secondary",
                                fontWeight: 500,
                              }}
                            >
                              {item.uploadLimit}/{item.downloadLimit}
                            </Typography>
                          </Box>
                          <Divider
                            sx={{ marginTop: "6px", marginBottom: "8px" }}
                          />
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                            }}
                          >
                            <Typography
                              sx={{
                                fontSize: "14px",
                                fontWeight: 500,
                                color: "text.secondary",
                              }}
                            >
                              Last Updated At
                            </Typography>
                            <Typography
                              variant="body2"
                              sx={{
                                maxWidth: "88px",
                                color: "text.secondary",
                                fontWeight: 500,
                              }}
                            >
                              {getFormattedDate(item.updatedAt)}
                            </Typography>
                          </Box>
                        </Paper>
                      </Fade>
                    ))}
                </TransitionGroup>
              </Box>
            </Box>
          </Box>
        </Drawer>
        <Main open={innerDrawerOpen}>
          <Box
            sx={{
              flex: 1,
              height: "100%",
              width: "100%",
              backgroundColor: "background.contentBgColor",
              display: "flex",
              flexDirection: "column",
              overflowX: "auto",
              // gap: "6px",
            }}
          >
            <Paper
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "10px 14px",
                borderRadius: 0,
                boxShadow: theme.customShadows.sm,
              }}
            >
              <Box>
                <Box
                  sx={{ display: "flex", alignItems: "center", gap: "12px" }}
                >
                  <Tooltip title={innerDrawerOpen ? "close" : "open"}>
                    <IconButton aria-label="open drawer" onClick={toggelDrawer}>
                      {innerDrawerOpen ? (
                        <SvgComponent
                          icon="leftPanelClose"
                          style={{ fill: "currentcolor" }}
                        />
                      ) : (
                        <SvgComponent
                          icon="leftPanelOpen"
                          style={{ fill: "currentcolor" }}
                        />
                      )}
                    </IconButton>
                  </Tooltip>
                  <Typography
                    variant={"h5"}
                    sx={{
                      fontWeight: 600,
                      fontFamily: "Montserrat",
                      fontSize: "20px",
                      textTransform: "capitalize",
                    }}
                  >
                    {activeIndex.name || "No Rate Limit Plan"}
                  </Typography>
                </Box>
              </Box>
              {activeIndex.hasSubscribers && (
                <HeaderBtn
                  title="Edit"
                  handleOnclick={() => {
                    handleOpenEditModal(activeIndex.index);
                  }}
                  buttonProps={{ size: "large" }}
                  disabled={!!gmsConfig?.ccsStatus}
                />
              )}
            </Paper>

            <Box
              sx={{
                flex: 1,
                padding: "6px",
                display: "flex",
                flexDirection: "column",
                gap: "6px",
              }}
            >
              <Paper
                sx={{
                  padding: "4px 12px",
                  borderRadius: "8px",
                  boxShadow: theme.customShadows.md,
                }}
              >
                <SearchInputs
                  placeholder="Search Subscribers"
                  value={searchQuery}
                  handleSearch={(e: React.ChangeEvent<HTMLInputElement>) =>
                    handleSearch(e.target.value)
                  }
                  colorBlue
                  onClear={() => handleSearch("")}
                />
              </Paper>
              <Box
                sx={{
                  flex: 1,
                  border: `5px solid ${theme.palette.background.paper}`,
                  borderRadius: "8px",
                }}
              >
                <SubscriberTable
                  Id={activeIndex.index}
                  searchQuery={searchQuery}
                  setOpenCreateModal={setEditModalOpen}
                  onEditClick={handleOpenEditModal}
                  subscribers={subscribersData?.data?.subscribers || []}
                  totalCount={subscribersData?.data?.length || 0}
                  loading={isLoadingSubscribers}
                  error={subscribersError}
                  page={page}
                  pageSize={pageSize}
                  onPageChange={handlePageChange}
                  onPageSizeChange={handlePageSizeChange}
                />
              </Box>
            </Box>
          </Box>
        </Main>
      </Box>
      {currentPlanId !== null && (
        <SubscriberSelectionModal
          open={editModalOpen}
          onClose={() => setEditModalOpen(false)}
          planPolicyId={currentPlanId}
          onSave={handleSaveSubscribers}
          loading={isSaving}
        />
      )}
    </Fragment>
  );
};

export default SubscriberRateLimit;
