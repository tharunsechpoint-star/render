import React, { Fragment, useEffect, useState } from "react";
import { useToast } from "../../components/snackBar/SnackBarComponent";
import { useNavigate } from "react-router-dom";
import AppGroupEmpty from "./AppGroupEmpty";
import {
  deletAppGroup,
  getApgroupDetails,
  getAppGroupSummery,
} from "./appGroupService";
import {
  Box,
  Button,
  Divider,
  IconButton,
  List,
  Paper,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { Drawer, Main } from "../../components/buttons/drawer/InnerDrawer";
import { drawerWidth } from "../../utils/constants";
import AddCircleRoundedIcon from "@mui/icons-material/AddCircleRounded";
import EditIcon from "@mui/icons-material/Edit";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ArrowForwardIosRoundedIcon from "@mui/icons-material/ArrowForwardIosRounded";
import AppGroupViewCard from "../../components/appGroup/AppGroupViewCard";
import SvgComponent from "../../components/SvgComponent";
import SmallIconBtn from "../../components/SmallIconBtn";
import AccordianTab from "../../components/AccordiaonTab";
import PanelItem from "../../components/PanelItem";
import SearchInputs from "../../components/SearchInputs";
import Grid from "@mui/material/Grid2";
import ViewAppList from "../../components/appGroup/ViewAppList";
import AccordionCheckBox from "../../components/appGroup/AccordionCheckBox";
import SomethingWentWrong from "../../components/SomethingWentWrong";
import ConfirmModal from "../../components/ConfirmModal";
import { useMutation } from "@tanstack/react-query";

const AppGroupView = () => {
  const theme = useTheme();
  const Navigate = useNavigate();
  const { showToast } = useToast();
  const [value, setValue] = useState(0);
  const [emptyState, setEmptyState] = useState(false);
  const [expandedSocial, setExpandedSocial] = useState<string | false>(false);
  const [isSearchVisible, setisSearchVisible] = useState<Boolean>(true);

  const [activeCard, setActiveCard] = useState<number | null>(null);
  const [deleteAclDialogOpen, setDeleteAclDialogOpen] = useState(false);
  // view app group useState start
  const [appGroupList, setAppGroupList] = useState<any[]>([]);
  const [appCatList, setAppCatList] = useState<any[]>([]);
  const [appList, setAppList] = useState<any[]>([]);
  const [protoCatList, setProtoCatList] = useState<any[]>([]);
  const [protoList, setProtoList] = useState<any[]>([]);
  const [appAttrList, setAppAttrList] = useState<any[]>([]);
  const [protoAttrList, setProtoAttrList] = useState<any[]>([]);
  const [appGroupName, setAppGroupName] = useState<string>("");
  const [appGroupId, setAppGroupId] = useState<number | null>(null);
  const [open, setOpen] = React.useState(true);

  useEffect(() => {
    getAppGroups();
  }, []);
  const getAppGroups = async () => {
    const { data: response, msg } = await getAppGroupSummery();
    if (msg === "success") {
      if (response.count === 0) {
        setEmptyState(true);
      } else {
        setAppGroupList(response.data);
        setActiveCard(response.data[0].appGrpId);
        setAppGroupId(response.data[0].appGrpId);
        setAppGroupName(response.data[0].appGrpName);
        fetchAppGroupDetails(response.data[0].appGrpName);
      }
    } else {
      console.error("Error fetching app groups:", response);
      return <SomethingWentWrong />;
    }
  };

  const fetchAppGroupDetails = async (name: string) => {
    const { data: response, msg } = await getApgroupDetails(name);
    if (msg === "success") {
      setAppCatList(response.resultObj.appCatList);
      setAppList(response.resultObj.appList);
      setProtoCatList(response.resultObj.protoCatList);
      setProtoList(response.resultObj.protoList);
      setAppAttrList(response.resultObj.appAttrList);
      setProtoAttrList(response.resultObj.protoAttrList);
    } else {
      console.error("Error fetching App Group details:", response);
    }
  };

  const handleCreateButtonClick = (path: string) => {
    Navigate(`/app-group/${path}`);
  };

  const handleCardClick = (id: number, name: string) => {
    setActiveCard(id);
    setAppGroupId(id);
    setAppGroupName(name);
    fetchAppGroupDetails(name);
  };

  const deleteAppGroup = async (appGrpId: number | null) => {
    setDeleteAclDialogOpen(true);
    setAppGroupId(appGrpId);
  };
  const handleEditAppGroup = (path: string, id: number, name: string) => {
    const editAppGroupData = {
      name: name,
      id: id,
    };
    Navigate(`/app-group/${path}`, { state: { edit: true, editAppGroupData } });
  };

  const toggelDrawer = () => {
    setOpen((prev) => !prev);
  };

  const { mutate, isPending } = useMutation({
    mutationKey: ["deleteAppGroup"],
    mutationFn: (appGrpId: number | null) => deletAppGroup(appGrpId),
    onSuccess: (response: any) => {
      if (response.msg === "success") {
        showToast("App group deleted successfully", "success");
        getAppGroups();
        setDeleteAclDialogOpen(false);
      } else {
        showToast("Something went wrong", "error");
      }
    },
  });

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
    if (newValue == 2 || newValue == 3) {
      setisSearchVisible(false);
    } else {
      setisSearchVisible(true);
    }
  };
  const handelSerach = (event: any) => {};

  const acooordian2handleChange = (panel: string) => (
    event: React.SyntheticEvent,
    isExpanded: boolean
  ) => {
    setExpandedSocial(isExpanded ? panel : false);
  };

  if (emptyState) {
    return <AppGroupEmpty disableCreate={false} />;
  }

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

  return (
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
                padding: "16px 24px",
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Typography variant={"h6"} sx={{ fontWeight: 600 }}>
                  Application Groups
                </Typography>
                {/* <SmallIconBtn icon={"search"} title="search" /> */}
              </Box>
              <Box display="flex" justifyContent="center">
                <Button
                  variant="contained"
                  startIcon={<AddCircleRoundedIcon />}
                  sx={{
                    width: "100%",
                    mt: 2,
                    fontWeight: "600",
                  }}
                  onClick={() => {
                    handleCreateButtonClick("create");
                  }}
                >
                  Create App Group
                </Button>
                {/* <HeaderBtn title="Create App Group" icon={ControlPointIcon} /> */}
              </Box>
            </Box>
            <Divider />
            <Box
              sx={{
                flex: 1,
                padding: "8px 8px 24px 8px",
              }}
            >
              {/* <Box>
                  <TimeFilterWidget
                    selectedTimeframe={selectedTimeFrameForLine}
                    onChangeHandle={onTimeframeChangeLine}
                    timeFrameArr={APP_USE}
                    isCustomFrame={false}
                  />
                </Box> */}
              <Box
                sx={{ display: "flex", gap: "4px", flexDirection: "column" }}
              >
                {appGroupList &&
                  appGroupList.map((item, index) => {
                    return (
                      <AppGroupViewCard
                        disabled={false}
                        key={index}
                        title={item.appGrpName}
                        isAttached={
                          Number(item.ioMappings) > 0 ||
                          Number(item.appGroupBlocks) > 0
                        }
                        text="App Group"
                        // appgroup={true}
                        totalitem={154}
                        isActive={activeCard === item.appGrpId}
                        onClick={() =>
                          handleCardClick(item.appGrpId, item.appGrpName)
                        }
                        onDeleteClickHandleParent={(e: any) => {
                          console.log("delete icon");
                          e.stopPropagation();
                          deleteAppGroup(item.appGrpId);
                        }}
                        handleEdit={() => {
                          handleEditAppGroup(
                            "edit",
                            item.appGrpId,
                            item.appGrpName
                          );
                        }}
                      />
                    );
                  })}
              </Box>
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
                    {appGroupName}
                  </Typography>
                </Box>
              </Box>
              <Box sx={{ display: "flex", gap: 1 }}>
                <Button
                  variant="outlined"
                  startIcon={<EditIcon />}
                  sx={{
                    fontWeight: 600,
                    borderWidth: "2px",
                    padding: "3px 15px",
                    borderRadius: "8px",
                    ":hover": {
                      borderWidth: "2px",
                    },
                  }}
                  onClick={() => {
                    handleEditAppGroup(
                      "edit",
                      appGroupId as number,
                      appGroupName
                    );
                  }}
                >
                  Edit
                </Button>
                {/* <SmallIconBtn icon={"more_vert"} title="view more" /> */}
              </Box>
            </Paper>

            <Box
              sx={{
                backgroundColor: "background.contentBgColor",
                height: "calc(100% - 72px)",
                padding: "24px",
                ".mui-10phqtp": { marginTop: 0, padding: "0px" },
              }}
            >
              <AccordianTab
                value={value}
                handleTabChange={handleTabChange}
                tabs={tabsArr}
                color="primary.main"
              />
              <Box sx={{ height: "calc(100% - 128px)" }}>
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
                          handleSearch={handelSerach}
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
                            {appCatList.map((elem, index) => (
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
                              elem={appList}
                              expandedSocial={expandedSocial}
                              acooordian2handleChange={acooordian2handleChange}
                              icon={<ExpandMoreIcon />}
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
                        handleSearch={handelSerach}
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
                          {protoCatList.map((elem, index) => {
                            return (
                              <ViewAppList
                                key={index}
                                icon1={
                                  <ArrowForwardIosRoundedIcon
                                    sx={{ fontSize: "1rem" }}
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
                            elem={protoList}
                            expandedSocial={expandedSocial}
                            acooordian2handleChange={acooordian2handleChange}
                            icon={<ExpandMoreIcon />}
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
                <PanelItem value={value} index={2}>
                  {/* APPLICATION PROTOCOL ATTRIBUTE */}
                  <Box
                    sx={{
                      display: "flex",
                      backgroundColor: "background.paper",
                      marginBottom: "10px",
                      borderRadius: "0px 0px 0px 6px",
                      padding: "6px 12px",
                    }}
                  >
                    <SearchInputs
                      handleSearch={handelSerach}
                      placeholder="Search Application Attribute"
                      colorBlue
                    />
                  </Box>

                  <Box sx={{ flexGrow: 1, height: "100%", overflow: "auto" }}>
                    <Grid container spacing={0.5}>
                      {appAttrList.map((elem, index) => (
                        <Grid key={index} size={{ xs: 3 }}>
                          <List
                            dense
                            sx={{
                              width: "100%",
                              paddingTop: 0,
                              paddingBottom: 0,
                            }}
                          >
                            <Typography
                              sx={{
                                backgroundColor: "background.paper",
                                fontWeight: "600",
                                fontSize: "14px",
                                padding: "16px",
                                borderRadius: "8px",
                                boxShadow: 0.5,
                                ":hover": {
                                  boxShadow: 2,
                                },
                              }}
                            >
                              {elem}
                            </Typography>
                          </List>
                        </Grid>
                      ))}
                    </Grid>
                    {appAttrList.length === 0 && (
                      <Typography>No data available</Typography>
                    )}
                  </Box>
                </PanelItem>
                <PanelItem value={value} index={3}>
                  {/* PROTOCOL ATTRIBUTE SECTION*/}
                  <Box
                    sx={{
                      display: "flex",
                      backgroundColor: "background.paper",
                      marginBottom: "10px",
                      borderRadius: "0px 0px 0px 6px",
                      padding: "6px 12px",
                    }}
                  >
                    <SearchInputs
                      handleSearch={handelSerach}
                      placeholder="Search Protocol Attribute"
                      colorBlue
                    />
                  </Box>
                  <Box sx={{ flexGrow: 1, height: "100%", overflow: "auto" }}>
                    <Grid container spacing={0.5}>
                      {protoAttrList.map((elem, index) => (
                        <Grid key={index} size={{ xs: 3 }}>
                          <List
                            dense
                            sx={{
                              width: "100%",
                              paddingTop: 0,
                              paddingBottom: 0,
                            }}
                          >
                            <Typography
                              sx={{
                                backgroundColor: "background.paper",
                                fontWeight: "600",
                                fontSize: "14px",
                                padding: "16px",
                                borderRadius: "8px",
                                boxShadow: 0.5,
                                ":hover": {
                                  boxShadow: 2,
                                },
                              }}
                            >
                              {elem}
                            </Typography>
                          </List>
                        </Grid>
                      ))}
                    </Grid>
                    {protoAttrList.length === 0 && (
                      <Typography>No data available</Typography>
                    )}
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
          mutate(appGroupId);
        }}
        color={"error"}
        btnTitle="Delete"
        deleteItemName={appGroupName}
        headerSubText="Are You sure you want to delete this app group?"
        apiLoading={isPending}
      />
    </Fragment>
  );
};

export default AppGroupView;
