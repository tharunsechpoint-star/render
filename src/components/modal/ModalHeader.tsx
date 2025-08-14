import { Box, Typography } from "@mui/material";
import React from "react";
import SvgComponent from "../SvgComponent";
import type { IconName } from "../../utils/types";

interface ModalHeader {
  icon?: IconName;
  title: string;
  subTitle?: string;
  deleteItemName?: string;
}

const ModalHeader = ({
  icon,
  title,
  subTitle,
  deleteItemName,
}: ModalHeader) => {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        paddingBottom: 1,
      }}
    >
      {icon && (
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
      )}
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          marginTop: icon ? "14px" : "0px",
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
        {subTitle && (
          <Typography
            sx={{
              fontWeight: "400",
              color: "text.secondary",
              fontSize: "14px",
            }}
          >
            {deleteItemName && (
              <Typography
                component="span"
                sx={{
                  fontWeight: "600",
                  fontSize: "16px",
                }}
              >
                {deleteItemName}
              </Typography>
            )}{deleteItemName && " "}
            {subTitle}
          </Typography>
        )}
        {/* {deleteItemName && (
          <Typography sx={{
            fontWeight:'600'
          }}>{deleteItemName}</Typography>
        )} */}
      </Box>
    </Box>
  );
};

export default ModalHeader;
