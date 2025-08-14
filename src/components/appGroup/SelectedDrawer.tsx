import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  alpha,
  Box,
  Button,
  ButtonBase,
  Grid2 as Grid,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Paper,
  Typography,
  useTheme,
} from "@mui/material";
import React, { Fragment, useMemo, useState } from "react";
import SvgComponent from "../SvgComponent";
import SearchInputs from "../SearchInputs";
import type {
  IAttrList,
  ICategory,
} from "../../pages/appGroup/appGroupInterface";
import type { IconName } from "../../utils/types";
import protocolsData from "../../utils/category.json";
import ApplicationList from "./ApplicationList";

type Props = {
  isProtocol: boolean;
  selectedCategories: ICategory[];
  handleRemoveCategory: (catgory: ICategory) => void;
  handleDeleteNameList: (catgory: ICategory) => void;
  handleChangeAttribute: (category: ICategory, attribute: IAttrList) => void;
  categories: ICategory[];
  selectedNameList: ICategory[];
  removeAllCategories: () => void;
  removeAllNameList: () => void;
};

const SelectedDrawer = ({
  isProtocol,
  selectedCategories,
  handleRemoveCategory,
  categories,
  selectedNameList,
  handleDeleteNameList,
  handleChangeAttribute,
  removeAllCategories,
  removeAllNameList,
}: Props) => {
  const theme = useTheme();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [appActiveType, setAppActiveType] = useState<
    "Category" | "Application" | "Protocol"
  >("Application");
  const [appSearchCategory, setAppSearchCategory] = useState<string>("");
  const [appSearchText, setAppSearchText] = useState<string>("");
  const [protoSearchCategory, setProtoSearchCategory] = useState<string>("");
  const [protoSearchText, setProtoSearchText] = useState<string>("");
  const [expandedApp, setExpandedApp] = useState<string | false>(false);
  const open = Boolean(anchorEl);
  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = (menuText: "Category" | "Application" | "Protocol") => {
    setAnchorEl(null);
    setAppActiveType(menuText);
  };
  const handleAccordionChange = (panel: string) => (
    event: React.SyntheticEvent,
    isExpanded: boolean
  ) => {
    setExpandedApp(isExpanded ? panel : false);
  };
  const menuItemStyles = {
    fontSize: "14px",
    fontWeight: "600",
    color: "text.secondary",
  };
  const protocolIconMap = useMemo(
    () =>
      protocolsData.category.reduce(
        (
          acc: Record<string, string>,
          item: { title: string; icon: string }
        ) => {
          acc[item.title.toLowerCase()] = item.icon.toLowerCase();
          return acc;
        },
        {}
      ),
    []
  );
  const getIconName = (name: string): IconName => {
    // Define specific mappings if needed
    const specificMappings: { [key: string]: IconName } = {
      "peer-to-peer": "peerToPeer",
      "voice-over-ip": "voip",
      "remote-control": "remotecontrol",
      "network-management": "networkmanagement",
      "advertisement-and-analytic-services": "advertisementanalyticservice",
      "health-and-fitness": "HealthAndSaftey",
      "cloud-and-cdn-services": "cloucdnservice",
      "travel-and-transportation": "traveltransportation",
      "books-and-magazines": "booksmagazines",
      "audio-entertainment": "audioentertainment",
      "m2m-and-iot": "m2miot",
      "device-security": "devicesecurity",
      "multimedia-service-providers": "multimediaservices",
      "enterprise-services": "enterpriseservices",
      "app-stores-and-os-updates": "appStoresupdates",
      "certificate-authority": "certificateauthority",
      "virtual-and-augmented-reality": "virtualaugmentedreality",
      "smart-home": "smarthome",
      "development-tools-and-services": "developmenttoolsservices",
      "search-engine": "searchengine",
      "food-and-drink": "fooddrink",
    };

    // Check if the name exists in specific mappings
    const lowerCaseName = name.toLowerCase();
    return (
      (specificMappings[lowerCaseName] as IconName) ||
      (protocolIconMap[lowerCaseName] as IconName) ||
      ("apps" as IconName)
    );
  };
  const filteredCategories = useMemo(() => {
    return selectedCategories.filter((cat) =>
      cat.name
        .toLowerCase()
        .includes(
          appSearchCategory.toLowerCase() || protoSearchCategory.toLowerCase()
        )
    );
  }, [selectedCategories, appSearchCategory, protoSearchCategory]);

  const filteredNameList = useMemo(() => {
    return selectedNameList.filter((app) =>
      app.name
        .toLowerCase()
        .includes(appSearchText.toLowerCase() || protoSearchText.toLowerCase())
    );
  }, [selectedNameList, appSearchText, protoSearchText]);

  const handleRemoveAll = () => {
    if (appActiveType === "Category") {
      removeAllCategories();
    } else {
      removeAllNameList();
    }
  };
  return (
    <Box
      sx={{
        width: "100%",
        display: "flex",
        flexDirection: "column",
        gap: "8px",
      }}
    >
      <Paper
        sx={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          padding: "8px",
          borderRadius: "8px",
          boxShadow: theme.customShadows.sm,
        }}
      >
        <Box>
          <ButtonBase
            id="basic-button"
            aria-controls={open ? "basic-menu" : undefined}
            aria-haspopup="true"
            aria-expanded={open ? "true" : undefined}
            onClick={handleClick}
            sx={{
              backgroundColor: theme.palette.background.contentBgColor,
              display: "flex",
              alignItems: "center",
              gap: "6px",
              padding: "8px",
              borderRadius: "8px",
            }}
          >
            <SvgComponent
              icon={"apps"}
              style={{ fill: theme.palette.info.light }}
            />
            <Typography
              sx={{
                color: "text.secondary",
                fontSize: "14px",
                textTransform: "capitalize",
                fontWeight: 500,
              }}
            >
              {appActiveType}
            </Typography>
            <SvgComponent
              icon="dropDown"
              style={{ fill: theme.palette.text.secondary }}
            />
          </ButtonBase>
          <Menu
            id="basic-menu"
            anchorEl={anchorEl}
            open={open}
            onClose={() => handleClose(appActiveType)}
            MenuListProps={{
              "aria-labelledby": "basic-button",
            }}
            sx={{
              "& .MuiPaper-root": {
                minWidth: "136px",
              },
            }}
          >
            <MenuItem
              onClick={() => handleClose("Category")}
              sx={menuItemStyles}
            >
              Category
            </MenuItem>
            <MenuItem
              onClick={() =>
                handleClose(isProtocol ? "Protocol" : "Application")
              }
              sx={menuItemStyles}
            >
              {isProtocol ? "Protocol" : "Application"}
            </MenuItem>
          </Menu>
        </Box>
        <Box
          sx={{
            flex: 1,
          }}
        >
          <SearchInputs
            value={
              isProtocol && appActiveType === "Category"
                ? protoSearchCategory
                : isProtocol && appActiveType !== "Category"
                ? protoSearchText
                : !isProtocol && appActiveType === "Category"
                ? appSearchCategory
                : appSearchText
            }
            placeholder={`Search ${appActiveType}`}
            handleSearch={(e: any) => {
              isProtocol && appActiveType === "Category"
                ? setProtoSearchCategory(e.target.value)
                : isProtocol && appActiveType !== "Category"
                ? setProtoSearchText(e.target.value)
                : !isProtocol && appActiveType === "Category"
                ? setAppSearchCategory(e.target.value)
                : setAppSearchText(e.target.value);
            }}
          />
        </Box>
        <Button
          variant="outlined"
          color="error"
          startIcon={
            <SvgComponent icon="delete" style={{ fill: "currentcolor" }} />
          }
          sx={{
            borderRadius: "6px",
            borderWidth: "1.8px",
          }}
          onClick={handleRemoveAll}
        >
          Remove All
        </Button>
      </Paper>
      {appActiveType === "Category" ? (
        <Fragment>
          {filteredCategories.length === 0 && (
            <Box sx={{ width: "100%", textAlign: "center" }}>
              <Typography>No Selected Categories</Typography>
            </Box>
          )}
          <Box
            sx={{
              mt: 1,
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gap: "4px",
              overflowY: "auto",
              pb: 0.5,
              padding: "8px",
            }}
          >
            {filteredCategories.map((item) => {
              return (
                <List
                  key={item.id}
                  sx={{
                    width: "100%",
                    bgcolor: "background.paper",
                    padding: 0,
                    height: "56px",
                    boxShadow: 1,
                    borderRadius: "8px",
                  }}
                >
                  <ListItem disablePadding>
                    <ListItemButton
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        height: "100%",
                        padding: "8px 16px",
                      }}
                      role={undefined}
                      dense
                    >
                      <ListItemIcon sx={{ minWidth: "24px" }}>
                        <IconButton edge="start" aria-label="comments">
                          <SvgComponent
                            icon={getIconName(item.name) as IconName}
                            style={{ fill: "currentcolor" }}
                          />
                        </IconButton>
                      </ListItemIcon>
                      <ListItemText
                        sx={{
                          "& .MuiTypography-root": {
                            fontSize: "14px",
                            fontWeight: 600,
                          },
                          color: "text.primary",
                        }}
                        id={`checkbox-list-label-${item.id}`}
                        primary={item.name}
                      />
                      <IconButton
                        edge="end"
                        aria-label="delete"
                        onClick={() => handleRemoveCategory(item)}
                      >
                        <SvgComponent
                          icon="close"
                          style={{ fill: "currentcolor" }}
                        />
                      </IconButton>
                    </ListItemButton>
                  </ListItem>
                </List>
              );
            })}
          </Box>
        </Fragment>
      ) : (
        <Box
          sx={{
            width: "100%",
            height: "100%",
          }}
        >
          {filteredNameList.length === 0 ? (
            <Box
              sx={{
                textAlign: "center",
              }}
            >
              <Typography>
                No Selected{" "}
                {appActiveType === "Application" ? "Applications" : "Protocols"}
              </Typography>
            </Box>
          ) : (
            <Grid
              container
              columnSpacing={1}
              sx={{
                width: "100%",
                height: "100%",
                overflow: "hidden",
              }}
            >
              <Grid
                size={4}
                sx={{
                  height: "100%",
                  overflowY: "auto",
                  paddingBottom: "4px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "6px",
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    backgroundColor: "background.paper",
                    padding: "12px 16px",
                    borderRadius: "4px",
                    boxShadow: theme.customShadows.md,
                    //   cursor: "pointer",
                  }}
                >
                  <Typography
                    sx={{
                      color: "text.secondary",
                      fontSize: "14px",
                      fontWeight: "700",
                    }}
                  >
                    All Category
                  </Typography>
                </Box>
                <List
                  dense
                  sx={{
                    width: "100%",
                    padding: "0px",
                    overflowY: "auto",
                  }}
                >
                  {categories &&
                    categories
                      .filter((item) => item.list?.length > 0)
                      .map((app, index) => (
                        <ApplicationList
                          key={index}
                          isProtocol={isProtocol}
                          // totalCount={app.list.length}
                          icon1={
                            <SvgComponent
                              icon="arrowForwardIos"
                              style={{
                                fill: theme.palette.text.secondary,
                                width: "1rem",
                                height: "1rem",
                              }}
                            />
                          }
                          icon2={
                            <SvgComponent
                              icon={getIconName(app.name) as IconName}
                              style={{ fill: "currentcolor" }}
                            />
                          }
                          elem={app}
                          onClick={() => {}}
                          isSelected={false}
                        />
                      ))}
                  {filteredCategories.filter((item) => item.list.length > 0)
                    .length === 0 && <ListItem>No results found</ListItem>}
                </List>
              </Grid>
              <Grid
                size={8}
                sx={{
                  height: "100%",
                  overflowY: "auto",
                  paddingBottom: "10px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "6px",
                }}
              >
                <Box
                  sx={{
                    padding: "12px 16px",
                    borderRadius: "4px",
                    boxShadow: theme.customShadows.md,
                    display: "flex",
                    backgroundColor: "background.paper",
                    alignItems: "center",
                  }}
                >
                  <Typography
                    sx={{
                      color: "text.secondary",
                      fontSize: "14px",
                      fontWeight: "700",
                    }}
                  >
                    All Applications
                  </Typography>
                </Box>
                <List dense sx={{ width: "100%", padding: "0px" }}>
                  {filteredNameList.map((app) => {
                    return (
                      <ListItem
                        key={app.id}
                        disablePadding
                        sx={{
                          borderRadius: "8px",
                          minHeight: "56px",
                          marginBottom: "1px",
                          backgroundColor: "background.paper",
                          boxShadow: "none",
                        }}
                      >
                        <Accordion
                          expanded={expandedApp === `app-${app.id}`}
                          onChange={handleAccordionChange(`app-${app.id}`)}
                          disableGutters
                          square
                          elevation={0}
                          sx={{
                            width: "100%",
                            borderRadius: "8px",
                            backgroundColor: "background.paper",
                            border: "none",
                            transition: "all 300ms ease-in",
                            boxShadow: theme.customShadows.md,
                            "&:before": {
                              display: "none",
                            },
                          }}
                        >
                          <AccordionSummary
                            expandIcon={
                              <SvgComponent
                                icon={"keyboard_arrow_down"}
                                style={{ fill: "currentcolor" }}
                              />
                            }
                            aria-controls={`panel-${app.id}-content`}
                            id={`panel-${app.id}-header`}
                            sx={{
                              ".MuiAccordionSummary-content": {
                                margin: 0,
                              },
                              minHeight: "56px",
                              borderRadius: "8px",
                            }}
                          >
                            <Box
                              sx={{
                                borderRadius: "10px",
                                padding: "0px",
                              }}
                            >
                              <Box
                                sx={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: ".5rem",
                                }}
                              >
                                <IconButton
                                  edge="end"
                                  component="span"
                                  aria-label="delete"
                                  onClick={() => handleDeleteNameList(app)}
                                >
                                  <SvgComponent
                                    icon="close"
                                    style={{ fill: "currentcolor" }}
                                  />
                                </IconButton>
                                <Typography
                                  sx={{
                                    fontSize: "15px",
                                    fontWeight:
                                      expandedApp === `app-${app.id}`
                                        ? "600"
                                        : "500",
                                  }}
                                >
                                  {app.name}
                                </Typography>
                              </Box>
                            </Box>
                          </AccordionSummary>
                          <AccordionDetails
                            sx={{
                              padding: "4px",
                              transition: "all 300ms ease-in",
                            }}
                          >
                            <Box
                              sx={{
                                padding: "8px 16px",
                                backgroundColor: "background.contentBgColor",
                                transition: "all 300ms ease-in",
                              }}
                            >
                              <Typography
                                sx={{
                                  letterSpacing: "0.3px",
                                  textTransform: "uppercase",
                                  fontSize: "13px",
                                  fontWeight: "600",
                                }}
                              >
                                Attributes
                              </Typography>
                            </Box>
                            {app.list
                              .filter(
                                (attr: any) => attr.checkedStatus === "CHECKED" // Show only checked attributes
                              )
                              .map((attribute: any) => (
                                <Box
                                  key={attribute.id}
                                  sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    height: "40px",
                                    gap: ".5rem",
                                    padding: "0px 16px",
                                    backgroundColor:
                                      "background.contentBgColor",
                                    "&:hover": {
                                      backgroundColor: alpha(
                                        theme.palette.primary.main,
                                        0.16
                                      ),
                                      color: "primary.main",
                                    },
                                  }}
                                >
                                  <IconButton
                                    edge="end"
                                    aria-label="delete"
                                    onClick={() =>
                                      handleChangeAttribute(app, attribute)
                                    }
                                  >
                                    <SvgComponent
                                      icon="close"
                                      style={{ fill: "currentcolor" }}
                                    />
                                  </IconButton>
                                  <Typography sx={{ fontWeight: 500 }}>
                                    {attribute.name}
                                  </Typography>
                                </Box>
                              ))}
                          </AccordionDetails>
                        </Accordion>
                      </ListItem>
                    );
                  })}
                </List>
              </Grid>
            </Grid>
          )}
        </Box>
      )}
    </Box>
  );
};

export default SelectedDrawer;
