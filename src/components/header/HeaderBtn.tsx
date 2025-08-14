import { Box, Button, CircularProgress } from "@mui/material";
import type { HeaderBtnProp } from "../../utils/types";
import SvgComponent from "../SvgComponent";

const HeaderBtn = ({
  title,
  icon,
  bgcolor,
  handleOnclick,
  disabled = false,
  color,
  apiLoading,
  progressColor,
  btnType = "button",
  fontSize,
  sx,
  buttonProps,
  iconVariant,
  btnTitleElement,
}: HeaderBtnProp) => {
  return (
    <Box
      sx={{
        display: "flex",
        height: "100%",
      }}
    >
      <Button
        type={btnType}
        disabled={disabled || apiLoading}
        variant="contained"
        size="medium"
        color={color}
        sx={{
          width: "100%",
          minWidth:'fit-content',
          textWrap:'nowrap',
          display: "flex",
          alignItems: "center",
          gap: "6px",
          backgroundColor: `${bgcolor}`,
          lineHeight: "16px",
          fontSize: fontSize,
          // padding: "10px 16px",
          // fontWeight: "500",
          "&:hover": {
            // backgroundColor: `${bgcolor}`
          },
          ...sx,
        }}
        onClick={(e) => handleOnclick!(e)}
        startIcon={
          apiLoading && !iconVariant ? (
            <CircularProgress sx={{ color: progressColor }} size={"21px"} />
          ) : (
            !apiLoading &&
            icon &&
            !iconVariant && (
              <SvgComponent icon={icon} style={{ fill: "currentcolor" }} />
            )
          )
        }
        {...buttonProps}
      >
        {iconVariant ? (
          apiLoading ? (
            <CircularProgress sx={{ color: progressColor }} size={"21px"} />
          ) : (
            !apiLoading &&
            icon && (
              <SvgComponent
                className="icon"
                icon={icon}
                style={{ fill: "currentcolor" }}
              />
            )
          )
        ) : (
          btnTitleElement ?? <>{title}</>
        )}
      </Button>
    </Box>
  );
};

export default HeaderBtn;
