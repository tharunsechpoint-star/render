import type { AlertColor } from "@mui/material";

// Define the type for the context value
export interface ToastContextType {
  showToast: (
    message: string,
    severity?: AlertColor,
    autoHideDuration?: number,
    isOriginalText?: boolean
  ) => void;
}
