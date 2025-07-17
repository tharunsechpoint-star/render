import React, { useState } from "react";
import { Box, Button, Typography, useTheme } from "@mui/material";
import AddCircleRoundedIcon from "@mui/icons-material/AddCircleRounded";
import SmallIconBtn from "../SmallIconBtn";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import AlertMenuDuplicate from "../alerts/AlertMenuDuplicate";
const TableViewHeader = (props: any) => {
  const {
    mainHeader,
    btnText,
    tooltipText,
    btnColor,
    onClick,
    handleView,
    handleClose,
    anchorEl,
    MenuItemsArray,
    setSelectedFilter,
    selectedFilter,
    handleFilterMenu,
    position,
  } = props;
  const theme = useTheme();

  return (
    <Box
      sx={{
        padding: "16px 24px",
        display: "flex",
        justifyContent: "space-between",
        flexDirection: "row",
        backgroundColor: "background.bgColor",
        alignItems: "center",
        boxShadow: theme.customShadows.md,
      }}
    >
      <Box>
        <Typography variant="h1">{mainHeader}</Typography>
      </Box>
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 2,
        }}
      >
        <Button
          variant="contained"
          size="medium"
          color={btnColor}
          onClick={onClick}
          startIcon={<AddCircleRoundedIcon />}
          sx={{
            width: "100%",
            fontWeight: "600",
            letterSpacing: "0.4px",
          }}
        >
          {btnText}
        </Button>
        <SmallIconBtn
          onClick={handleFilterMenu}
          icon={'more_vert'}
          title={tooltipText}
        />
        <AlertMenuDuplicate
          handleClose={handleClose}
          anchorEl={anchorEl}
          MenuItemsArray={MenuItemsArray}
          selectedFilter={selectedFilter}
          setSelectedFilter={setSelectedFilter}
          position={position}
        />
      </Box>
    </Box>
  );
};

export default TableViewHeader;
