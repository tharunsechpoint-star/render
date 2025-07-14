import React, {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  Typography,
  Card,
  Box,
  alpha,
  Divider,
  Paper,
  CircularProgress,
  Fade,
  useTheme,
  Button,
  Tooltip,
  IconButton,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  useMediaQuery,
  Switch,
} from "@mui/material";
import EmptyPage from "../../components/EmptyPage";
import { useLocation, useNavigate } from "react-router-dom";
import AppDrawer from "../../components/AppDrawer";
import CreateOrEditProfile from "./CreateOrEditProfile";
import {
  useQuery,
  QueryClient,
  useQueryClient,
  useMutation,
  keepPreviousData,
} from "@tanstack/react-query";
import {
  createProfile,
  deleteProfile,
  getAllProfiles,
  getParticularProfile,
} from "./profileService";
import type {
  DpiPolicy,
  profileObj,
  profilePayload,
  subscriber,
} from "./profileInterface";
import { Drawer, Main } from "../../components/buttons/drawer/InnerDrawer";
import { drawerWidth } from "../../utils/constants";
import SvgComponent from "../../components/SvgComponent";
import HeaderBtn from "../../components/header/HeaderBtn";
import { TransitionGroup } from "react-transition-group";
import { getFormattedDate } from "../../common/helper/helper";
import ProfileTable from "./ProfileTable";
import { useToast } from "../../components/snackBar/SnackBarComponent";
import ConfirmModal from "../../components/ConfirmModal";
import SearchInputs from "../../components/SearchInputs";
import SomethingWentWrong from "../../components/SomethingWentWrong";
import SubscriberDetails from "./SubscriberDetails";
import { useCcsConfig } from "../../hooks/useCcsConfig";
import DpiPolicyDetails from "./DpiPolicyDetails";
import type { AxiosError } from "axios";

