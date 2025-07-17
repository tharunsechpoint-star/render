import { Box, IconButton, Menu, MenuItem, Typography } from "@mui/material";
import React from "react";
import SvgComponent from "../SvgComponent";
import type { IconName } from "../../utils/types";

type variantType = "button";

interface Props {
  firstIcon?: IconName;
  handleClickListItem: (e: any) => void;
  menuItems: { name: string; value: string }[];
  anchorEl: null | HTMLElement;
  handleClose: () => void;
  selectedIndex: number;
  handleMenuItemClick: (
    e: React.MouseEvent<HTMLLIElement, MouseEvent>,
    i: number
  ) => void;
  variant?: variantType;
  defaultText?: string;
}

const DropdownSelectList = ({
  handleClickListItem,
  menuItems,
  anchorEl,
  handleClose,
  selectedIndex,
  handleMenuItemClick,
  firstIcon,
  variant,
  defaultText,
}: Props) => {
  const open = Boolean(anchorEl);

  return (
    <Box
      sx={{
        width: "fit-content",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        // paddingLeft:'16px'
      }}
    >
      <IconButton
        sx={{
          borderRadius: "8px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          gap: "8px",
          // height:'100%',
          color: "text.secondary",
          // outline: "1px solid gray",
          // backgroundColor:'action.hover',
          outline: "1.5px solid gray",
          outlineColor: "text.secondary",
          padding: "8px 12px",
          // outlineColor: "divider",
          // ":hover":{
          // }
        }}
        onClick={handleClickListItem}
      >
        {firstIcon && (
          <Box sx={{ display: "flex" }}>
            <SvgComponent icon={firstIcon} style={{ fill: "currentcolor" }} />
          </Box>
        )}

        <Typography
          sx={{
            fontFamily: "Inter",
            fontSize: "14px",
            fontWeight: "600",
            lineHeight: "20px",
          }}
        >
          {!variant && `${defaultText}: ${menuItems[selectedIndex].name}`}
          {variant && menuItems[selectedIndex].name}
        </Typography>
        <SvgComponent icon="dropDown" style={{ fill: "currentcolor" }} />
      </IconButton>
      <Menu
        id="lock-menu"
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        MenuListProps={{
          "aria-labelledby": "lock-button",
          role: "listbox",
        }}
      >
        {menuItems.map((option, index) => (
          <MenuItem
            key={option.name}
            // disabled={index === selectedIndex}
            selected={index === selectedIndex}
            onClick={(event) => handleMenuItemClick(event, index)}
            sx={{
              minWidth: "200px",
            }}
          >
            {option.name}
          </MenuItem>
        ))}
      </Menu>
    </Box>
  );
};

export default DropdownSelectList;
