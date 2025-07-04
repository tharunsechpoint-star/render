import { alpha, Backdrop, Box, Paper, useTheme } from "@mui/material";
import React, { useContext } from "react";
import type { MenuDrawerProps } from "../../utils/types";

const MenuDrawer = ({
  open,
  setOpen,
  children,
  handleClose,
}: MenuDrawerProps) => {
  const theme = useTheme();
  let contentBgColor = "#f9f9f9";

  return (
    <Backdrop
      open={open}
      sx={{
        left: "122px",
        margin: "12px 12px 12px 0px",
        zIndex: "-1",
        borderRadius: "16px",
        backdropFilter: "blur(2px)",
      }}
      onClick={handleClose}
    >
      <Box
        onClick={(e: any) => {
          if (open) {
            e.stopPropagation();
          }
          // setOpen(true)
        }}
        sx={{
          position: "absolute",
          minWidth: "324px",
          height: "100%",
          // backgroundColor: "background.contentBgColor",
          backgroundColor: alpha(theme.palette.background.contentBgColor, 0.92),
          left: "-24px",
          top: "0px",
          borderRadius: "16px",
          margin: "0px 0px 0px -225px",
          marginLeft: open ? "22px" : "-425px",
          opacity: open ? 1 : 0,
          transition: "all 0.3s ease",
          overflow: "hidden",
          textWrap: "balance",
          zIndex: 25,
          backdropFilter: "blur(5px)",
        }}
      >
        {children}
      </Box>
    </Backdrop>
  );
};

export default MenuDrawer;
