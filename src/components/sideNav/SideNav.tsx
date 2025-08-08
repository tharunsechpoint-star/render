import {
  Box,
  colors,
  Fade,
  IconButton,
  Paper,
  Tooltip,
  Typography,
  useTheme,
} from "@mui/material";
import React, { useEffect, useState } from "react";
import MenuItem, { NewMenuItem } from "./MenuItem";
import DrawerMenuItem from "./DrawerMenuItem";
import ConfigSideNav from "./ConfigSideNav";
import NetworksSideNav from "./NetworksSideNav";
import ThemeToogleBtn from "../../theme/ToggleThemeBtn";
import Alerts from "./Alerts";
import SideNavMoreMenu from "./SideNavMoreMenu";
import MenuDrawer from "./MenuDrawer";
import type { SubMenu } from "../../utils/types";
import LogsSideNav from "./LogsSideNav";
import { logoutUser } from "../../pages/login/loginService";
import { useToast } from "../../components/snackBar/SnackBarComponent";
import ConfirmModal from "../ConfirmModal";
import SvgComponent from "../SvgComponent";
import { useLocation, useNavigate } from "react-router-dom";
import HeaderBtn from "../header/HeaderBtn";
import { sideNavWidth } from "../../utils/constants";
import SettingsSideNav from "./SettingsSideNav";
import MoniterSideNav from "./MoniterSideNav";

