import { Tooltip, IconButton, Paper } from "@mui/material";
import SvgComponent from "./SvgComponent";
import type { IconName } from "../utils/types";
interface SmallIconBtn {
  title: string;
  icon: IconName;
  onClick?: () => void;
}

const SmallIconBtn = ({ icon, title, onClick }: SmallIconBtn) => {
  return (
    <Paper elevation={0} sx={{ backgroundColor: "transparent" }}>
      <Tooltip title={title}>
        <IconButton
          onClick={onClick}
          size="medium"
          sx={{
            ":hover": {
              color: "text.primary",
            },
          }}
        >
          <SvgComponent icon={icon} style={{fill:'currentcolor'}}/>
        </IconButton>
      </Tooltip>
    </Paper>
  );
};

export default SmallIconBtn;
