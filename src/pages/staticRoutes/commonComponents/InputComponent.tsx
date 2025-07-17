import { Box, FormHelperText, InputLabel, TextField } from "@mui/material";
import { useEffect, useState, useRef } from "react";

const InputComponent = ({
  headerLabel,
  labelColor,
  placeHolderLabler,
  value,
  updateValue,
  errMsg = "",
  disable = false,
}: {
  headerLabel: string;
  labelColor: string;
  placeHolderLabler: string;
  value: string;
  updateValue: (value: string) => void;
  errMsg?: string;
  disable?: boolean;
}) => {
  const [currentValue, setCurrentValue] = useState(value);
  const [touched, setTouched] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    setCurrentValue(value);
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setCurrentValue(newValue);
    setTouched(true);

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = window.setTimeout(()=>{
      updateValue(newValue);
    },500)
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", marginTop: "12px" }}>
      <InputLabel sx={{ color: labelColor, fontWeight: 500 }}>
        {headerLabel}
      </InputLabel>
      <TextField
        fullWidth
        placeholder={placeHolderLabler}
        margin="dense"
        value={currentValue}
        onChange={handleChange}
        onFocus={() => setTouched(true)}
        disabled={disable}
        error={touched && !!errMsg}
        sx={{
          "& .MuiOutlinedInput-root": {
            "& fieldset": {
              borderColor: touched && errMsg ? "red" : "#ccc",
            },
            "&:hover fieldset": {
              borderColor: touched && errMsg ? "red" : "black",
            },
            "&.Mui-focused fieldset": {
              borderColor: touched && errMsg ? "red" : "primary.main",
            },
          },
        }}
      />
      {touched && errMsg && (
        <FormHelperText sx={{ paddingLeft: "5px" }} error={true}>
          {errMsg}
        </FormHelperText>
      )}
    </Box>
  );
};

export default InputComponent;

