import { DatePicker, type DatePickerProps } from '@mui/x-date-pickers/DatePicker';
import { IconButton, type TextFieldProps } from '@mui/material';
import { Dayjs } from 'dayjs';
import SvgComponent from './SvgComponent';

interface ReusableDatePickerProps<TDate extends Dayjs = Dayjs> extends DatePickerProps<TDate> {
  label: string;
  value: TDate | null; // Accept Dayjs type or null
  onChange: (newValue: TDate | null) => void; // Accept a function that handles the new value
  minDate?: TDate; // Optional min date
  error?: boolean;
  helperText?: string;
  inputStyles?: object; // Define your input styles type if necessary
  open?: boolean;
  onOpen?: () => void;
  onClose?: () => void;
}

const ReusableDatePicker = <TDate extends Dayjs>({
  label,
  value,
  onChange,
  minDate,
  open,
  onOpen,
  onClose,
  error,
  helperText,
  inputStyles,
  ...rest
}: ReusableDatePickerProps<TDate>) => {
  return (
    <DatePicker
      label={label}
      value={value}
      onChange={onChange}
      minDate={minDate}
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
                <SvgComponent icon="dateRange" style={{ fill: "currentcolor" }} />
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

export default ReusableDatePicker;
