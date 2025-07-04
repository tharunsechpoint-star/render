import { Box, Typography, Button, useTheme } from "@mui/material";
import DefaultLogo from "../assets/default-app-group-logo.svg";
import SvgComponent from "./SvgComponent";

// import useApi from "./appGroupService";
// import { useEffect } from "react";

interface EmptyComponentProps {
  title: string;
  disabled?:boolean
  subTitle?: string | React.ReactNode;
  btnText?: string;
  onClickHandle?: () => void;
  variant?: "file" | "default" | "other";
  backgroundIcon?: boolean;
  disableDefaultLogo?: boolean;
  buttonComponent?: React.ReactNode;
}
const EmptyPage = ({
  title,
  subTitle,
  btnText = "create",
  onClickHandle,
  variant = "default",
  backgroundIcon = true,
  disableDefaultLogo = false,
  buttonComponent,
  disabled
}: EmptyComponentProps) => {
  const theme = useTheme();
  return (
    <Box
      sx={{
        width: "100%",
        height: "100%",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        position: "relative",
        overflowY:'auto'
      }}
    >
      {backgroundIcon && (
        <Box
          sx={{
            position: "absolute",
            top: "15%",
            left: "15%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: -1,
          }}
        >
          <svg
            width="310"
            height="310"
            viewBox="0 0 310 310"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            style={{
              position: "absolute",
              top: "0%",
              left: "0%",
              transform: "translate(-46%,-46%)",
              stroke: theme.palette.background.paper,
            }}
          >
            <circle
              cx="155"
              cy="155"
              r="47.5"
              stroke={theme.palette.background.paper}
            />
            <circle
              cx="155"
              cy="155"
              r="47.5"
              stroke={theme.palette.background.paper}
            />
            <circle
              cx="155"
              cy="155"
              r="65.5283"
              stroke={theme.palette.background.paper}
              stroke-width="0.943452"
            />
            <circle
              cx="155"
              cy="155"
              r="87.5283"
              stroke={theme.palette.background.paper}
              stroke-width="0.943452"
            />
            <circle
              cx="155"
              cy="155"
              r="110.528"
              stroke={theme.palette.background.paper}
              stroke-width="0.943452"
            />
            <circle
              cx="155"
              cy="155"
              r="132.528"
              stroke={theme.palette.background.paper}
              stroke-width="0.943452"
            />
            <circle
              cx="155"
              cy="155"
              r="154.528"
              stroke={theme.palette.background.paper}
              stroke-width="0.943452"
            />
          </svg>

          <SvgComponent icon="public" style={{ fill: "#0288D1", zIndex: 1 }} />
        </Box>
      )}
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          gap: "12px",
        }}
      >
        {!disableDefaultLogo && (
          <Box
            sx={{
              marginBottom: "6px",
              textAlign: "center",
            }}
          >
            <img
              src={DefaultLogo}
              alt="Default Logo"
              width={100}
              height={100}
            />
          </Box>
        )}

        <Typography
          sx={{
            fontSize: "24px",
            fontWeight: "600",
            lineHeight: "36px",
            textTransform: "capitalize",
          }}
          variant="h6"
        >
          {title}
        </Typography>
        {subTitle && (
          <Typography
            component={"div"}
            sx={{
              textAlign: "center",
              maxWidth: "580px",
              fontSize: "14px",
              lineHeight: "normal",
              display: "flex",
              flexDirection: "column",
              gap: "12px",
            }}
          >
            {subTitle}
          </Typography>
        )}

        <Box sx={{ textAlign: "center" }}>
          {variant === "default" ? (
            <Button
              onClick={onClickHandle}
              sx={{
                padding: "10px 16px",
                // width: "120px",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                margin: "auto",
                gap: 1,
              }}
              disabled={disabled}
              variant="contained"
              size="small"
            >
              <SvgComponent
                icon="add_circle"
                style={{ fill: "currentcolor" }}
              />
              {btnText}
            </Button>
          ) : variant === "file" ? (
            // <FileUploadBtn />
            <></>
          ) : (
            buttonComponent
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default EmptyPage;
