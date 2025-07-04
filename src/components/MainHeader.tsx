import React, { type ReactNode, useContext } from "react";
import {
  Box,
  TextField,
  InputAdornment,
  IconButton,
  Tooltip,
  Paper,
} from "@mui/material";
import { type IconName } from "../utils/types";
import { useNavigate } from "react-router-dom";
import { ThemeContext } from "../context/ThemeContext";

interface MenuItemProps {
  InputText: string;
  icon1: ReactNode;
  icon2?: ReactNode;
  icon3: IconName;
  onchange: any;
  value: string;
  bgcolor?: string;
  placeholder: string;
  btn: React.ReactNode;
  error?: boolean;
  nameErrorMsg?: string;
  sctpNameDisabled?: boolean;
}

const MainHeader = ({
  icon1,
  icon2,
  onchange,
  value,
  placeholder,
  btn,
  nameErrorMsg,
  error = false,
  sctpNameDisabled,
}: MenuItemProps) => {
  const { setOpenGlobalSnackBar } = useContext(ThemeContext);
  const navigate = useNavigate();
  const handleClose = () => {
    setOpenGlobalSnackBar("");
    navigate(-1);
  };
  return (
    <>
      <Paper
        elevation={0}
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "10px 16px",
          // backgroundColor: "background.paper",
          // minHeight: "82px",
          borderRadius: "0px",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <Tooltip title="Cancel">
            <IconButton size="medium" onClick={handleClose}>
              {icon1}
            </IconButton>
          </Tooltip>
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <TextField
              disabled={sctpNameDisabled}
              hiddenLabel={true}
              id="filled-hidden-label-small"
              size="small"
              variant="filled"
              autoComplete="off"
              placeholder={placeholder}
              onChange={onchange}
              value={value}
              error={error}
              helperText={nameErrorMsg}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <IconButton>{icon2}</IconButton>
                  </InputAdornment>
                ),
                style: {
                  width: "300px",
                  fontSize: "20px",
                  fontWeight: "600",
                  fontFamily: "Montserrat",
                },
              }}
              sx={{
                "& input::placeholder": {
                  fontWeight: 600,
                  fontSize: "1rem",
                  color: "text.secondary",
                  minWidth: "320px",
                },
                ".mui-brst4b-MuiInputBase-root-MuiFilledInput-root": {
                  "&:before": {
                    display: "none",
                  },
                },
              }}
            />
          </Box>
        </Box>
        <Box>{btn}</Box>
      </Paper>
    </>
  );
};

export default MainHeader;
