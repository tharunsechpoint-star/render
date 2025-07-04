import { alpha, Box, Button, useTheme } from "@mui/material";
import React, { useContext } from "react";
import SvgComponent from "../components/SvgComponent";

const ThemeToogleBtn = () => {
  const theme = useTheme();

  const handleToggleMode = () => {};

  return (
    <Box
      sx={{
        // backgroundColor: "#fff",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        transition: "all 0.1s ease-in",
        ":hover": {
          // backgroundColor:alpha(theme.palette.primary.light,0.16)
          backgroundColor: "#fff",
        },
        borderRadius: "8px",
      }}
    >
      <Button
        onClick={() => handleToggleMode()}
        sx={{
          width: "100%",
          // color: "currentcolor",
          textAlign: "center",
          padding: "8px 0px",
          textTransform: "inherit",
          display: "flex",
          flexDirection: "column",
          borderRadius: "0px",
          gap: "6px",
          position: "relative",
          fontSize: "13px",
          color: "#fff",
          fill: "primary.light",
          ":hover": {
            color: "primary.main",
            "& .themeIcon": {
              fill: "#fff",
            },
          },
        }}
      >
        <Box
          sx={{
            position: "absolute",
            width: "4px",
            height: "100%",
            top: "0",
            left: "0",
            borderRadius: "0px 4px 4px 0px",
            ":hover": {
              color: "#fff",
              "& .themeIcon": {
                fill: "#fff",
              },
            },
          }}
        />
        <SvgComponent
          className="themeIcon"
          icon="dark_mode"
          style={{ fill: "currentcolor" }}
        />
        Dark
      </Button>
    </Box>
  );
};

export default ThemeToogleBtn;
