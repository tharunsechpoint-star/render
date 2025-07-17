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
            src={"/secpoint_logo_menu.png"}
            alt="SechPoint"
            // width={'100'}
            height={"40"}
            className=" object-cover"
            style={{
              boxShadow: theme.customShadows.sm,
            }}
          />
          <img
            src={"/secpoint_text_img.png"}
            alt="SechPoint"
            width={"73px"}
            height={"31px"}
            style={{
              boxShadow: theme.customShadows.sm,
              objectFit: "contain",
            }}
          />
          {/* <svg
            width="62"
            height="15"
            viewBox="0 0 62 15"
            // fill="currentColor"
            fill="#fff"
            xmlns="http://www.w3.org/2000/svg"
            preserveAspectRatio="none"
          >
            <g clipPath="url(#clip0_10596_7843)">
              <path d="M2.19999 3.94984H2.15999V14.0898H0.179993V0.0898438H2.93999L5.15999 8.46984H5.19999V0.0898438H7.15999V14.0898H4.89999L2.19999 3.94984Z" />
              <path d="M10.36 0V10.8C10.36 11.8 10.8 12.16 11.5 12.16C12.2 12.16 12.64 11.8 12.64 10.8V0H14.72V10.66C14.72 12.9 13.6 14.18 11.44 14.18C9.27997 14.18 8.15997 12.9 8.15997 10.66V0H10.36Z" />
              <path d="M22.3 3.30984V3.80984C22.3 5.24984 21.86 6.14984 20.88 6.60984V6.64984C22.06 7.10984 22.52 8.14984 22.52 9.62984V10.7698C22.52 12.9298 21.38 14.0898 19.18 14.0898H15.72V0.0898438H19.04C21.32 0.0898438 22.3 1.14984 22.3 3.30984ZM17.92 2.08984V5.78984H18.78C19.6 5.78984 20.1 5.42984 20.1 4.30984V3.52984C20.1 2.52984 19.76 2.08984 18.98 2.08984H17.92ZM17.92 7.78984V12.0898H19.18C19.92 12.0898 20.32 11.7498 20.32 10.7098V9.48984C20.32 8.18984 19.9 7.78984 18.9 7.78984H17.92Z" />
              <path d="M25.72 5.98984H28.74V7.98984H25.72V12.0898H29.52V14.0898H23.52V0.0898438H29.52V2.08984H25.72V5.98984Z" />
              <path d="M35.92 6.62984H35.88L35.1 14.0898H32.08L30.52 0.0898438H32.66L33.82 11.1298H33.86L34.9 0.0898438H37.02L38.1 11.2098H38.14L39.26 0.0898438H41.18L39.62 14.0898H36.7L35.92 6.62984Z" />
              <path d="M44.38 5.98984H47.4V7.98984H44.38V12.0898H48.18V14.0898H42.18V0.0898438H48.18V2.08984H44.38V5.98984Z" />
              <path d="M49.18 0.0898438H51.38V12.0898H55V14.0898H49.18V0.0898438Z" />
              <path d="M56 0.0898438H58.2V12.0898H61.82V14.0898H56V0.0898438Z" />
            </g>
            <defs>
              <clipPath id="clip0_10596_7843">
                <rect
                  width="61.64"
                  height="14.18"
                  fill="white"
                  transform="translate(0.179993)"
                />
              </clipPath>
            </defs>
          </svg> */}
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