const Profile: React.FC = () => {
  const queryClient = useQueryClient();
  const location = useLocation();
  const navigate = useNavigate();
  const theme = useTheme();
  const { showToast } = useToast();
  const [openDrawer, setOpenDrawer] = useState<boolean>(false);
  const [innerDrawerOpen, setInnerDrawerOpen] = useState(true);
  const [openSubscriber, setOpenSubscriber] = useState<boolean>(false);
  const [openDpiPolicy, setOpenDpiPolicy] = useState<boolean>(false);
  const [openConfirm, setOpenConfirm] = useState<boolean>(false);
  const [activeIndex, setActiveIndex] = useState<{
    name: string;
    index: number;
    isSafeSearchEnabled: boolean;
  }>({ name: "", index: 0, isSafeSearchEnabled: false });
  const [subscriber, setSubscriber] = useState<subscriber[]>([]);
  const [dpiPolicies, setDpiPolicies] = useState<DpiPolicy[]>([]);
  const [apiFailed, setApiFailed] = useState(false);
  const [searchParticularProfiles, setSearchParticularProfile] = useState<
    string
  >("");
  const [searchProfile, setProfileSearch] = useState<string>("");
  const isLaptopScreen = useMediaQuery((theme) => theme.breakpoints.down("xl"));

  useEffect(() => {
    if (
      location.pathname === "/profiles/create" ||
      location.pathname === "/profiles/edit"
    ) {
      setOpenDrawer(true);
    }
  }, [location.pathname]);
  const handleDrawerClose = () => {
    setOpenDrawer(false);
    navigate("/profiles");
  };

  const openCreate = () => {
    navigate("/profiles/create");
  };

  const handleSuccessProfile = (success: boolean) => {
    if (success) {
      handleDrawerClose();
      queryClient.invalidateQueries({
        queryKey: ["getAllProfiles"],
      });
      queryClient.invalidateQueries({
        queryKey: ["getParticularProfile"],
      });
    }
  };
  const toggelDrawer = () => {
    setInnerDrawerOpen((prev) => !prev);
  };
  const handleCloseModal = () => {
    setOpenConfirm(false);
  };

  const {
    data: ccsConfig,
    isLoading: ccsLoading,
    isError: ccsError,
    refetch: refetchCcs,
  } = useCcsConfig();

  const { data, isLoading, isError: isProfilesError, refetch } = useQuery<
    {
      data: profileObj[];
      message: string;
    },
    Error,
    profileObj[]
  >({
    queryKey: ["getAllProfiles", activeIndex.index],
    queryFn: getAllProfiles,
    retry: false,
    select: (response) => response.data,
    placeholderData: keepPreviousData,
  });

  const filteredProfiles = useMemo(() => {
    const searchTerm = searchProfile.toLowerCase();
    if (data && data.length > 0) {
      return data?.filter((item: profileObj) =>
        item.name.toLowerCase().includes(searchTerm)
      );
    }
    return [];
  }, [data, searchProfile]);

  const profiles: profileObj[] = data || [];
  useEffect(() => {
    if (data && data.length > 0) {
      const profile =
        activeIndex.name !== ""
          ? data.find((item) => item.name === activeIndex.name)
          : data[activeIndex.index];
      const profileIndex =
        activeIndex.name !== ""
          ? data.findIndex((item) => item.name === activeIndex.name)
          : activeIndex.index;
      setActiveIndex((prev) => {
        return {
          index:profileIndex,
          name: profile?.name as string,
          isSafeSearchEnabled: !!profile?.isSafeSearchEnabled,
        };
      });
    } else if (data?.length === 0) {
      setActiveIndex({
        name: "",
        index: 0,
        isSafeSearchEnabled: false,
      });
    }
  }, [profiles, data]);
  const {
    data: particularProfile,
    isLoading: pFileLoading,
    isError,
    error,
    refetch: refetchParticular,
  } = useQuery<{ data: profileObj; message: string }, any, profileObj>({
    queryKey: ["getParticularProfile", activeIndex.name],
    queryFn: () => getParticularProfile(activeIndex.name),
    select: (response) => response.data,
    enabled: !!activeIndex.name,
    refetchInterval: 10000,
    placeholderData: keepPreviousData,
    retry: false,
  });

  const filteredParticularFile: profileObj | undefined = useMemo(() => {
    if (!particularProfile) return undefined;

    const searchTerm = searchParticularProfiles.toLowerCase();

    // Filter files based on both file name and file category name
    const filteredFiles: profileObj["files"] = Object.fromEntries(
      Object.entries(particularProfile.files).map(([key, files]) => {
        // Check if the file category name matches the search term
        const isCategoryMatched = key.toLowerCase().includes(searchTerm);

        // Filter files within the category if category name does not match
        const filteredItems = files?.filter((item) =>
          item.name.toLowerCase().includes(searchTerm)
        );

        return [
          key,
          isCategoryMatched ? files : filteredItems, // Return original files if category matches
        ];
      })
    );

    return {
      ...particularProfile,
      files: filteredFiles,
    };
  }, [particularProfile, searchParticularProfiles]);

  const { mutate, isPending } = useMutation({
    mutationKey: ["deleteProfile"],
    mutationFn: (name: string) => deleteProfile(name),
    onSuccess: (response: any) => {
      setActiveIndex((prev) => {
        return {
          index: prev.index > 0 ? prev.index - 1 : 0,
          name: "",
          isSafeSearchEnabled: false,
        };
      });
      showToast(response.message, "success");
      handleCloseModal();
      queryClient.invalidateQueries({
        queryKey: ["getAllProfiles"],
      });
    },
    onError: (err: any) => {
      console.log(err)
      showToast(
        err.response.data.message.error || "something went wrong",
        "error"
      );
    },
  });

  const handleDeleteProfile = () => {
    setOpenConfirm(true);
  };
  const handleConfirmDelete = () => {
    mutate(activeIndex.name);
  };

  const handleEditProfile = () => {
    navigate("/profiles/edit");
  };
  const handleOpenSubscriberDetails = (item: profileObj) => {
    setSubscriber(item.subscribers);
    setOpenSubscriber(true);
  };
  const handleOpenDpiPolicyDetails = (item: profileObj) => {
    setDpiPolicies(item.dpiPolicies);
    setOpenDpiPolicy(true);
  };
  const handleCloseDpiPolicy = () => {
    setDpiPolicies([]);
    setOpenDpiPolicy(false);
  };
  const handleCloseSubscriber = () => {
    setSubscriber([]);
    setOpenSubscriber(false);
  };
  useEffect(() => {
    if (apiFailed && !isProfilesError && !isError && !ccsError) {
      setApiFailed(false);
    }
  }, [apiFailed, isProfilesError, isError, error, ccsError]);
  const handleRetry = useCallback(async () => {
    setApiFailed(true); // ✅ Reset state before retrying
    await refetch();
    await refetchParticular();
    await refetchCcs();
  }, [isProfilesError, isError, ccsError]);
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

  const handleSetTab = (item: profileObj, index: number) => {
    if (activeIndex.index === index) {
      return;
    }
    setActiveIndex({
      name: item.name,
      index,
      isSafeSearchEnabled: item.isSafeSearchEnabled,
    });
  };

  const { mutate: updateProfile, isPending: updatingProfile } = useMutation({
    mutationKey: ["updateProfile"],
    mutationFn: ({
      payload,
      isEdit,
    }: {
      payload: profilePayload;
      isEdit?: boolean;
    }) => createProfile(payload, isEdit),
    onSuccess: (response: any) => {
      showToast(response.message, "success");
      handleSuccessProfile(true);
    },
    onError: (err: any) => {
      showToast(err.response.data.message, "error");
    },
  });

  const toggleDnsSafeSearch = (checked: boolean, item: profileObj) => {
    const allCategoryFileNames: string[] = Object.values(item.files).flatMap(
      (fileArray) => fileArray?.map((file) => file.name) ?? []
    );
    const payload: profilePayload = {
      name: item.name,
      isSafeSearchEnabled: checked,
      fileNames: allCategoryFileNames,
    };
    updateProfile({ payload, isEdit: true });
  };

  return apiFailed || isProfilesError || isError || ccsError ? (
    <SomethingWentWrong
      onRetry={handleRetry}
      isLoading={isLoading || pFileLoading}
    />
  ) : profiles.length === 0 && !isLoading ? (
    <Fragment>
      <EmptyPage
        backgroundIcon={false}
        title="No Profiles are created !!"
        subTitle={
          "Start creating Profile by select categories, and choose an app group to control how different types of traffic are managed for users"
        }
        btnText="create"
        onClickHandle={openCreate}
        disabled={!!ccsConfig?.ccsStatus}
      />
      <AppDrawer
        drawerOpen={openDrawer}
        title="Create Profile"
        handleDrawerClose={handleDrawerClose}
        fullWidth
        content={<CreateOrEditProfile onSuccess={handleSuccessProfile} />}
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
                  Profiles
                </Typography>
              </Box>
              <HeaderBtn
                title="Create Profile"
                icon="add"
                handleOnclick={openCreate}
                disabled={!!ccsConfig?.ccsStatus}
              />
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
                    handleSearch={(e: any) => setProfileSearch(e.target.value)}
                    placeholder="Search Profiles"
                    colorBlue
                    onClear={() => setProfileSearch("")}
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
                  {profiles.length === 0 && !isLoading && (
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
                  {/* {isLoading ? (
                    <CircularProgress />
                  ) : (
                  )} */}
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
                          onClick={() => handleSetTab(item, index)}
                        >
                          {activeIndex.name === item.name &&
                            item?.name !== "SHUNTING" && (
                              <Button
                                variant="contained"
                                sx={{
                                  position: "absolute",
                                  right: 0,
                                  top: 0,
                                  borderRadius: "0px 8px 0px 8px",
                                  padding: "3px 4px 5px 6px",
                                  minWidth: "fit-content",
                                  backgroundColor: "transparent",
                                  boxShadow: "none",
                                  color: theme.palette.error.main,
                                  ":hover": {
                                    backgroundColor: theme.palette.error.main,
                                    color: theme.palette.error.contrastText,
                                    "& .deleteIcon": {
                                      fill: "#fff",
                                      width: "40px",
                                    },
                                  },
                                }}
                                onClick={handleDeleteProfile}
                                disabled={
                                  !!ccsConfig?.ccsStatus ||
                                  profiles[activeIndex.index].subscribers
                                    ?.length > 0
                                    ? true
                                    : false
                                }
                                color="error"
                              >
                                <SvgComponent
                                  className="deleteIcon"
                                  icon="delete"
                                  style={{
                                    fill: "currentcolor",
                                    width: "18px",
                                    height: "18px",
                                  }}
                                />
                              </Button>
                            )}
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
                                icon={
                                  item.name !== "SHUNTING"
                                    ? "urlFile"
                                    : "shunting"
                                }
                                style={{
                                  fill:
                                    item.name !== "SHUNTING"
                                      ? "currentcolor"
                                      : "",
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
                            {item.name !== "SHUNTING" && (
                              <Typography
                                variant="h1"
                                sx={{
                                  textTransform: "capitalize",
                                  fontSize: "15px",
                                  fontWeight: 600,
                                  color: "primary.main",
                                  minWidth: "88px",
                                  textAlign: "left",
                                  display: "flex",
                                  alignItems: "center",
                                }}
                              >
                                {Object.values(item.files).reduce(
                                  (total, fileList) => total + fileList.length,
                                  0
                                )}{" "}
                                <Typography
                                  variant="caption"
                                  sx={{
                                    fontFamily: "Montserrat",
                                    fontSize: "12px",
                                    color: "primary.main",
                                    fontWeight: 600,
                                  }}
                                >
                                  Files
                                </Typography>
                              </Typography>
                            )}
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
                              DPI Policy Attached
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
                                  item.dpiPolicies?.length > 0
                                    ? "underline"
                                    : "none",
                                color:
                                  item.dpiPolicies?.length > 0
                                    ? theme.palette.primary.light
                                    : "text.secondary",
                              }}
                              onClick={() =>
                                item.dpiPolicies?.length > 0 &&
                                handleOpenDpiPolicyDetails(item)
                              }
                            >
                              {item.dpiPolicies?.length > 0
                                ? item.dpiPolicies.length + " Policies"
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
                                  item.subscribers?.length > 0
                                    ? "underline"
                                    : "none",
                                color:
                                  item.subscribers?.length > 0
                                    ? theme.palette.primary.light
                                    : "text.secondary",
                              }}
                              onClick={() =>
                                item.subscribers?.length > 0 &&
                                handleOpenSubscriberDetails(item)
                              }
                            >
                              {item.subscribers?.length > 0
                                ? item.subscribers.length + " Subscribers"
                                : "---"}
                            </Typography>
                          </Box>
                          <Divider
                            sx={{ marginTop: "6px", marginBottom: "8px" }}
                          />
                          {item.name !== "SHUNTING" && (
                            <Fragment>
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
                                  DNS Safe Search
                                </Typography>

                                <Switch
                                  checked={item.isSafeSearchEnabled}
                                  onChange={(e) =>
                                    toggleDnsSafeSearch(e.target.checked, item)
                                  }
                                />
                              </Box>
                              <Divider
                                sx={{ marginTop: "6px", marginBottom: "8px" }}
                              />
                            </Fragment>
                          )}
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
                              {getFormattedDate(item.updated_at)}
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
                    {activeIndex.name || "No Profile"}
                  </Typography>
                </Box>
              </Box>
              {activeIndex.name !== "SHUNTING" && (
                <HeaderBtn
                  title="Edit"
                  handleOnclick={handleEditProfile}
                  buttonProps={{ size: "large" }}
                  disabled={!!ccsConfig?.ccsStatus}
                />
              )}
            </Paper>
            {activeIndex.name === "SHUNTING" ? (
              <Box
                sx={{
                  flex: 1,
                  border: `5px solid ${theme.palette.background.paper}`,
                  borderBottom: `75px solid ${theme.palette.background.paper}`,
                  borderBottomRightRadius: "8px",
                  padding: "0px 16px 54px 16px",
                }}
              >
                <Paper
                  sx={{
                    p: 6,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    width: "100%",
                    margin: "auto",
                    mt: 2,
                    borderRadius: "8px",
                    backgroundColor: "background.paper",
                  }}
                >
                  <Box>
                    <SvgComponent
                      icon="shunting"
                      style={{
                        transform: `scale(${isLaptopScreen ? 1.5 : 1.8})`,
                      }}
                    />
                  </Box>
                  <Typography
                    variant="body1"
                    sx={{
                      width: "100%",
                      mt: 2,
                      mb: 3,
                      color: "text.secondary",
                      fontFamily: "Inter",
                      fontWeight: 400,
                      fontSize: isLaptopScreen ? "16px" : "18px",
                      lineHeight: "24px",
                      letterSpacing: "0%",
                      textAlign: "center",
                    }}
                  >
                    Subscribers assigned to this SHUNTING profile are completely
                    bypassed from all policy <br />
                    enforcement, granting them unrestricted access without any
                    filtering or limitations.
                  </Typography>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Typography
                      variant="body1"
                      sx={{
                        color: "text.secondary",
                        fontFamily: "Inter",
                        fontSize: isLaptopScreen ? "16px" : "18px",
                        textAlign: "center",
                        fontStyle: "italic",
                      }}
                    >
                      Note: You can create other profiles by clicking on the{" "}
                      <Typography
                        component="span"
                        sx={{
                          color: "primary.main",
                          fontWeight: 600,
                          cursor: "pointer",
                          fontFamily: "Inter",
                          fontSize: "14px",
                        }}
                        onClick={openCreate}
                      >
                        Create Profile
                      </Typography>{" "}
                      button at the top.
                    </Typography>
                  </Box>
                </Paper>
              </Box>
            ) : (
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
                    placeholder="Search Files"
                    value={searchParticularProfiles}
                    handleSearch={(e: any) =>
                      setSearchParticularProfile(e.target.value)
                    }
                    colorBlue
                    onClear={() => setSearchParticularProfile("")}
                  />
                </Paper>
                <Box
                  sx={{
                    flex: 1,
                    border: `5px solid ${theme.palette.background.paper}`,
                    borderRadius: "8px",
                  }}
                >
                  <ProfileTable data={filteredParticularFile} isLoading={pFileLoading}/>
                </Box>
              </Box>
            )}
          </Box>
        </Main>
      </Box>
      <AppDrawer
        drawerOpen={openDrawer}
        title={
          location.pathname === "/profiles/create"
            ? "Create Profile"
            : location.pathname === "/profiles/edit"
            ? `Edit Profile ${activeIndex.name}`
            : "Create Profile"
        }
        handleDrawerClose={handleDrawerClose}
        fullWidth
        content={
          <CreateOrEditProfile
            onSuccess={handleSuccessProfile}
            profileName={
              location.pathname === "/profiles/edit"
                ? activeIndex.name
                : undefined
            }
            safeSearchEnabled={
              location.pathname === "/profiles/edit"
                ? activeIndex.isSafeSearchEnabled
                : undefined
            }
          />
        }
      />
      <AppDrawer
        drawerOpen={openSubscriber}
        handleDrawerClose={handleCloseSubscriber}
        title={activeIndex.name}
        content={<SubscriberDetails subscriber={subscriber} />}
      />
      <AppDrawer
        drawerOpen={openDpiPolicy}
        handleDrawerClose={handleCloseDpiPolicy}
        title={activeIndex.name}
        smallerWidth
        // content={<DpiPolicyDetails dpiPolicies={dpiPolicies} />}
        content={<DpiPolicyDetails DpiPolicies={dpiPolicies} />}
      />
      <ConfirmModal
        open={openConfirm}
        btnTitle="Delete"
        color={"error"}
        handleModalClose={handleCloseModal}
        handleOperation={handleConfirmDelete}
        headerTitle="Delete"
        headerSubText={`Are you sure you want to permanently delete `}
        deleteItemName={activeIndex.name || ""}
        apiLoading={isPending}
      />
    </Fragment>
  );
};

export default Profile;
