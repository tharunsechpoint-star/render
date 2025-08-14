import { alpha, Box, Paper, Typography, useTheme } from "@mui/material";
import React from "react";

type Props = {
  active: boolean;
  handleOnClick: () => void;
  title: string;
  icon: React.ReactNode;
};

const SubMenuItem = ({ title, active, handleOnClick, icon }: Props) => {
  const theme = useTheme();

  const primaryMain = alpha(theme.palette.primary.light, 0.16);
  const primaryDark = alpha(theme.palette.primary.dark, 0.16);
  const backgroundColor = theme.palette.mode === "light" ? "#FFF" : "#000";
  return (
    <Paper
      sx={{
        minHeight: "56px",
        padding: 2,
        border: "1.5px solid transparent",
        marginBottom: "1px",
        borderColor: active ? theme.palette.primary.main : "transparent",
        background: active
          ? `linear-gradient(90deg, ${primaryMain} 0%, ${primaryDark} 100%), ${backgroundColor}`
          : null,
        boxShadow:
          "0px 2px 4px -1px rgba(0,0,0,0.2), 0px 4px 5px 0px rgba(0,0,0,0.14), 0px 1px 10px 0px rgba(0,0,0,0.12)",
          cursor:'pointer',
        "&:hover": {
          zIndex: 1,
          color: "primary.main",
          borderColor: theme.palette.primary.main,
          background: `linear-gradient(90deg, ${primaryMain} 0%, ${primaryDark} 100%), ${backgroundColor}`,
          boxShadow: `0px 20px 24px -4px ${primaryMain}, 0px 8px 8px -4px ${primaryDark}`,
        },
        borderRadius: "8px",
      }}
      onClick={handleOnClick}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
          color: "text.secondary",
          ":hover": {
            color: "primary.main",
          },
        }}
      >
        {icon}
        <Typography
          tabIndex={0}
          sx={{ fontWeight: "500", color: "text.primary" }}
        >
          {title}
        </Typography>
      </Box>
      {/* <Typography
      className="text"
        sx={{
          fontWeight: "500",
          color: active ? "primary.main" :"text.primary",
          fontSize: "15px",
          fontFamily: "Montserrat",
        }}
      >
        {title}
      </Typography> */}
    </Paper>
  );
};

export default SubMenuItem;
