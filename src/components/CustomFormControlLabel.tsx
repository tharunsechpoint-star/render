import type { FormControlLabelProps } from "@mui/material";
import { Checkbox, FormControlLabel, Radio } from "@mui/material";
import React from "react";

// Define separate prop types for Radio and Checkbox
type RadioProps = Omit<React.ComponentProps<typeof Radio>, "size"> & {
  size?: "small" | "medium"; // Radio allows only "small" or "medium"
};

type CheckboxProps = Omit<React.ComponentProps<typeof Checkbox>, "size"> & {
  size?: "small" | "medium" | "large"; // Checkbox allows "large" too
};

interface Props extends Omit<FormControlLabelProps, "control"> {
  controlType?: "radio" | "checkbox";
  controlProps?: RadioProps | CheckboxProps; // Use correct type based on controlType
}

const CustomFormControlLabel = ({
  controlType = "checkbox",
  controlProps = {},
  color = "primary",
  ...props
}: Props) => {
  const ControlComponent = controlType === "radio" ? Radio : Checkbox;
  return (
    <FormControlLabel
      control={
        <ControlComponent
          sx={{
            padding: 0,
            // marginRight: "4px",
            ...(props.labelPlacement === "start"
              ? { marginLeft: "4px" }
              : { marginRight: "4px" }),
            "& .MuiSvgIcon-root": {
              fill: color,
            },
          }}
          color={color}
          {...(controlProps as any)} // TypeScript-safe way to pass props
        />
      }
      sx={{
        margin: "0px",
      }}
      slotProps={{
        typography: {
          color: color,
          fontSize: "15px",
          fontWeight: "600",
          fontFamily: "Montserrat",
          marginTop: "3px",
        },
      }}
      {...props}
    />
  );
};

export default CustomFormControlLabel;
