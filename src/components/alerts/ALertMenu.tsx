import { Box, Grow, Menu, MenuItem, Typography } from "@mui/material";
import React from "react";
import SvgComponent from "../SvgComponent";
import type { MenuType } from "../../utils/types";

type Props = {
  handleClose: () => void;
  anchorEl: any;
  MenuItemsArray: MenuType[];
  selectedFilter: MenuType;
  setSelectedFilter: React.Dispatch<React.SetStateAction<MenuType>>;
};

const ALertMenu = ({
  handleClose,
  anchorEl,
  MenuItemsArray,
  selectedFilter,
  setSelectedFilter,
}: Props) => {
  return (
    <Menu
      id="long-menu"
      anchorEl={anchorEl}
      keepMounted
      open={Boolean(anchorEl)}
      onClose={handleClose}
      TransitionComponent={Grow}
      anchorOrigin={{
        vertical: "top",
        horizontal: "left",
      }}
      sx={{
        top: "0px",
        left: "52px",
        ".MuiMenu-paper": {
          minWidth: "320px",
          borderRadius: "8px",
        },
      }}
      transformOrigin={{
        vertical: "top",
        horizontal: "left",
      }}
    >
      {MenuItemsArray.map((item:MenuType, index) => {
        return (
          <MenuItem
            key={item.id}
            onClick={() => setSelectedFilter(item)}
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Typography
              sx={{
                fontSize: "16px",
                fontWeight: "500",
              }}
            >
              {item.title}
            </Typography>
            {selectedFilter.title === item.title ? (
              <Box
                sx={{
                  color: "background.voilet",
                  display: "inherit",
                }}
              >
                <SvgComponent icon="check" style={{ fill: "currentcolor" }} />
              </Box>
            ) : null}
          </MenuItem>
        );
      })}
    </Menu>
  );
};

export default ALertMenu;
