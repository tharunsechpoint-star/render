import { Button } from "@mui/material";
import React from "react";
import SvgComponent from "../SvgComponent";
import type { IconName } from "../../utils/types";

interface OutlineBtnProp extends React.ComponentProps<typeof Button> {
  handleOnClick: () => void;
  icon: IconName;
  title: string;
  outLineColor?: any;
  disableCancel?: boolean;
}

const OutlineButton = ({
  title,
  icon,
  handleOnClick,
  outLineColor,
  disableCancel,
}: OutlineBtnProp) => {
  return (
    <Button
      disabled={disableCancel}
      variant="outlined"
      size="medium"
      // color={outLineColor}
      sx={{
        borderColor: outLineColor,
        color: "text.primary",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "6px",
        width: "100%",
        ":hover": {
          borderColor: outLineColor,
        },
      }}
      onClick={handleOnClick}
    >
      <SvgComponent icon={icon} style={{ fill: "currentcolor" }} />
      {title}
    </Button>
  );
};

export default OutlineButton;
