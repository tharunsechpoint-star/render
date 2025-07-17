import React from "react";
import { Typography,Box } from "@mui/material";
import SvgComponent from "../SvgComponent";
import type { IconName } from '../../utils/types'

interface ModalHeader{
    icon:IconName,
    title:string,
    subTitle:string,
}
const ModalHeader2 = ({icon,title,subTitle}: ModalHeader) => {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        padding:"24px"
      }}
    >
      <Box
        sx={{
          padding: "12px",
          borderRadius: "8px",
          border: "1px solid transparent",
          borderColor: "divider",
          width: "fit-content",
          color: "text.secondary",
          display: "flex",
          alignItems: "center",
        }}
      >
        <SvgComponent icon={icon} style={{ fill: "currentcolor" }} />
      </Box>
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          marginTop: "14px",
        }}
      >
        <Typography
          sx={{
            fontFamily: "Montserrat",
            fontWeight: "600",
            fontSize: "18px",
          }}
        >
          {title}
        </Typography>
        <Typography
          sx={{
            fontWeight: "400",
            color: "text.secondary",
          }}
        >
          {subTitle}
        </Typography>
      </Box>
    </Box>
  );
};

export default ModalHeader2;
