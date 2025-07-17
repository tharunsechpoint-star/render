import {
  OutlinedInput,
  useTheme,
  FormControl,
  InputLabel,
} from "@mui/material";
import type { OutlinedInputProps } from "@mui/material/OutlinedInput";

interface Props extends OutlinedInputProps {
  label?: string;
  isCustom?: boolean;
}

const CustomOutlinedInput = ({
  sx,
  label,
  isCustom = true,
  ...props
}: Props) => {
  const theme = useTheme();
  const customStyles = isCustom
    ? {
        "& .MuiInputBase-input": {
          padding: "10px 14px",
          boxShadow: "0px 1px 2px 0px rgba(16, 24, 40, 0.05)",
          fontSize: "14px",
          position: "relative",
          backgroundColor: theme.palette.background.paper,
          borderRadius: "8px",
        },
      }
    : {};
  return (
    <FormControl fullWidth variant="outlined">
      {label && (
        <InputLabel
          sx={{
            color: theme.palette.text.secondary, // ✅ Set label color
            "&.Mui-focused": {
              color: theme.palette.primary.main, // ✅ Ensure color stays on focus
            },
          }}
        >
          {label}
        </InputLabel>
      )}
      <OutlinedInput
        label={label} // ✅ This ensures the floating label behavior
        sx={{
          borderRadius: "8px",
          "& .MuiOutlinedInput-notchedOutline": {
            borderColor: theme.palette.mode === "light" ? "#D0D5DD" : "#2D3843",
          },
          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: theme.palette.primary.main, // ✅ Change border on hover
          },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            border: "1px solid",
            borderColor: theme.palette.primary.main, // ✅ Ensure border color on focus
          },
          ...customStyles,
          ...sx,
        }}
        {...props}
      />
    </FormControl>
  );
};

export default CustomOutlinedInput;
