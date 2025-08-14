import {
  IconButton,
  Paper,
  useTheme,
} from "@mui/material";
import Tooltip from "@mui/material/Tooltip";
import type { HeaderIconBtnProp } from "../../utils/types";
import SvgComponent from "../SvgComponent";

const HeaderIconBtn = ({
  icon,
  title,
  toolTip,
  handleOnclick,
}: HeaderIconBtnProp) => {

  const theme = useTheme();

  if (icon && title) {
    return (
      <Paper
        sx={{
          borderRadius: 2,
          boxShadow: theme.customShadows.md,
        }}
      >
        <IconButton
          sx={{
            padding: "8px 12px",
            textTransform: "inherit",
            color: "text.secondary",
            borderRadius: "8px",
            fontSize: "16px",
            fontWeight: "medium",
            gap: "6px",
            height: "100%",
            ":hover": {
              outline: "1px solid blue",
              outlineColor: "primary.light",
              color: "primary.light",
              // backgroundColor: "background.paper",
            },
          }}
          size="small"
        >
          <SvgComponent icon={icon} style={{ fill: "currentcolor" }} />
          {title}
        </IconButton>
      </Paper>
    );
  }
  return (
    <Tooltip title={toolTip}>
      <Paper
        sx={{
          borderRadius: 2,
          boxShadow: theme.customShadows.sm,
        }}
      >
        <IconButton
          onClick={handleOnclick}
          sx={{
            borderRadius: 1,
            padding: "8px 12px",
            textTransform: "inherit",
            color: "text.secondary",
            boxShadow: theme.customShadows.md,
            height: "100%",
          }}
        >
          <SvgComponent icon={icon} style={{ fill: "currentcolor" }} />
        </IconButton>
      </Paper>
    </Tooltip>
  );
};

export default HeaderIconBtn;
