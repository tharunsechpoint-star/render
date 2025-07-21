import { Box, Button, Typography, alpha, useTheme } from "@mui/material";
import type { ButtonProps } from "@mui/material";
import { useState } from "react";
import SvgComponent from "../SvgComponent";
import type { IconName, MenuItemProp } from "../../utils/types";
import { Link, useLocation } from "react-router-dom";

const MenuItem = ({
  image,
  icon,
  link,
  title,
  children,
  active,
  logout,
  handleClick,
  handleLogout,
  hasRadius,
  iconColor,
  textColor,
}: MenuItemProp) => {
  const path = useLocation();
  const searchPath = path.pathname;
  const isHome = searchPath === "/";
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const blueColor = "#00687A";
  return (
    <Box
      sx={{
        // backgroundColor: "#fff",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
      }}
    >
      {image && (
        <>
          <img
            src={"/sechpoint.svg"}
            alt="SechPoint"
            width={"80px"}
            height={"60px"}
            className=" object-cover"
            style={{
              boxShadow: theme.customShadows.sm,
            }}
          />
        </>
      )}
      {logout && (
        <Button
          onMouseEnter={() => setOpen(true)}
          onMouseLeave={() => setOpen(false)}
          key={title}
          onClick={handleLogout}
          sx={{
            width: "100%",
            // backgroundColor: active
            //   ? alpha(theme.palette.primary.light, 0.14)
            //   : "transparent",
            backgroundColor: active ? "#fff" : "transparent",
            textAlign: "center",
            padding: "6px 0px",
            textTransform: "inherit",
            display: "flex",
            flexDirection: "column",
            borderRadius: "8px",
            gap: "6px",
            position: "relative",
            lineHeight: "normal",
            fontSize: "13px",
            fontWeight: active ? "bold" : "500",
            "&:hover": {
              color: active ? blueColor : "#fff",
              // backgroundColor: alpha(theme.palette.primary.light, 0.14),
              backgroundColor: "#FFF",
              "& .nav-menu-icon": {
                color: "#00687A",
              },
              "& .nav-menu-title": {
                color: "#00687A",
                opacity: 1,
              },
            },
          }}
        >
          <Box
            className="child"
            sx={{
              position: "absolute",
              width: "4px",
              height: "100%",
              top: "0",
              left: "0",
              fontSize: "13px",
              borderRadius: "0px 4px 4px 0px",
            }}
          />
          <Box
            className="nav-menu-icon"
            sx={{
              color: active ? blueColor : "#fff",
              // color:
              // active
              //   ? "primary.light"
              //   : "text.secondary",
            }}
          >
            <SvgComponent
              icon={"logout"}
              style={{
                fill: "currentcolor",
              }}
            />
          </Box>
          <Box
            className="nav-menu-title"
            sx={{
              fontFamily: "Montserrat",
              fontWeight: "600",
              color: active ? blueColor : "#fff",
              // color:
              // active
              //   ? "primary.light"
              //   : "text.primary",
            }}
          >
            {title}
          </Box>
        </Button>
      )}
      {icon && link && (
        <Link to={`/${link}`} style={{ width: "100%", textDecoration: "none" }}>
          <Button
            // onMouseEnter={() => setOpen(true)}
            // onMouseLeave={() => setOpen(false)}
            key={title}
            onClick={handleClick}
            sx={{
              width: "100%",
              // backgroundColor: active ? alpha(theme.palette.primary.light, 0.14): "transparent",
              backgroundColor: active ? "#fff" : "transparent",
              textAlign: "center",
              padding: "8px 12px",
              textTransform: "inherit",
              display: "flex",
              flexDirection: "column",
              borderRadius: hasRadius ? "8px" : "0px",
              gap: "6px",
              position: "relative",
              lineHeight: "normal",
              fontSize: "13px",
              fontWeight: active ? "bold" : "500",
              transition: "all 0.1s ease-in",
              alignItems: "center",
              justifyContent: "start",
              "&:hover": {
                color: active ? blueColor : "#fff",
                backgroundColor: "#FFF",
                "& .nav-menu-icon": {
                  color: "#00687A",
                },
                "& .nav-menu-title": {
                  // color: "primary.light"
                  color: blueColor,
                  opacity: 1,
                  // color:textColor
                },
              },
            }}
          >
            <Box
              className="nav-menu-icon"
              sx={{
                color: active ? blueColor : "#fff",
                // width:'24px',
                // height:'24px',
              }}
            >
              <SvgComponent
                icon={icon}
                style={{
                  fill: "currentcolor",
                  width: "28px",
                  height: "28px",
                }}
              />
            </Box>
            <Box
              className="nav-menu-title"
              sx={{
                fontFamily: "Montserrat",
                fontWeight: "600",
                color: active ? blueColor : "#fff",
                // opacity: active ? 1 : 0.85,
                height: "fit-content",
              }}
            >
              {title}
            </Box>
          </Button>
        </Link>
      )}
      {icon && !link && (
        <Button
          // onMouseEnter={() => setOpen(true)}
          // onMouseLeave={() => setOpen(false)}
          key={title}
          onClick={handleClick}
          sx={{
            width: "100%",
            // backgroundColor: active ? alpha(theme.palette.primary.light, 0.14): "transparent",
            backgroundColor: active ? "#fff" : "transparent",
            textAlign: "center",
            padding: "8px 12px",
            textTransform: "inherit",
            display: "flex",
            flexDirection: "column",
            borderRadius: hasRadius ? "8px" : "0px",
            gap: "6px",
            position: "relative",
            lineHeight: "normal",
            fontSize: "13px",
            fontWeight: active ? "bold" : "500",
            transition: "all 0.1s ease-in",
            alignItems: "center",
            justifyContent: "start",
            "&:hover": {
              color: active ? blueColor : "#fff",
              backgroundColor: "#FFF",
              "& .nav-menu-icon": {
                color: "#00687A",
              },
              "& .nav-menu-title": {
                // color: "primary.light"
                color: blueColor,
                opacity: 1,
                // color:textColor
              },
            },
          }}
        >
          <Box
            className="nav-menu-icon"
            sx={{
              color: active ? blueColor : "#fff",
              // width:'24px',
              // height:'24px',
            }}
          >
            <SvgComponent
              icon={icon}
              style={{
                fill: "currentcolor",
                width: "28px",
                height: "28px",
              }}
            />
          </Box>
          <Box
            className="nav-menu-title"
            sx={{
              fontFamily: "Montserrat",
              fontWeight: "600",
              color: active ? blueColor : "#fff",
              // opacity: active ? 1 : 0.85,
              height: "fit-content",
            }}
          >
            {title}
          </Box>
        </Button>
      )}
    </Box>
  );
};

export default MenuItem;

interface NewMenuProps extends ButtonProps {
  icon: IconName;
  title: string;
  onClick: () => void;
}
export const NewMenuItem = ({
  icon,
  title,
  onClick,
  sx,
  ...props
}: NewMenuProps) => {
  return (
    <Button
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: "6px",
        padding: "8px 12px",
        ...sx,
      }}
      {...props}
    >
      <SvgComponent
        className="nav-menu-icon"
        icon={icon}
        style={{ fill: "currentcolor", width: "28px", height: "28px" }}
      />
      <Typography
        className="nav-menu-title"
        variant="h1"
        sx={{
          fontSize: "12px",
          fontWeight: "600",
          textWrap: "nowrap",
        }}
      >
        {title}
      </Typography>
    </Button>
  );
};
