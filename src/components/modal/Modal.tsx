import * as React from 'react';
import Box from '@mui/material/Box';
import Modal from '@mui/material/Modal';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import HeaderBtn from '../header/HeaderBtn';
import type { IconName } from '../../utils/types';
import ModalCard from './ModalCard';
import SvgComponent from '../SvgComponent';

const style = {
  position: 'absolute' as 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 400,
  bgcolor: 'background.paper',
  border: '2px solid #000',
  boxShadow: 24,
  p: 4,
};

interface ModalProps{
    icon:IconName
    title:string
    handleOperation:()=>void
    btnTitle:string
    btnColor:string
    color:any
    modalContent:React.ReactNode
    outlineColor:any
    headerTitle:string
    headerSubText:string
    open:boolean
    handleOpen:()=>void
    handleClose:()=>void
}


export default function ModalComponent({
  icon,
  headerSubText,
  color,
  headerTitle,
  title,
  btnTitle,
  btnColor,
  modalContent,
  handleOperation,
  outlineColor,
  open,
  handleOpen,
  handleClose,
}:ModalProps) {
  

  return (
    <Box>
      <HeaderBtn 
      icon={icon}
      bgcolor="primary.main"
      title={title}
      handleOnclick={handleOpen}
      />
      <Modal
        // keepMounted
        open={open}
        onClose={handleClose}
        aria-labelledby="keep-mounted-modal-title"
        aria-describedby="keep-mounted-modal-description"
      >
        <ModalCard handleCancel={handleClose}
        icon={<SvgComponent icon="modalSpiral" />}
        content={modalContent}
        handleOperation={handleOperation}
        title={btnTitle}
        bgColor={btnColor}
        color={color}
        headerTitle={headerTitle}
        outlineColor={outlineColor}
        headerSubText={headerSubText}
        />
      </Modal>
    </Box>
  );
}
