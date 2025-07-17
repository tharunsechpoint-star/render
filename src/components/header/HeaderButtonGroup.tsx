import {
  Box,
  IconButton,
  Paper,
  Tooltip,
  alpha,
  useTheme,
} from "@mui/material";
import ButtonGroup from "@mui/material/ButtonGroup";
import React, { useContext } from "react";
import type { HeaderBtnGroupProps } from "../../utils/types";
import { ThemeContext } from "../../context/ThemeContext";
import SvgComponent from "../SvgComponent";

const IconButtonGroup = ({
  icons,
  color = "secondary",
  handleOnClick,
  header,
}: HeaderBtnGroupProps) => {
  const theme = useTheme();
  const { setViewBy } = useContext(ThemeContext);
  return (
    <Paper
      sx={{
        padding: "4px 12px",
        boxShadow: theme.customShadows.md,
        borderRadius: 2,
      }}
    >
      <Box
        sx={{
          textTransform: "inherit",
          backgroundColor: "background.paper.secondary",
          color: "currentcolor",
          borderRadius: "8px",
          fontSize: "14px",
        }}
      >
        <ButtonGroup aria-label="Basic button group" sx={{ gap: 1 }}>
          {icons.map((icon, i) => (
            <Tooltip title={icon.toolTip} key={Math.random()}>
              <IconButton
                onClick={() => handleOnClick(icon, i)}
                sx={{
                  padding: "6px 8px",
                  color:
                    i === header ? theme.palette[color].main : "text.secondary",
                  borderRadius: 2,
                  backgroundColor:
                    i === header ? alpha(theme.palette[color].light, 0.14) : "",
                  ...{
                    "&:hover": {
                      color: theme.palette[color].main,
                    },
                  },
                }}
              >
                {/* {icon.icon} */}
                <SvgComponent
                  icon={icon.icon}
                  style={{ fill: "currentColor" }}
                />
              </IconButton>
            </Tooltip>
          ))}
        </ButtonGroup>
      </Box>
    </Paper>
  );
};

export default IconButtonGroup;
