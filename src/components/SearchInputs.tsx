import { TextField, InputAdornment, useTheme, IconButton } from "@mui/material";
import CloseIcon from '@mui/icons-material/Close';
import SvgComponent from "./SvgComponent";

interface SearchInputProps {
  handleSearch: (event: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder: string;
  value?: string;
  personSearchIcon?: boolean;
  colorBlue?: boolean;
  onClear?: () => void;
}

const SearchInputs = ({
  value = "",
  handleSearch,
  placeholder,
  personSearchIcon,
  colorBlue,
  onClear,
}: SearchInputProps) => {
  const theme = useTheme();
  return (
    <>
      <TextField
        hiddenLabel
        value={value}
        onChange={handleSearch}
        variant="filled"
        placeholder={placeholder}
        autoComplete="off"
        sx={{
          width: "100%",
          color: "text.secondary",
          fontWeight: "500",
          fontSize: "15px",
          padding: "0px",
          borderRadius: "0px 0px 8px 8px",
          input: {
            "&::placeholder": {
              opacity: 1,
              color: "text.secondary",
              fontWeight: "200",
            },
          },
          "&.Mui-focused": {
            borderBottomColor: "primary",
          },
          "& .MuiInputBase-input": {
            padding: "8px 4px",
            borderRadius: "8px",
          },
          ".mui-brst4b-MuiInputBase-root-MuiFilledInput-root, .MuiInputBase-root":
            {
              "&:before": {
                display: "none",
              },
              "&:after": {
                borderRadius: "8px",
              },
              borderRadius: "8px",
            },
          ".css-v1cdw1-MuiInputBase-root-MuiFilledInput-root": {
            backgroundColor: "background.bgColor",
          },
        }}
        slotProps={{
          input: {
            disableUnderline: false,
            startAdornment: (
              <InputAdornment
                position="start"
                sx={{
                  color: colorBlue ? theme.palette.info.light : "text.secondary",
                }}
              >
                {personSearchIcon ? (
                  <SvgComponent
                    icon="personSearch"
                    style={{ fill: "skyblue" }}
                  />
                ) : (
                  <SvgComponent icon="search" style={{ fill: "currentcolor" }} />
                )}
              </InputAdornment>
            ),
            style: {
              fontSize: "16px",
              fontWeight: "600",
              fontFamily: "Montserrat",
              color: "text.secondary",
            },
            endAdornment: value && onClear && (
              <InputAdornment position="end">
                <IconButton
                  onClick={onClear}
                  edge="end"
                  size="small"
                  sx={{
                    color: "text.secondary",
                    "&:hover": {
                      backgroundColor: "action.hover",
                    },
                  }}
                >
                  <CloseIcon fontSize="small" />
                </IconButton>
              </InputAdornment>
            ),
          },
        }}
      />
    </>
  );
};

export default SearchInputs;
