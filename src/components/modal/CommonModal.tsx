import type { ReactNode } from "react";
import { forwardRef } from "react";
import {
  Dialog,
  DialogActions,
  DialogContent,
  Fade,
  Slide,
} from "@mui/material";
import type { Breakpoint, ButtonProps, DialogProps } from "@mui/material";
import HeaderBtn from "../header/HeaderBtn";
import type { TransitionProps } from "@mui/material/transitions";
import type { IconName } from "../../utils/types";

const Transition = forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement<any, any>;
  },
  ref: React.Ref<unknown>
) {
  return <Fade ref={ref} {...props} />;
});

interface commonModalProps extends DialogProps {
  open: boolean;
  handleClose: (
    event: {},
    reason: "backdropClick" | "escapeKeyDown"
  ) => void | undefined;
  children: ReactNode;
  handleSave?: () => void;
  apiLoading?: boolean;
  btnType?: "button" | "submit" | "reset" | undefined;
  disabledSave?: boolean;
  dilogMaxWidth?: string;
  btntitle?: string;
  btnIcon?: IconName;
  btnProps?: ButtonProps | undefined;
}

const CommonModal = ({
  handleClose,
  open,
  children,
  handleSave,
  apiLoading,
  btnType = "button",
  disabledSave,
  dilogMaxWidth,
  btntitle,
  btnIcon,
  btnProps,
  ...props
}: commonModalProps) => {
  const handleButtonClose = (e: React.MouseEvent<HTMLButtonElement>) => {
    handleClose({}, "escapeKeyDown"); // You can change the reason if needed
  };
  return (
    <>
      <Dialog
        open={open}
        onClose={handleClose}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
        slots={{
          transition: Transition,
        }}
        maxWidth={"md"}
        sx={{
          "& .MuiDialog-paper": {
            maxWidth: dilogMaxWidth || "570px",
            minWidth: "400px",
            borderRadius: "12px",
            paddingTop: "6px",
            height: "auto",
            width: "100%",
          },
        }}
        {...props}
      >
        <DialogContent
          sx={{
            p: 0,
            height: "100%",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {children}
        </DialogContent>
        <DialogActions
          sx={{
            backgroundColor: "#F4F4F4",
          }}
        >
          <HeaderBtn
            title="cancel"
            icon="close"
            handleOnclick={handleButtonClose}
            buttonProps={{ variant: "outlined" }}
            sx={{ borderColor: "#D0D5DD" }}
            color={"primary"}
            bgcolor={"#FFF"}
          />
          <HeaderBtn
            title={btntitle || "Save"}
            bgcolor={"primary"}
            handleOnclick={btnType !== "submit" ? handleSave : () => {}}
            icon={btnIcon || "save"}
            sx={{
              color: "#fff",
            }}
            disabled={disabledSave || apiLoading}
            apiLoading={apiLoading}
            btnType={btnType}
            buttonProps={btnProps}
          />
        </DialogActions>
      </Dialog>
    </>
  );
};

export default CommonModal;
