import { Box, Modal, useTheme } from "@mui/material";
import React from "react";
import type { IconName } from "../utils/types";
import ModalCard from "./modal/ModalCard";
 
type Props = {
  open: boolean;
  content?: React.ReactNode;
  handleModalClose: () => void;
  handleOperation: (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => void;
  btnTitle: string;
  btnColor?: string;
  color: any;
  outlineColor?: any;
  headerTitle: string;
  headerSubText?: string;
  apiLoading?: boolean;
  progressColor?: string;
  btnIcon?: IconName;
  btnDisable?:boolean;
  deleteItemName?:string
};
 
const ConfirmModal = ({
  open,
  content,
  headerTitle,
  headerSubText,
  handleModalClose,
  color,
  btnTitle,
  btnColor="",
  outlineColor,
  handleOperation,
  apiLoading=false,
  progressColor,
  btnIcon,
  btnDisable,
  deleteItemName
}: Props) => {
  const theme = useTheme();
  const handleClose = (
    _event: React.MouseEvent<HTMLDivElement, MouseEvent>,
    _reason: "backdropClick" | "escapeKeyDown"
  ) => {
    if (!apiLoading) {
      handleModalClose();
    }
  };
  return (
    <Box
      sx={{
        position: "relative",
      }}
    >
      <Modal
        keepMounted
        open={open}
        onClose={handleClose}
        aria-labelledby="keep-mounted-modal-title"
        aria-describedby="keep-mounted-modal-description"
        disableEscapeKeyDown={apiLoading}
        sx={{}}
      >
        <ModalCard
          icon={<></>}
          handleCancel={handleModalClose}
          apiLoading={apiLoading}
          disabled={btnDisable}
          progressColor={progressColor}
          handleOperation={handleOperation}
          title={btnTitle}
          color={color}
          bgColor={btnColor}
          outlineColor={outlineColor || theme.palette.grey[500]}
          headerTitle={headerTitle}
          headerSubText={headerSubText}
          btnIcon={btnIcon}
          content={content}
          deleteItemName={deleteItemName}
        />
      </Modal>
    </Box>
  );
};
 
export default ConfirmModal;