const SideNav: React.FC = () => {
  const [confirmLogout, setConfirmLogout] = useState<boolean>(false);
  const [isLoggingOut, setisLoggingOut] = useState<boolean>(false);
  const pathName = useLocation().pathname;
  const { showToast } = useToast();
  const [anchorEl, setAnchorEl] = useState<Element | null>(null);

  const navigate = useNavigate();

  const handleSideNavMenu = (
    e: React.MouseEvent<HTMLButtonElement, MouseEvent>
  ) => {
    e.stopPropagation();
    setAnchorEl(e.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const logout = () => {
    setConfirmLogout(true);
  };

  const handleConfirmLogout = async () => {
    try {
      let sid = sessionStorage.getItem("content");
      if (sid) {
        sessionStorage.removeItem("token");
        sessionStorage.removeItem("content");
        navigate("/login", { replace: true });
      }
    } catch (error) {
      showToast("Something Went Wrong", "error", 3000);
      setisLoggingOut(false);
      setConfirmLogout(false);
    }
  };

  const theme = useTheme();
  const [menuDrawerOpen, setMenuDrawerOpen] = useState<boolean>(false);
  const [showContent, setShowContent] = useState(false);
  const [subMenuContent, setSubMenuContent] = useState<React.ReactNode>(null);
  const [subMenu, setSubMenu] = useState<SubMenu>("Config");

  useEffect(() => {
    let content: React.ReactNode;

    switch (subMenu) {
      case "Config":
        content = (
          <ConfigSideNav open={menuDrawerOpen} setOpen={setMenuDrawerOpen} />
        );
        break;
      case "Networks":
        content = (
          <NetworksSideNav open={menuDrawerOpen} setOpen={setMenuDrawerOpen} />
        );
        break;
      case "Logs":
        content = (
          <LogsSideNav open={menuDrawerOpen} setOpen={setMenuDrawerOpen} />
        );
        break;
      case "Alerts":
        content = <Alerts open={menuDrawerOpen} />;
        break;
      case "settings":
        content = (
          <SettingsSideNav open={menuDrawerOpen} setOpen={setMenuDrawerOpen} />
        );
        break;
      case "Monitor":
        content = (
          <MoniterSideNav open={menuDrawerOpen} setOpen={setMenuDrawerOpen} />
        );
        break;
      default:
        content = <div>Default Content</div>;
        break;
    }

    setSubMenuContent(content);
  }, [subMenu, menuDrawerOpen]);

  const SideNavMenuKeysArray = [
    {
      // logoKey: uuidv4()
      logoKey: 0,
    },
    {
      // dashboardKey: uuidv4()
      dashboardKey: 1,
    },
    {
      // devicesKey: uuidv4()
      devicesKey: 2,
    },
    {
      // configKey: uuidv4()
      configKey: 3,
    },
    {
      // analysisKey: uuidv4()
      analysisKey: 4,
    },
    {
      // networksKey: uuidv4()
      networksKey: 5,
    },
    {
      // reportsKey: uuidv4()
      reportsKey: 6,
    },
    {
      // logsKey: uuidv4()
      logsKey: 7,
    },
    {
      alertsKey: 8,
      // alertsKey: uuidv4()
    },
    {
      // guideKey: uuidv4()
      guideKey: 9,
    },
    {
      // accountsKey: uuidv4()
      accountsKey: 10,
    },
    {
      // usersKey: uuidv4()
      usersKey: 11,
    },
    {
      // settingsKey: uuidv4()
      settingsKey: 12,
    },
    {
      // logoutKey: uuidv4()
      logoutKey: 13,
    },
    {
      // monitorKey: uuidv4()
      monitorKey: 14,
    },
  ];

  const handleMenuClick = (newSubMenu: SubMenu) => {
    if (subMenu === newSubMenu && menuDrawerOpen) {
      // If the drawer is already open and the same menu item is clicked, do nothing
      return;
    }
    setShowContent(false);
    setSubMenu(newSubMenu);
    setTimeout(() => {
      setMenuDrawerOpen(true);
      setShowContent(true);
    }, 100);
  };

  const handleClick = () => {
    if (menuDrawerOpen) {
      setMenuDrawerOpen(false);
    }
  };

  const handleCloseDrawerAndMenu = () => {
    setMenuDrawerOpen(false);
    setAnchorEl(null);
  };
  const blueColor = "#00687A";

  return (
    <Paper
      sx={{
        width: sideNavWidth,
        height: "auto",
        display: "flex",
        padding: "16px 0px 16px 0px",
        boxShadow: theme.customShadows.md,
        borderRadius: "16px",
        flexDirection: "column",
        justifyContent: "start",
        zIndex: 10,
        overflowY: "auto",
        // backdropFilter:'blur(10.7px)',
        // backgroundColor: "#000",
        backgroundColor: "#267B8F",
      }}
    >
      <Box
        sx={{
          display: "flex",
          flex: 1,
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "0px 6px",
        }}
      >
        {/* first Menu */}
        <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
          <MenuItem
            image={true}
            key={SideNavMenuKeysArray[0].logoKey}
            handleClick={handleClick}
          />
          <Box sx={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            {/* <MenuItem
              key={SideNavMenuKeysArray[0].dashboardKey}
              link=""
              title={"Dashboard"}
              icon={"dashboard"}
              active={pathName === "/"}
              handleClick={handleClick}
              iconColor={colors.blue[500]}
              textColor="#fff"
              hasRadius={true}
            /> */}
            {/* <MenuItem
              key={SideNavMenuKeysArray[0].devicesKey}
              handleClick={handleClick}
              link={"devices"}
              title={"Devices"}
              icon={"devices"}
              active={
                pathName === "/devices" || pathName === "/devices/create-group"
              }
              hasRadius={true}
              // iconColor={"#16B364"}
              iconColor={colors.green[500]}
              textColor="#fff"
            /> */}

            <DrawerMenuItem
              key={SideNavMenuKeysArray[0].configKey}
              title="Config"
              icon={"config"}
              handleMenuClick={() => handleMenuClick("Config")}
              active={
                menuDrawerOpen
                  ? subMenu === "Config"
                  : pathName.includes("/app-group") ||
                    pathName.includes("/plan-policy") ||
                    pathName.includes("/banner") ||
                    pathName.includes("/rate-limit") ||
                    pathName.includes("/subscriber-list") ||
                    pathName.includes("/dns-safe-search") ||
                    pathName.includes("/http-redirect") ||
                    pathName.includes("/http-enrichment") ||
                    pathName.includes("/shunting-policy") ||
                    pathName.includes("/url-policies") ||
                    pathName.includes("/app-group-policies") ||
                    pathName === "/url-file-upload" ||
                    pathName === "/dpi-policy" ||
                    pathName === "/profiles" ||
                    pathName === "/dpi-firewall/create" ||
                    pathName === "/dpi-firewall/view" ||
                    pathName === "/dpi-firewall-policy" ||
                    pathName === "/dpi-firewall-policy/view" ||
                    pathName === "/dpi-firewall-policy/create" ||
                    pathName === "/subscriber-profile" ||
                    pathName === "/subscriber-rate-limit" ||
                    pathName === "/subscriber-app-group" ||
                    pathName === "/subscriber-app-group-rate-limit"
              }
              iconColor={"#7A5AF8"}
              textColor="#fff"
            />
            <DrawerMenuItem
              key={SideNavMenuKeysArray[14].monitorKey}
              title="Monitor"
              icon={"monitor"}
              handleMenuClick={() => handleMenuClick("Monitor")}
              active={
                menuDrawerOpen
                  ? subMenu === "Monitor"
                  : pathName.includes("/monitor/containers")
              }
              iconColor={"#7A5AF8"}
              textColor="#fff"
            />

            <DrawerMenuItem
              key={SideNavMenuKeysArray[0].networksKey}
              handleMenuClick={() => handleMenuClick("Networks")}
              title="Networks"
              icon={"inputHdmi"}
              active={
                menuDrawerOpen
                  ? subMenu === "Networks"
                  : pathName.includes("/interfaces") ||
                    pathName.includes("/static-routes")
              }
              iconColor={colors.green[500]}
              textColor="#fff"
            />

            <DrawerMenuItem
              key={SideNavMenuKeysArray[0].logsKey}
              handleMenuClick={() => handleMenuClick("Logs")}
              title="Logs"
              icon={"logs"}
              active={
                menuDrawerOpen
                  ? subMenu === "Logs"
                  : pathName.includes("/logs") ||
                    pathName.includes("/packet-capture")
              }
              iconColor={colors.green[500]}
              textColor="#fff"
            />

            {/* <MenuItem
              key={SideNavMenuKeysArray[0].logsKey}
              handleClick={handleClick}
              link={"logs"}
              title={"Logs"}
              icon={"logs"}
              active={pathName === "/logs" || pathName === "/logs"}
              hasRadius={true}
              // iconColor={"#16B364"}
              iconColor={colors.green[500]}
              textColor="#fff"
            /> */}
          </Box>
        </Box>

        {/* Second Menu */}
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: "2px",
          }}
        >
          <DrawerMenuItem
            badge={Number(sessionStorage.getItem("alertCount")) > 0}
            key={SideNavMenuKeysArray[0].alertsKey}
            handleMenuClick={() => handleMenuClick("Alerts")}
            title="Alerts"
            icon={"notifications"}
            active={
              menuDrawerOpen
                ? subMenu === "Alerts"
                : pathName === "/notifications/" ||
                  pathName === "/notifications/"
            }
            iconColor={colors.yellow[500]}
            textColor="#fff"
            isAnalysis={true}
          />
          <DrawerMenuItem
            key={SideNavMenuKeysArray[0].settingsKey}
            handleMenuClick={() => handleMenuClick("settings")}
            title="Settings"
            icon={"settings"}
            active={
              menuDrawerOpen
                ? subMenu === "settings"
                : pathName.includes("/device-configuration") ||
                  pathName.includes("/system-upgrade") ||
                  pathName.includes("/image-upgrade") ||
                  pathName.includes("/dpi-dynamic-upgrade")
            }
            iconColor={colors.green[500]}
            textColor="#fff"
          />
          {/* <MenuItem
            key={SideNavMenuKeysArray[0].settingsKey}
            link={"settings"}
            title={"Settings"}
            icon={"settings"}
            active={menuDrawerOpen ? false : pathName === "/settings"}
            iconColor={"primary.main"}
            hasRadius={true}
            textColor="#fff"
            handleClick={handleCloseDrawerAndMenu}
          /> */}
          {/*<MenuItem
            key={SideNavMenuKeysArray[0].logoutKey}
            logout={true}
            title={"Logout"}
            handleLogout={logout}
            textColor="#fff"
          /> */}
          {/* <Link to="/alerts" style={{ width: "100%" }}></Link> */}
          <Box
            sx={{
              width: "100%",
              textAlign: "center",
              borderRadius: "8px",
            }}
          >
            <MenuItem
              key={SideNavMenuKeysArray[0].logoutKey}
              logout={true}
              title={"Logout"}
              handleLogout={logout}
            />
            {/* <Tooltip title={"More"} placement="right">
              <IconButton
                className="child"
                onClick={(e: any) => handleSideNavMenu(e)}
                sx={{
                  borderRadius: "8px",
                  width: "100%",
                  color: "#fff",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  ":hover": {
                    backgroundColor: "#fff",
                    "& .child": {
                      color: blueColor,
                    },
                  },
                }}
              >
                <Box className="child">
                  <SvgComponent
                    icon="more_vert"
                    style={{ fill: "currentcolor" }}
                  />
                </Box>
                <Typography
                  className="child"
                  sx={{
                    fontFamily: "Montserrat",
                    fontSize: "13px",
                    color: "#fff",
                    opacity: 0.85,
                    fontWeight: "600",
                  }}
                >
                  More
                </Typography>
              </IconButton>
            </Tooltip> */}
            <SideNavMoreMenu
              anchorEl={anchorEl}
              MenuItemsArray={
                <Box
                  sx={{
                    width: "100%",
                    display: "flex",
                    flexDirection: "column",
                    gap: "12px",
                  }}
                >
                  <Box
                    sx={{
                      width: "100%",
                      display: "flex",
                      alignItems: "center",
                      gap: "12px",
                    }}
                  >
                    <NewMenuItem
                      title={"Collect tech support"}
                      icon={"guide"}
                      sx={{
                        flex: 1,
                        color: "#fff",
                        "&:hover": {
                          color: "primary.main",
                          backgroundColor: "#FFF",
                          "& .nav-menu-icon": {
                            color: "#00687A",
                          },
                          "& .nav-menu-title": {
                            // color: "primary.light"
                            color: blueColor,
                            opacity: 1,
                            // color:textColor
                          },
                        },
                      }}
                      onClick={() => {}}
                    />
                    <NewMenuItem
                      title={"Copy & start config"}
                      icon={"account"}
                      sx={{
                        flex: 1,
                        color: "#fff",
                        "&:hover": {
                          color: "primary.main",
                          backgroundColor: "#FFF",
                          "& .nav-menu-icon": {
                            color: "#00687A",
                          },
                          "& .nav-menu-title": {
                            // color: "primary.light"
                            color: blueColor,
                            opacity: 1,
                            // color:textColor
                          },
                        },
                      }}
                      onClick={() => {}}
                    />
                    {/* <MenuItem
                      key={SideNavMenuKeysArray[0].guideKey}
                      link={"guide"}
                      title={"Collect tech support"}
                      icon={"guide"}
                      iconColor={"primary.main"}
                      // textColor="#fff"
                      hasRadius={true}
                      handleClick={handleCloseDrawerAndMenu}
                    /> */}
                    {/* <MenuItem
                      key={SideNavMenuKeysArray[0].accountsKey}
                      link={"account"}
                      title={"Account"}
                      icon={"account"}
                      active={pathName === "/account"}
                      iconColor={"primary.main"}
                      hasRadius={true}
                      handleClick={handleCloseDrawerAndMenu}
                    /> */}
                  </Box>
                  <Box
                    sx={{
                      width: "100%",
                      display: "flex",
                      alignItems: "center",
                      gap: "12px",
                    }}
                  >
                    <MenuItem
                      key={SideNavMenuKeysArray[0].usersKey}
                      link={"users"}
                      title={"Restart"}
                      icon={"restart"}
                      iconColor={"primary.main"}
                      hasRadius={true}
                      handleClick={handleCloseDrawerAndMenu}
                    />
                    <MenuItem
                      key={SideNavMenuKeysArray[0].settingsKey}
                      title={"Shutdown"}
                      icon={"powerSettings"}
                      iconColor={"primary.main"}
                      hasRadius={true}
                      handleClick={handleCloseDrawerAndMenu}
                    />
                    <MenuItem
                      key={SideNavMenuKeysArray[0].logoutKey}
                      logout={true}
                      title={"Logout"}
                      handleLogout={logout}
                    />
                  </Box>
                </Box>
              }
              handleClose={handleClose}
            />
          </Box>
        </Box>

        <MenuDrawer
          open={menuDrawerOpen}
          setOpen={setMenuDrawerOpen}
          handleClose={() => {
            setMenuDrawerOpen(false);
          }}
        >
          {showContent && (
            <Fade in={showContent} timeout={500} easing={"ease"}>
              <Box
                sx={{
                  height: "100%",
                  overflowY: "auto",
                  scrollbarWidth: 0,
                }}
              >
                {subMenuContent}
              </Box>
            </Fade>
          )}
        </MenuDrawer>
      </Box>
      <ConfirmModal
        open={confirmLogout}
        btnTitle="Logout"
        handleModalClose={() => setConfirmLogout(false)}
        handleOperation={handleConfirmLogout}
        headerTitle="Logout"
        headerSubText="Are you sure you want to logout?"
        color={"error"}
        btnColor="error"
        apiLoading={isLoggingOut}
        outlineColor={"error"}
        progressColor="#fff"
      />
    </Paper>
  );
};

export default SideNav;
