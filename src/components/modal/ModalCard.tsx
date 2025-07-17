import React, { forwardRef} from "react";
import type { ReactElement } from "react";
import { Box, Paper } from "@mui/material";
import ModalHeader from "./ModalHeader";
import OutlineButton from "../button/OutlineButton";
import HeaderBtn from "../header/HeaderBtn";
import type { IconName } from "../../utils/types";

interface ModalCardProps {
  handleCancel: () => void;
  content?: React.ReactNode;
  handleOperation: (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => void;
  title: string;
  bgColor?: string;
  color: any;
  outlineColor: any;
  headerTitle: string;
  headerSubText?: string;
  disabled?: boolean;
  icon: ReactElement;
  apiLoading?: boolean;
  progressColor?: string;
  btnIcon?: IconName;
  cardIcon?: IconName;
  deleteItemName?:string
}

// Adding forwardRef here
const ModalCard = forwardRef<HTMLDivElement, ModalCardProps>(
  (
    {
      handleCancel,
      content,
      handleOperation,
      title,
      color,
      headerTitle,
      outlineColor,
      headerSubText,
      disabled,
      icon,
      progressColor,
      apiLoading,
      btnIcon,
      cardIcon,
      deleteItemName
    },
    ref // Adding ref
  ) => {
    return (
      <Paper
        ref={ref} // Passing the ref here
        tabIndex={-1}
        sx={{
          position: "absolute" as "absolute",
          top: "50%",
          left: "50%",
          width: "400px",
          transform: "translate(-50%, -50%)",
          borderRadius: "12px",
          overflow: "hidden",
        }}
      >
        <Box sx={{ position: "absolute", top: 0, left: 2, zIndex: -1 }}>
          {icon}
        </Box>
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
          }}
        >
          <Box
            sx={{
              padding: 3,
            }}
          >
            <ModalHeader
              icon={cardIcon}
              title={headerTitle}
              subTitle={headerSubText}
              deleteItemName={deleteItemName}
            />
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "start",
              }}
            >
              {content}
            </Box>
          </Box>
          <Box
            sx={{
              padding: 2,
              display: "flex",
              gap: "12px",
              justifyContent: "center",
              backgroundColor: "background.contentBgColor",
              borderTop: "1px solid transparent",
              borderColor: "divider",
            }}
          >
            <Box
              sx={{
                flex: 1,
              }}
            >
              <OutlineButton
                handleOnClick={handleCancel}
                title="cancel"
                icon="close"
                outLineColor={outlineColor}
                disableCancel={apiLoading}
              />
            </Box>
            <Box
              sx={{
                flex: 1,
              }}
            >
              <HeaderBtn
                apiLoading={apiLoading}
                progressColor={progressColor}
                disabled={disabled || apiLoading}
                color={color}
                handleOnclick={handleOperation}
                title={title}
                icon={btnIcon ?? "send"}
              />
            </Box>
          </Box>
        </Box>
      </Paper>
    );
  }
);

export default ModalCard;