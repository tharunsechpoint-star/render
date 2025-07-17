import { Badge, Box, Button } from "@mui/material";
import SvgComponent from "../SvgComponent";
import type { DrawerMenuItemProps } from "../../utils/types";

const DrawerMenuItem = ({
  title,
  icon,
  children,
  active,
  handleMenuClick,
  iconColor,
  textColor,
  isAnalysis = false,
  badge,
}: DrawerMenuItemProps) => {
  const blueColor = "#00687A";
  return (
    <Box
      key={title}
      sx={{ display: "flex" }}
      onClick={handleMenuClick}
      // onMouseEnter={() => setOpen(true)}
      // onMouseLeave={() => setOpen(false)}
    >
      {badge ? (
        <Button
          sx={{
            width: "100%",
            // ? alpha(theme.palette.primary.main, 0.14)
            backgroundColor: active ? iconColor : "transparent",
            textAlign: "center",
            padding: "8px 0px",
            textTransform: "inherit",
            display: "flex",
            lineHeight: "normal",
            // flexDirection: "column",
            borderRadius: "8px",
            gap: "4px",
            position: "relative",
            fontSize: "13px",
            fontWeight: "600",

            ...{
              "&:hover": {
                color: "#fff",
                backgroundColor: iconColor,
                fontWeight: "bold",

                "& .child": {
                  color: isAnalysis ? "#000" : "#fff",
                  opacity: 1,
                },
              },
            },
          }}
        >
          <Box
            className="child"
            sx={{
              color:
                active && isAnalysis
                  ? "#000"
                  : active && !isAnalysis
                  ? " #ffff"
                  : iconColor,
              fontWeight: active ? "600" : "500",
            }}
          >
            <Badge
              badgeContent={sessionStorage.getItem("alertCount")}
              max={99}
              color="error"
            >
              <SvgComponent
                icon={icon}
                style={{
                  fill: "currentcolor",
                  width: "28px",
                  height: "28px",
                }}
              />
            </Badge>
          </Box>
          <Box
            className="child"
            sx={{
              fontFamily: "Montserrat",
              color:
                active && isAnalysis
                  ? "#000"
                  : active && !isAnalysis
                  ? "#fff"
                  : textColor,
              fontWeight: "600",
              opacity: active ? 1 : 0.85,
            }}
          >
            {title}
          </Box>
        </Button>
      ) : (
        <Button
          sx={{
            width: "100%",
            //   ? alpha(theme.palette.primary.main, 0.14)
            backgroundColor: active ? "#fff" : "transparent",
            textAlign: "center",
            padding: "8px 12px",
            textTransform: "inherit",
            display: "flex",
            lineHeight: "normal",
            flexDirection: "column",
            borderRadius: "8px",
            gap: "6px",
            position: "relative",
            fontSize: "13px",
            fontWeight: "600",
            justifyContent:'start',
            ...{
              "&:hover": {
                color: active ? blueColor : "#fff",
                backgroundColor: "#fff",
                fontWeight: "bold",

                "& .child": {
                  color: blueColor,
                  opacity: 1,
                },
              },
            },
          }}
        >
          <Box
            className="child"
            sx={{
              color:
                active ? blueColor : '#fff',
              fontWeight: active ? "600" : "500",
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
            className="child"
            sx={{
              fontFamily: "Montserrat",
              color:
                active ? blueColor
                  : "#fff",
              fontWeight: "600",
              // opacity: active ? 1 : 0.85,
            }}
          >
            {title}
          </Box>
        </Button>
      )}
    </Box>
  );
};

export default DrawerMenuItem;
