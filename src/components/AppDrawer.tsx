import {
  Box,
  Button,
  Drawer,
  IconButton,
  Paper,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import React, { useEffect, type ReactNode } from "react";
import SvgComponent from "./SvgComponent";
import { CircularProgress } from "@mui/material";
import type { IconName } from "../utils/types";

type Props = {
  drawerOpen: boolean;
  handleDrawerClose: () => void;
  title?: string | undefined;
  content: React.ReactNode;
  handleOnClick?: () => void;
  handleSecondOnClick?: () => void;
  showActions?: boolean;
  fullWidth?: boolean;
  biggerWidth?: boolean;
  mediumWidth?: boolean;
  smallerWidth?: boolean;
  customWidth?: string;
  enableSecondBtn?: boolean;
  actionDefaultTitle?: string;
  secondBtnLabel?: string;
  icon1?: IconName;
  icon2?: IconName;
  headerComponent?: ReactNode;
  btnSize?: "small" | "medium" | "large";
  disabledDefaultBtn?: boolean;
  defaultBtnColor?:
    | "inherit"
    | "success"
    | "warning"
    | "info"
    | "error"
    | "primary"
    | "secondary";
  secondBtnColor?:
    | "inherit"
    | "success"
    | "warning"
    | "info"
    | "error"
    | "primary"
    | "secondary";
  defaultBtnVariant?: "text" | "contained" | "outlined";
  secondBtnVariant?: "text" | "contained" | "outlined";
  apiLoading?: boolean;
  bgWhite?: boolean;
};

const AppDrawer = ({
  drawerOpen,
  handleDrawerClose,
  title,
  content,
  handleOnClick,
  handleSecondOnClick,
  showActions,
  fullWidth,
  biggerWidth,
  mediumWidth,
  smallerWidth,
  customWidth,
  enableSecondBtn = false,
  actionDefaultTitle,
  icon1,
  icon2,
  secondBtnLabel,
  defaultBtnColor = "primary",
  secondBtnColor = "error",
  defaultBtnVariant = "contained",
  secondBtnVariant = "contained",
  apiLoading,
  headerComponent,
  btnSize = "medium",
  disabledDefaultBtn = false,
  bgWhite = false,
}: Props) => {
  const theme = useTheme();
  const belowXl = useMediaQuery(theme.breakpoints.down("xl"));

  return (
    <Drawer
      open={drawerOpen}
      anchor="right"
      onClose={handleDrawerClose}
      sx={{
        "& .MuiDrawer-paper": {
          // height:"calc(100% - 32px)",
          // marginY:'16px',
          borderRadius: "12px 0px 0px 12px",
          width: fullWidth
            ? "calc(100% - 115px)"
            : biggerWidth && !belowXl
            ? " 76.5vw"
            : biggerWidth && belowXl
            ? "calc(100% - 115px)"
            : mediumWidth
            ? "620px"
            : smallerWidth
            ? "350px"
            : customWidth
            ? customWidth
            : "50vw",
          display: "flex",
          flexDirection: "column",
          backgroundColor: bgWhite ? "background.paper" : "background.contentBgColor",
          overflowX: "auto",
          height: "calc(100%-12px)",
        },
      }}
    >
      {/* <Box
        sx={{
          width:'100%',
          overflowX: "auto",
          position: "relative",
          flex: 1,
          display: "flex",
          flexDirection: "column",
        }}
      > */}
      <Paper
        sx={{
          padding: "5px 16px",
          backgroundColor: "background.paper",
          boxShadow: theme.customShadows.sm,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderRadius: "0px",
          position: "relative",
          width: "100%",
          // zIndex: 1,
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            width: "100%",
          }}
        >
          <IconButton
            onClick={handleDrawerClose}
            sx={{
              padding: "0px",
              transition: "transform 250ms ease-in-out",
              ":hover": {
                transform: "rotate(90deg)",
              },
            }}
          >
            <SvgComponent icon={"close"} style={{ fill: "currentcolor" }} />
          </IconButton>
          {!headerComponent ? (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                padding: "10px 16px",
                borderRadius: "8px",
                backgroundColor: "background.bgColor",
                color: "text.secondary",
                maxWidth: smallerWidth ? "100%" : "calc(100% - (152px + 16px))",
              }}
            >
              <Typography
                variant="h6"
                noWrap
                component="div"
                sx={{
                  color: "text.primary",
                  fontFamily: "Montserrat",
                  fontSize: "20px",
                  fontWeight: "600",
                  lineHeight: "26px",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  width: "fit-content",
                }}
              >
                {title}
              </Typography>
            </Box>
          ) : (
            headerComponent
          )}
        </Box>
        {showActions && (
          <Box sx={{ display: "flex", gap: 1 }}>
            <Button
              size={btnSize}
              disabled={apiLoading || disabledDefaultBtn}
              variant={defaultBtnVariant ?? "outlined"}
              startIcon={
                apiLoading ? (
                  <CircularProgress size={"21px"} />
                ) : (
                  <SvgComponent
                    icon={icon1 ?? "edit"}
                    style={{ fill: "currentcolor" }}
                  />
                )
              }
              // sx={{
              //   fontWeight: 600,
              //   borderWidth: "2px",
              //   padding: "3px 15px",
              //   borderRadius: "8px",
              //   ":hover": {
              //     borderWidth: "2px",
              //   },
              // }}
              onClick={handleOnClick}
              color={defaultBtnColor ?? "success"}
            >
              {actionDefaultTitle ?? "Edit"}
            </Button>
            {enableSecondBtn && (
              <Button
                size={btnSize}
                variant={secondBtnVariant}
                startIcon={
                  icon2 && (
                    <SvgComponent
                      icon={icon2 as IconName}
                      style={{ fill: "currentcolor" }}
                    />
                  )
                }
                onClick={handleSecondOnClick}
                color={secondBtnColor}
              >
                {secondBtnLabel}
              </Button>
            )}
          </Box>
        )}
      </Paper>

      <Box
        sx={{
          width: "100%",
          flex: 1,
          display: "flex",
          overflowX: "auto",
          height: "100%",
          padding: "8px",
          // padding:'24px 24px 0px 24px',
        }}
      >
        {content}
      </Box>
      {/* </Box> */}
      {/* </Box> */}
    </Drawer>
  );
};

export default AppDrawer;
