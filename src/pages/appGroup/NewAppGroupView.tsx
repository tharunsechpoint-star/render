import {
  Box,
  CircularProgress,
  Divider,
  IconButton,
  List,
  Paper,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import React, {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  deletAppGroup,
  getApgroupDetails,
  getAppGroupSummery,
} from "./newAppGroupService";
import SomethingWentWrong from "../../components/SomethingWentWrong";
import type { AppGrpSummary } from "./appGroupInterface";
import AppGroupEmpty from "./AppGroupEmpty";
import AppDrawer from "../../components/AppDrawer";
import { useNavigate } from "react-router-dom";
import NewAppGroupCreateEdit from "./NewAppGroupCreateEdit";
import { Drawer, Main } from "../../components/buttons/drawer/InnerDrawer";
import { drawerWidth } from "../../utils/constants";
import HeaderBtn from "../../components/header/HeaderBtn";
import AppGroupViewCard from "../../components/appGroup/AppGroupViewCard";
import SvgComponent from "../../components/SvgComponent";
import AccordianTab from "../../components/AccordiaonTab";
import PanelItem from "../../components/PanelItem";
import SearchInputs from "../../components/SearchInputs";
import Grid from "@mui/material/Grid2";
import ViewAppList from "../../components/appGroup/ViewAppList";
import AccordionCheckBox from "../../components/appGroup/AccordionCheckBox";
import ConfirmModal from "../../components/ConfirmModal";
import { useToast } from "../../components/snackBar/SnackBarComponent";
import { useCcsConfig } from "../../hooks/useCcsConfig";

type Props = {};

const NewAppGroupView = (props: Props) => {
  const theme = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [apiFailed, setApiFailed] = useState(false);
  const [deleteAclDialogOpen, setDeleteAclDialogOpen] = useState(false);
  const [open, setOpen] = React.useState(true);
  const [value, setValue] = useState(0);
  const [searchApps, setSearchApps] = useState<string>("");
  const [searchProtos, setSearchProtos] = useState<string>("");
  const [expandedSocial, setExpandedSocial] = useState<string | false>(false);
  const [activeTab, setActiveTab] = useState<{
    name: string;
    index: number;
    appId: number;
    isIoMappings: number;
  }>({ name: "", index: 0, appId: 0, isIoMappings: 0 });
  const {
    data: ccsConfig,
    isLoading: ccsLoading,
    isError: ccsError,
    error,
    refetch: refetchCcs,
  } = useCcsConfig();

  const { data, isLoading, isFetching, isError, refetch } = useQuery({
    queryKey: ["getAllAppGroupName"],
    queryFn: getAppGroupSummery,
    placeholderData: keepPreviousData,
  });
  const appGroupList: AppGrpSummary[] | undefined = data?.data;
  const totalCountApps: number = data?.count || 0;

  const handleRetryAppSummary = useCallback(async () => {
    setApiFailed(true); // ✅ Reset state before retrying
    await refetch();
    await refetchDetails();
    await refetchCcs();
    if (!isError) {
      setApiFailed(false); // ✅ Reset state before retrying
    }
  }, [isError]);

  useEffect(() => {
    if (appGroupList && appGroupList.length > 0) {
      setActiveTab((prev) => {
        return {
          ...prev,
          name: appGroupList[prev.index].appGrpName,
          appId: appGroupList[prev.index].appGrpId,
          isIoMappings: Number(appGroupList[prev.index].ioMappings),
        };
      });
    }
  }, [appGroupList]);

  const {
    data: GrpDetails,
    isLoading: detailsLoading,
    isError: detailsError,
    refetch: refetchDetails,
  } = useQuery({
    queryKey: ["getAppGrpDetails", activeTab],
    queryFn: () => getApgroupDetails(activeTab.name),
    select: (response) => {
      return response.resultObj;
    },
    enabled: !!activeTab.name,
    placeholderData: keepPreviousData,
  });

  useEffect(() => {
    if (apiFailed && !ccsError && !isError && !detailsError) {
      setApiFailed(false);
    }
  }, [apiFailed, ccsError, isError, detailsError]);

  const appCatList = GrpDetails?.appCatList || [];
  const appList = GrpDetails?.appList || [];
  const protoCatList = GrpDetails?.protoCatList || [];
  const protoList = GrpDetails?.protoList || [];

  const filteredAppCatList = useMemo(() => {
    return appCatList.filter((elem) =>
      elem.toLowerCase().includes(searchApps.toLowerCase())
    );
  }, [searchApps, appCatList]);

  const filteredAppList = useMemo(() => {
    return (
      appList
        .map((app) => {
          const filteredEntries = Object.entries(app).filter(([key]) =>
            key.toLowerCase().includes(searchApps.toLowerCase())
          );

          // Convert the filtered entries back to an object
          return Object.fromEntries(filteredEntries);
        })
        // Remove empty objects
        .filter((app) => Object.keys(app).length > 0)
    );
  }, [searchApps, appList]);

  const filteredProtoCatList = useMemo(() => {
    return protoCatList.filter((elem) =>
      elem.toLowerCase().includes(searchProtos.toLowerCase())
    );
  }, [searchProtos, protoCatList]);

  const filteredProtoList = useMemo(() => {
    return (
      protoList
        .map((app) => {
          const filteredEntries = Object.entries(app).filter(([key]) =>
            key.toLowerCase().includes(searchProtos.toLowerCase())
          );

          // Convert the filtered entries back to an object
          return Object.fromEntries(filteredEntries);
        })
        // Remove empty objects
        .filter((app) => Object.keys(app).length > 0)
    );
  }, [searchProtos, protoList]);

  const handleCardClick = (
    index: number,
    id: number,
    name: string,
    isIoMappings: number
  ) => {
    setActiveTab({
      name,
      index,
      appId: id,
      isIoMappings,
    });
  };
  const deleteAppGroup = async (appId: number) => {
    setDeleteAclDialogOpen(true);
    setActiveTab((prev) => {
      return {
        ...prev,
        appId,
      };
    });
  };
  const handleEditAppGroup = (item?: AppGrpSummary, index?: number) => {
    console.log(index, item);

    if (item && index !== undefined && index >= 0) {
      setActiveTab((prev) => ({
        ...prev,
        index,
        appId: item.appGrpId,
        name: item.appGrpName,
      }));

      const editAppGroupData = {
        name: item.appGrpName,
        id: item.appGrpId,
      };

      navigate(`/app-group/edit`, {
        state: { edit: true, editAppGroupData },
      });
    } else {
      const editAppGroupData = {
        name: activeTab.name,
        id: activeTab.appId,
      };
      navigate(`/app-group/edit`, {
        state: { edit: true, editAppGroupData },
      });
    }
  };

  const handelSearch = (e: any) => {
    setSearchApps(e.target.value);
  };

  const acooordian2handleChange = (panel: string) => (
    event: React.SyntheticEvent,
    isExpanded: boolean
  ) => {
    setExpandedSocial(isExpanded ? panel : false);
  };

  const tabsArr = [
    {
      label: "Applications",
      value: 0,
      selectCount: appCatList.length + appList.length,
    },
    {
      label: "Protocols",
      value: 1,
      selectCount: protoCatList.length + protoList.length,
    },
    // {
    //   label: "Application Attributes",
    //   value: 2,
    //   selectCount: appAttrList.length,
    // },
    // {
    //   label: "Protocol Attributes",
    //   value: 3,
    //   selectCount: protoAttrList.length,
    // },
  ];
  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };
  const toggelDrawer = () => {
    setOpen((prev) => !prev);
  };

  const { mutate, isPending } = useMutation({
    mutationKey: ["deleteAppGroup"],
    mutationFn: (id: number) => deletAppGroup(id),
    onSuccess: async (response: any) => {
      showToast("App group deleted successfully", "success");
      setActiveTab((prev) => {
        return {
          ...prev,
          index: prev.index >= 1 ? prev.index - 1 : 0,
        };
      });
      setDeleteAclDialogOpen(false);
      await refetch();
      await refetchDetails();
    },
    onError: (err: any) => {
      showToast(err?.response.data.message || "Something went wrong", "error");
    },
  });

  const belowLarge = useMediaQuery(theme.breakpoints.down("lg"));
  useEffect(() => {
    if (belowLarge && open) {
      // If below 'lg' and the drawer is open, toggle (close) it
      setOpen((prev) => !prev);
    } else if (!belowLarge && !open) {
      // If above 'lg' and the drawer is closed, toggle (open) it
      setOpen((prev) => !prev);
    }
  }, [belowLarge]);

  return apiFailed || isError || detailsError || ccsError ? (
    <SomethingWentWrong isLoading={isLoading} onRetry={handleRetryAppSummary} />
  ) : isFetching ? (
    <Box
      sx={{
        width: "100%",
        height: "100%",
        display: "grid",
        placeItems: "center",
      }}
    >
      <CircularProgress />
    </Box>
  ) : appGroupList && appGroupList.length === 0 ? (
    <AppGroupEmpty disableCreate={!!ccsConfig?.ccsStatus} />
  ) : (
    <Fragment>
      <Box
        sx={{
          display: "flex",
          height: "100%",
          width: "100%",
        }}
      >
        <Drawer
          sx={{
            zIndex: open ? 1 : 0,
            width: drawerWidth,
            flexShrink: 0,
            "& .MuiDrawer-paper": {
              width: drawerWidth,
              boxSizing: "border-box",
            },
          }}
          variant="persistent"
          anchor="left"
          open={open}
        >
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              height: "100%",
              backgroundColor: "background.bgColor",
            }}
          >
            <Box
              sx={{
                padding: "12px",
                display: "flex",
                flexDirection: "column",
                gap: "8px",
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "row",
                  justifyContent: "start",
                  alignItems: "center",
                }}
              >
                <Typography variant={"h6"} sx={{ fontWeight: 600 }}>
                  Application Groups
                </Typography>
                {/* <SmallIconBtn icon={"search"} title="search" /> */}
              </Box>
              <HeaderBtn
                icon="add_circle"
                title="Create App Group"
                handleOnclick={() => {
                  navigate("/app-group/create");
                }}
                disabled={!!ccsConfig?.ccsStatus}
              />
              {/* <HeaderBtn title="Create App Group" icon={ControlPointIcon} /> */}
            </Box>
            <Divider />
            <Box
              sx={{
                flex: 1,
                padding: "8px 8px 24px 8px",
                overflowY: "auto",
              }}
            >
              {isLoading ? (
                <Box
                  sx={{
                    width: "100%",
                    height: "100%",
                    display: "grid",
                    placeItems: "center",
                  }}
                >
                  <CircularProgress />
                </Box>
              ) : (
                <Box
                  sx={{
                    display: "flex",
                    gap: "4px",
                    flexDirection: "column",
                    overflowY: "auto",
                  }}
                >
                  {appGroupList &&
                    appGroupList.map((item, index) => {
                      return (
                        <AppGroupViewCard
                          key={index}
                          title={item.appGrpName}
                          isAttached={
                            Number(item.ioMappings) > 0 ||
                            Number(item.appGroupBlocks) > 0
                          }
                          disabled={!!ccsConfig?.ccsStatus}
                          text="App Group"
                          // appgroup={true}
                          totalitem={154}
                          isActive={activeTab.appId === item.appGrpId}
                          onClick={() =>
                            handleCardClick(
                              index,
                              item.appGrpId,
                              item.appGrpName,
                              Number(item.ioMappings)
                            )
                          }
                          onDeleteClickHandleParent={(e: any) => {
                            deleteAppGroup(item.appGrpId);
                          }}
                          handleEdit={() => handleEditAppGroup(item, index)}
                        />
                      );
                    })}
                </Box>
              )}
            </Box>
          </Box>
        </Drawer>
        <Main open={open}>
          <Box
            sx={{
              flex: 1,
              height: "100%",
            }}
          >
            <Paper
              elevation={0}
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "0px 24px",
                borderRadius: 0,
                height: "72px",
              }}
            >
              <Box>
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                  <IconButton aria-label="open drawer" onClick={toggelDrawer}>
                    <SvgComponent
                      icon="leftPanelClose"
                      style={{ fill: "currentcolor" }}
                    />
                  </IconButton>
                  <Typography variant={"h5"} sx={{ fontWeight: 600 }}>
                    {activeTab.name}
                  </Typography>
                </Box>
              </Box>
              <Box sx={{ display: "flex", gap: 1 }}>
                <HeaderBtn
                  title="Edit"
                  handleOnclick={() => handleEditAppGroup()}
                  icon="edit"
                  disabled={
                    !!ccsConfig?.ccsStatus || activeTab.isIoMappings > 0
                  }
                />
                {/* <SmallIconBtn icon={"more_vert"} title="view more" /> */}
              </Box>
            </Paper>

            <Box
              sx={{
                backgroundColor: "background.contentBgColor",
                height: "calc(100% - 72px)",
                padding: "24px",
                display: "flex",
                flexDirection: "column",
                ".mui-10phqtp": { marginTop: 0, padding: "0px" },
              }}
            >
              <AccordianTab
                value={value}
                handleTabChange={handleTabChange}
                tabs={tabsArr}
                color="primary.main"
              />
              <Box sx={{ height: "calc(100% - 128px)", flex: 1 }}>
                <PanelItem value={value} index={0}>
                  <Box sx={{ height: "100%" }}>
                    {/* APPLICATION TAB SECTION */}

                    <Box
                      sx={{
                        display: "flex",
                        backgroundColor: "background.paper",
                        borderRadius: "0px 0px 0px 6px",
                        marginBottom: "8px",
                      }}
                    >
                      <Box
                        sx={{
                          width: "100%",
                          border: "none",
                          padding: "6px 12px",
                        }}
                      >
                        <SearchInputs
                          value={searchApps}
                          handleSearch={handelSearch}
                          placeholder="Search Category or Application Name"
                          colorBlue
                        />
                      </Box>
                    </Box>

                    <Box sx={{ flexGrow: 1, height: "100%", overflow: "auto" }}>
                      <Grid container columnSpacing={1}>
                        <Grid size={{ xs: 4 }}>
                          <Box
                            sx={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              backgroundColor: "background.paper",
                              padding: "0px 16px",
                              marginBottom: "4px",
                              borderRadius: "4px",
                              "&:hover": {
                                background: `linear-gradient(0deg, rgba(46, 144, 250, 0.12), rgba(46, 144, 250, 0.12)),
                                              linear-gradient(0deg, rgba(255, 255, 255, 0.2), rgba(255, 255, 255, 0.2))`,
                              },
                            }}
                          >
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                height: "40px",
                                boxShadow: 0.5,
                              }}
                            >
                              <Typography
                                sx={{
                                  color: "text.secondary",
                                  fontSize: "14px",
                                  fontWeight: "700",
                                }}
                              >
                                Application Category
                              </Typography>
                            </Box>
                          </Box>
                          <List
                            dense
                            sx={{
                              width: "100%",
                              padding: "0px",
                            }}
                          >
                            {filteredAppCatList.map((elem, index) => (
                              <ViewAppList
                                key={index}
                                // icon1={
                                //   <ArrowForwardIosRoundedIcon
                                //     sx={{ fontSize: "1rem" }}
                                //   />
                                // }
                                // icon2={<SettingsIcon />}
                                elem={elem}
                              />
                            ))}

                            {appCatList.length === 0 && (
                              <Typography>No Data available</Typography>
                            )}
                          </List>
                        </Grid>
                        <Grid size={{ xs: 8 }}>
                          <Box
                            sx={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              backgroundColor: "background.paper",
                              padding: "0px 16px",
                              marginBottom: "4px",
                              borderRadius: "4px",
                              "&:hover": {
                                background: `linear-gradient(0deg, rgba(46, 144, 250, 0.12), rgba(46, 144, 250, 0.12)),
                                              linear-gradient(0deg, rgba(255, 255, 255, 0.2), rgba(255, 255, 255, 0.2))`,
                              },
                            }}
                          >
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                height: "40px",
                                boxShadow: 0.5,
                              }}
                            >
                              <Typography
                                sx={{
                                  color: "text.secondary",
                                  fontSize: "14px",
                                  fontWeight: "700",
                                }}
                              >
                                All Application
                              </Typography>
                            </Box>
                          </Box>

                          <List
                            dense
                            sx={{
                              width: "100%",
                              padding: "0px",
                            }}
                          >
                            <AccordionCheckBox
                              elem={filteredAppList}
                              expandedSocial={expandedSocial}
                              acooordian2handleChange={acooordian2handleChange}
                              icon={
                                <SvgComponent
                                  icon="keyboard_arrow_down"
                                  style={{ fill: "currentcolor" }}
                                />
                              }
                              isCheckeBox={false}
                            />
                            {appList.length === 0 && (
                              <Typography>No Data available</Typography>
                            )}
                          </List>
                        </Grid>
                      </Grid>
                    </Box>
                  </Box>
                </PanelItem>
                <PanelItem value={value} index={1}>
                  {/* PROTOCOL SECTION */}
                  <Box
                    sx={{
                      display: "flex",
                      backgroundColor: "background.paper",
                      marginBottom: "10px",
                      borderRadius: "0px 0px 0px 6px",
                    }}
                  >
                    <Box
                      sx={{
                        width: "100%",
                        border: "none",
                        padding: "6px 12px",
                      }}
                    >
                      <SearchInputs
                        value={searchProtos}
                        handleSearch={(e: any) =>
                          setSearchProtos(e.target.value)
                        }
                        placeholder="Search Category or Protocols"
                        colorBlue
                      />
                    </Box>
                  </Box>
                  <Box sx={{ flexGrow: 1, height: "100%", overflow: "auto" }}>
                    <Grid container spacing={1}>
                      <Grid size={{ xs: 4 }}>
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            backgroundColor: "background.paper",
                            padding: "0px 16px",
                            marginBottom: "4px",
                            borderRadius: "4px",
                            "&:hover": {
                              background: `linear-gradient(0deg, rgba(46, 144, 250, 0.12), rgba(46, 144, 250, 0.12)),
                                              linear-gradient(0deg, rgba(255, 255, 255, 0.2), rgba(255, 255, 255, 0.2))`,
                            },
                          }}
                        >
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              height: "40px",
                              boxShadow: 0.5,
                            }}
                          >
                            <Typography
                              sx={{
                                color: "text.secondary",
                                fontSize: "14px",
                                fontWeight: "700",
                              }}
                            >
                              Protocol Category
                            </Typography>
                          </Box>
                        </Box>
                        <List
                          dense
                          sx={{
                            width: "100%",
                            padding: "0px",
                          }}
                        >
                          {filteredProtoCatList.map((elem, index) => {
                            return (
                              <ViewAppList
                                key={index}
                                icon1={
                                  <SvgComponent
                                    icon="arrowForwardIos"
                                    style={{ fill: "currentcolor" }}
                                  />
                                }
                                // icon2={<SettingsIcon />}
                                elem={elem}
                              />
                            );
                          })}
                          {protoCatList.length === 0 && (
                            <Typography>No data available</Typography>
                          )}
                        </List>
                      </Grid>
                      <Grid size={{ xs: 8 }}>
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            backgroundColor: "background.paper",
                            padding: "0px 16px",
                            marginBottom: "4px",
                            borderRadius: "4px",
                            "&:hover": {
                              background: `linear-gradient(0deg, rgba(46, 144, 250, 0.12), rgba(46, 144, 250, 0.12)),
                                              linear-gradient(0deg, rgba(255, 255, 255, 0.2), rgba(255, 255, 255, 0.2))`,
                            },
                          }}
                        >
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              height: "40px",
                              boxShadow: 0.5,
                            }}
                          >
                            <Typography
                              sx={{
                                color: "text.secondary",
                                fontSize: "14px",
                                fontWeight: "700",
                              }}
                            >
                              Protocols
                            </Typography>
                          </Box>
                        </Box>

                        <List
                          dense
                          sx={{
                            width: "100%",
                            padding: "0px",
                          }}
                        >
                          <AccordionCheckBox
                            elem={filteredProtoList}
                            expandedSocial={expandedSocial}
                            acooordian2handleChange={acooordian2handleChange}
                            icon={
                              <SvgComponent
                                icon="keyboard_arrow_down"
                                style={{ fill: "currentcolor" }}
                              />
                            }
                            isCheckeBox={false}
                          />
                          {protoList.length === 0 && (
                            <Typography>No data available</Typography>
                          )}
                        </List>
                      </Grid>
                    </Grid>
                  </Box>
                </PanelItem>
              </Box>
            </Box>
          </Box>
        </Main>
      </Box>
      <ConfirmModal
        open={deleteAclDialogOpen}
        handleModalClose={() => {
          setDeleteAclDialogOpen(false);
        }}
        headerTitle="Confirm Delete"
        handleOperation={() => {
          mutate(activeTab.appId);
        }}
        color={"error"}
        btnTitle="Delete"
        deleteItemName={activeTab.name}
        headerSubText="Are You sure you want to delete this app group?"
        apiLoading={isPending}
      />
    </Fragment>
  );
};

export default NewAppGroupView;
