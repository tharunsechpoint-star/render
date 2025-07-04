import { createContext, useContext, useState, useCallback } from "react";
import type { ReactNode } from "react";
import Snackbar from "@mui/material/Snackbar";
import type { AlertColor } from "@mui/material/Alert";
import MuiAlert from "@mui/material/Alert";
import type { ToastContextType } from "./snackBarInterface";
import { useTheme } from "@mui/material";

// Provide a default value for the context
const ToastContext = createContext<ToastContextType | undefined>(undefined);

const SnackBarComponent = ({ children }: { children: ReactNode }) => {
  const [toast, setToast] = useState<{
    open: boolean;
    message: string;
    severity: AlertColor;
    autoHideDuration: number;
    isOriginalText?: boolean;
  }>({
    open: false,
    message: "",
    severity: "success",
    autoHideDuration: 5000,
    isOriginalText: false,
  });

  const showToast = useCallback(
    (
      message: string,
      severity: AlertColor = "success",
      autoHideDuration: number = 5000,
      isOriginalText: boolean = false
    ) => {
      console.log(isOriginalText)
      setToast({
        open: true,
        message,
        severity,
        autoHideDuration,
        isOriginalText,
      });
    },
    []
  );

  const handleClose = useCallback(() => {
    setToast((prev) => ({ ...prev, open: false }));
  }, []);
  const theme = useTheme();
  const capitalizeFirstWord = (text: string) => {
    if (!text) return "";
    return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <Snackbar
        open={toast.open}
        autoHideDuration={toast.autoHideDuration}
        onClose={handleClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        sx={{
          borderRadius: "8px",
        }}
      >
        <MuiAlert
          onClose={handleClose}
          severity={toast.severity}
          // elevation={6}
          variant="filled"
          sx={{
            boxShadow: theme.customShadows.xl,
          }}
        >
          {toast.isOriginalText
            ? toast.message
            : capitalizeFirstWord(toast.message)}
        </MuiAlert>
      </Snackbar>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (context === undefined) {
    throw new Error("useToast must be used within a SnackBarComponent");
  }
  return context;
};

export default SnackBarComponent;
