import { Box, Grow, Menu, MenuItem, Typography } from "@mui/material";
import React from "react";
import SvgComponent from "../SvgComponent";

interface position{
  top?:any;
  bottom?:any;
  left?:any;
  right?:any
}

interface Props {
  handleClose: () => void;
  anchorEl: any;
  MenuItemsArray: string[];
  selectedFilter: string;
  setSelectedFilter: React.Dispatch<React.SetStateAction<string>>;
  position:position
};

const AlertMenuDuplicate = ({
  handleClose,
  anchorEl,
  MenuItemsArray,
  selectedFilter,
  setSelectedFilter,
  position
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
        top: position.top,
        left: position.left,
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
      {MenuItemsArray.map((item, index) => {
        return (
          <MenuItem
            key={item}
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
              {item}
            </Typography>
            {selectedFilter === item ? (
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

export default AlertMenuDuplicate;
