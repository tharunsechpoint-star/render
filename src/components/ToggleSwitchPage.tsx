import {
  alpha,
  Box,
  Button,
  Divider,
  Drawer,
  Grow,
  IconButton,
  Paper,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import React, { type Dispatch, type ReactNode, useEffect, useState } from "react";
import { drawerWidth } from "../utils/constants";
import SvgComponent from "./SvgComponent";
import { Main } from "./buttons/drawer/InnerDrawer";
import { type IconName } from "../utils/types";

type Props = {
  firstLeftComponent: ReactNode;
  firstRightComponent: ReactNode;
  secondLeftComponent: ReactNode;
  secondRightComponent: ReactNode;
  firstMainHeaderBtns?: ReactNode;
  secondMainHeaderBtns?: ReactNode;
  activeFirstViewTitle: string;
  activeSecondViewTitle: string;
  leftComponentTitle: string;
  secondComponentTitle?: string;
  beforeToggleBtnTitle: string;
  afterToggleBtnTitle: string;
  icon1: IconName;
  icon2: IconName;
  leftHeaderBtn?: ReactNode;
  activeView: "FirstView" | "SecondView";
  setActiveView: Dispatch<React.SetStateAction<"FirstView" | "SecondView">>;
  closeLeftDrawer?:boolean
};

const ToggleSwitchPage = ({
  firstLeftComponent,
  firstRightComponent,
  secondLeftComponent,
  secondRightComponent,
  firstMainHeaderBtns,
  secondMainHeaderBtns,
  activeFirstViewTitle,
  activeSecondViewTitle,
  leftComponentTitle,
  secondComponentTitle,
  beforeToggleBtnTitle,
  afterToggleBtnTitle,
  icon1,
  icon2,
  leftHeaderBtn,
  activeView,
  setActiveView,
  closeLeftDrawer = true,
}: Props) => {
  const theme = useTheme();
  const [innerDrawerOpen, setInnerDrawerOpen] = useState(true);

  const handleToggleView = () => {
    setActiveView((prev) =>
      prev === "FirstView" ? "SecondView" : "FirstView"
    );
  };

  const toggelDrawer = () => {
    setInnerDrawerOpen((prev) => !prev);
  };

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

  return (
    <Box
      sx={{
        display: "flex",
        height: "100%",
        width: "100%",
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
        open={innerDrawerOpen && !closeLeftDrawer}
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
                {activeView
                  ? leftComponentTitle
                  : secondComponentTitle ?? leftComponentTitle}
              </Typography>
            </Box>
            {leftHeaderBtn && leftHeaderBtn}
          </Box>
          <Divider />
          <Box
            sx={{
              position: "relative",
              display: "flex",
              height: "100%",
              flexDirection: "column",
              overflowY: "auto",
              backgroundColor: "background.paper",
            }}
          >
            <Box
              sx={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                overflowY: "auto",
              }}
            >
              <>
                {activeView === "FirstView" ? (
                  <Grow
                    in={activeView === "FirstView"}
                    timeout={250}
                    easing={"ease-in"}
                  >
                    {
                      <Box
                        key="firstLeftComponent"
                        sx={{
                          display: "flex",
                          flexDirection: "column",
                          gap: "8px",
                          height: "100%",
                          width: "100%",
                        }}
                      >
                        {firstLeftComponent}
                      </Box>
                    }
                  </Grow>
                ) : (
                  <Grow
                    in={activeView === "SecondView"}
                    timeout={250}
                    easing={"ease-in"}
                  >
                    {
                      <Box
                        key="secondLeftComponent"
                        sx={{
                          display: "flex",
                          flexDirection: "column",
                          gap: "8px",
                          height: "100%",
                          width: "100%",
                        }}
                      >
                        {secondLeftComponent}
                      </Box>
                    }
                  </Grow>
                )}
              </>
            </Box>
            <Box>
              <Box
                sx={{
                  padding: "12px 24px",
                  backgroundColor: "background.bgColor",
                }}
              >
                <Button
                  variant="outlined"
                  fullWidth
                  sx={{
                    padding: "10px 16px",
                    transition: "all 200ms ease-in",
                  }}
                  startIcon={
                    <SvgComponent
                      icon={activeView === "FirstView" ? icon1 : icon2}
                      style={{ fill: "currentcolor" }}
                    />
                  }
                  onClick={handleToggleView}
                >
                  {activeView === "FirstView"
                    ? beforeToggleBtnTitle
                    : afterToggleBtnTitle}
                </Button>
              </Box>
            </Box>
          </Box>
        </Box>
      </Drawer>

      <Main open={innerDrawerOpen && !closeLeftDrawer}>
        <Box
          sx={{
            flex: 1,
            height: "100%",
            backgroundColor: "background.contentBgColor",
            display: "flex",
            flexDirection: "column",
            border: `5px solid ${theme.palette.background.paper}`,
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
              <Box sx={{ display: "flex", alignItems: "center", gap: "12px" }}>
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
                  {activeView === "FirstView"
                    ? activeFirstViewTitle
                    : activeSecondViewTitle}
                </Typography>
              </Box>
            </Box>
            {activeView === "FirstView"
              ? firstMainHeaderBtns && firstMainHeaderBtns
              : secondMainHeaderBtns && secondMainHeaderBtns}
          </Paper>
          <Box
            sx={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
              position: "relative", // Ensure components overlap
            }}
          >
            <Box
              sx={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                opacity: activeView === "FirstView" ? 1 : 0,
                visibility: activeView === "FirstView" ? "visible" : "hidden",
                transition: "opacity 0.5s ease, visibility 0.5s ease",
                display: "flex",
                flexDirection: "column",
                flex: 1,
              }}
            >
              {firstRightComponent}
            </Box>

            <Box
              sx={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                opacity: activeView === "SecondView" ? 1 : 0,
                visibility: activeView === "SecondView" ? "visible" : "hidden",
                transition: "opacity 0.5s ease, visibility 0.5s ease",
                display: "flex",
                flexDirection: "column",
                flex: 1,
              }}
            >
              {secondRightComponent}
            </Box>
          </Box>
        </Box>
      </Main>
    </Box>
  );
};

export default ToggleSwitchPage;
