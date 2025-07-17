import { IconButton, type TextFieldProps } from "@mui/material";
import { TimePicker, type TimePickerProps } from "@mui/x-date-pickers";
import { Dayjs } from "dayjs";
import SvgComponent from "./SvgComponent";

interface ReusableTimePickerProps<TDate extends Dayjs = Dayjs> extends TimePickerProps<TDate> {
  label: string;
  value: TDate | null; // Accept Dayjs type or null
  onChange: (newValue: TDate | null) => void; // Accept a function that handles the new value
  error?: boolean;
  helperText?: string;
  inputStyles?: object; // Define your input styles type if necessary
  open?: boolean;
  onOpen?: () => void;
  onClose?: () => void;
}

const ReusableTimePicker = <TDate extends Dayjs>({
  label,
  value,
  onChange,
  open,
  onOpen,
  onClose,
  error,
  helperText,
  inputStyles,
  ...rest
}: ReusableTimePickerProps<TDate>) => {
  return (
    <TimePicker
      label={label}
      value={value}
      onChange={onChange}
      open={open}
      onOpen={onOpen}
      onClose={onClose}
      slotProps={{
        textField: {
          fullWidth: true,
          error: error,
          helperText: helperText,
          InputProps: {
            endAdornment: (
              <IconButton
                sx={{ color: "primary.main" }}
                onClick={onOpen}
              >
                <SvgComponent icon="pace" style={{ fill: "currentcolor" }} />
              </IconButton>
            ),
            sx: inputStyles,
          },
        } as TextFieldProps,
      }}
      {...rest} // Pass down any remaining props
    />
  );
};

export default ReusableTimePicker