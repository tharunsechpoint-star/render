import { Box, Grow, Menu, useTheme } from "@mui/material";
import React from "react";
import type { ReactNode } from "react";
import { sideNavWidth } from "../../utils/constants";

type Props = {
  handleClose: () => void;
  anchorEl: any;
  MenuItemsArray: ReactNode;
  selectedFilter?: string;
  setSelectedFilter?: React.Dispatch<React.SetStateAction<string>>;
};

const SideNavMoreMenu = ({
  handleClose,
  anchorEl,
  MenuItemsArray,
  selectedFilter,
  setSelectedFilter,
}: Props) => {
  const theme = useTheme();
  return (
    <Menu
      id="long-menu"
      anchorEl={anchorEl}
      keepMounted
      open={Boolean(anchorEl)}
      onClose={handleClose}
      TransitionComponent={Grow}
      anchorOrigin={{
        vertical: "bottom",
        horizontal: "left",
      }}
      slotProps={{
        paper: {
          sx: {
            minWidth: "340px",
            borderRadius: "8px",
            // maxHeight: "196px",
            borderRight: "8px",
            border: "1px solid divider",
            borderColor: "divider",
            overflow: "visible",
            backgroundColor: "primary.light",
            padding: "16px",
            "&::before": {
              content: '""',
              display: "block",
              position: "absolute",
              top: "75%", // center vertically
              left: "-8px", // position to the left of the menu box
              transform: "translateY(-50%)",
              width: 0,
              height: 0,
              zIndex: 1, // ✅ Ensure it's above
              borderTop: "8px solid transparent",
              borderBottom: "8px solid transparent",
              borderRight: "8px solid", // right-pointing arrow
              borderRightColor: theme.palette.primary.light,
              opacity:1,
            },
          },
        },
      }}
      // transformOrigin={{
      //   vertical: "bottom",
      //   horizontal: "left",
      // }}
      sx={{
        top: "0px",
        left: sideNavWidth,
      }}
    >
      {MenuItemsArray}
      {/* {MenuItemsArray.map((menuItem: ReactNode, index) => (
        <Box key={index}>{menuItem}</Box>
      ))} */}
    </Menu>
  );
};

export default SideNavMoreMenu;
