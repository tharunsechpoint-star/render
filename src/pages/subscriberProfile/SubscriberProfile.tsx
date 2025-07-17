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
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import {
  useQuery,
  useQueryClient,
  keepPreviousData,
} from "@tanstack/react-query";
import type {
  SubscriberListResponse,
  UpdateSubscriberProfilePayload,
} from "./subscriberProfileInterface";

import type { Response } from "../subscriberRateLimit/subscriberRateLimitInterface";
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

import SubscriberTable from "../../components/SubscriberTable";
import SubscriberSelectionModal from "../../components/SubscriberSelectionModal";
import {
  getAllSubscriberProfiles,
  getProfileSubscribers,
  updateProfileSubscribers,
} from "./subscriberProfileService";
import type {
  ProfileListResponse,
  SubscriberProfileResponse,
  SubscriberProfile,
} from "./subscriberProfileInterface";
import type { AxiosError } from "axios";

const SubscriberProfile: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const theme = useTheme();
  const { showToast } = useToast();

  // State for subscriber edit modal
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [currentProfileId, setCurrentProfileId] = useState<number | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [innerDrawerOpen, setInnerDrawerOpen] = useState(true);
  const [activeIndex, setActiveIndex] = useState<{
    name: string;
    index: number;
    hasSubscribers: boolean;
  }>({ name: "", index: 0, hasSubscribers: false });

  const [apiFailed, setApiFailed] = useState(false);

  const [searchProfile, setSearchProfile] = useState<string>("");

  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [searchQuery, setSearchQuery] = useState("");

  // Fetch subscribers for the selected plan
  const {
    data: subscribersData,
    isLoading: isLoadingSubscribers,
    error: subscribersError,
  } = useQuery<SubscriberProfileResponse<SubscriberListResponse>>({
    queryKey: [
      "getProfileSubscribers",
      activeIndex.index,
      page,
      pageSize,
      searchQuery,
    ],
    queryFn: () =>
      getProfileSubscribers(activeIndex.index, {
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
  const handleOpenEditModal = (profileId: number) => {
    setCurrentProfileId(profileId);
    setEditModalOpen(true);
  };

  const handleSaveSubscribers = useCallback(
    async (subscriberChanges: UpdateSubscriberProfilePayload) => {
      if (!currentProfileId) return;

      setIsSaving(true);
      try {
        const response = await updateProfileSubscribers(
          currentProfileId,
          subscriberChanges
        );

        // Invalidate both subscriber and profile queries to refresh the data
        await Promise.all([
          queryClient.invalidateQueries({
            queryKey: ["getProfileSubscribers"],
            refetchType: "all",
            exact: false,
          }),
          queryClient.invalidateQueries({
            queryKey: ["getAllSubscriberProfiles"],
            refetchType: "all",
            exact: false,
          }),
        ]);

        // Update the activeIndex state to reflect that this profile now has subscribers
        // This ensures the Edit button appears immediately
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
    [currentProfileId, queryClient, showToast]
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
    isError: isProfilesError,
    error,
    refetch,
  } = useQuery<
    SubscriberProfileResponse<ProfileListResponse>,
    AxiosError<Response>,
    SubscriberProfile[]
  >({
    queryKey: ["getAllSubscriberProfiles", activeIndex.index],
    queryFn: () =>
      getAllSubscriberProfiles({
        chunkSize: 10,
        initialOffset: 0,
        searchParam: "",
      }),
    retry: false,
    select: (response) => response.data.profileDetails,
    placeholderData: keepPreviousData,
  });

  useEffect(() => {
    if (isProfilesError) {
      const errorMessage = error?.response?.data?.message || "";
      showToast(errorMessage, "error", 3000);
    }
  }, [isProfilesError, error, showToast]);

  const filteredProfiles = useMemo(() => {
    const searchTerm = searchProfile.toLowerCase();
    if (data && data.length > 0) {
      return data?.filter((item: SubscriberProfile) =>
        item.name.toLowerCase().includes(searchTerm)
      );
    }
    return [];
  }, [data, searchProfile]);

  // Debug log to check the incoming data
  useEffect(() => {
    console.log("Profiles data received:", data);
    console.log("Profiles array:", data || []);
  }, [data]);

  // Use the data directly from the query, which is already transformed by the select function
  const memoizedProfiles = useMemo(() => data || [], [data]);

  // Debug log for memoized profiles
  useEffect(() => {
    console.log("Memoized profiles:", memoizedProfiles);
  }, [memoizedProfiles]);

  useEffect(() => {
    if (memoizedProfiles && memoizedProfiles.length > 0) {
      const profile =
        memoizedProfiles.find((item) =>
          activeIndex.name
            ? item.name === activeIndex.name
            : item.id === activeIndex.index
        ) || memoizedProfiles[0]; // Fallback to first profile if not found

      // Only update if something actually changed
      if (
        profile &&
        (profile.id !== activeIndex.index ||
          profile.name !== activeIndex.name ||
          Boolean(profile.subscriberAttached) !== activeIndex.hasSubscribers)
      ) {
        setActiveIndex({
          index: profile.id,
          name: profile.name,
          hasSubscribers: Boolean(profile.subscriberAttached),
        });
      }
    } else if (
      memoizedProfiles?.length === 0 &&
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
    memoizedProfiles,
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
    if (apiFailed && !isProfilesError && !gmsError) {
      setApiFailed(false);
    }
  }, [apiFailed, isProfilesError, gmsError]);

  const handleRetry = useCallback(async () => {
    setApiFailed(true); // ✅ Reset state before retrying
    await refetch();
    await refetchGms();
  }, [refetch, refetchGms]);

  const belowLarge = useMediaQuery(theme.breakpoints.down("lg"));
  useEffect(() => {
    if (belowLarge && innerDrawerOpen) {
      // If below 'lg' and the drawer is open, toggle (close) it
      setInnerDrawerOpen((prev) => !prev);
    } else if (!belowLarge && !innerDrawerOpen) {
      // If above 'lg' and the drawer is closed, toggle (open) it
      setInnerDrawerOpen((prev) => !prev);
    }
  }, [belowLarge, innerDrawerOpen]);

  const handleSetTab = (item: SubscriberProfile, index: number) => {
    if (activeIndex.index === index) {
      return;
    }
    setActiveIndex({
      name: item.name,
      index,
      hasSubscribers: item.subscriberAttached > 0,
    });
  };

  // Debug log for rendering state
  console.log(
    "Rendering state - isLoading:",
    isLoading,
    "memoizedProfiles length:",
    memoizedProfiles?.length
  );

  return apiFailed || isProfilesError ? (
    <SomethingWentWrong onRetry={handleRetry} isLoading={isLoading} />
  ) : !isLoading && (!memoizedProfiles || memoizedProfiles.length === 0) ? (
    <Fragment>
      <EmptyPage
        backgroundIcon={false}
        title="No Profiles are created !!"
        subTitle={"Start creating Profiles by attaching files."}
        // btnText="create"
        // onClickHandle={openCreate}
        onClickHandle={()=>{
          showToast("Create Profiles to Attach Subscribers", "info", 3000);
          navigate('/profiles/create')
        }}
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
                  Subscriber Profile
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
                    value={searchProfile}
                    handleSearch={(e: any) => setSearchProfile(e.target.value)}
                    placeholder="Search Profiles"
                    colorBlue
                    onClear={() => setSearchProfile("")}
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
                  {memoizedProfiles.length === 0 && !isLoading && (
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
                  {filteredProfiles &&
                    filteredProfiles.map((item, index) => (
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
      {currentProfileId !== null && (
        <SubscriberSelectionModal
          open={editModalOpen}
          onClose={() => setEditModalOpen(false)}
          profileId={currentProfileId}
          onSave={handleSaveSubscribers}
          loading={isSaving}
        />
      )}
    </Fragment>
  );
};

export default SubscriberProfile;
