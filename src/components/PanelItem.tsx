import React from "react";
import Box from "@mui/material/Box";
import { type SxProps } from "@mui/material";
import { type Theme } from "@emotion/react";

interface PanelItemProps {
  children: React.ReactNode;
  value: number;
  index: number;
  sticky?: boolean;
  sx?: SxProps<Theme>;
}

const PanelItem: React.FC<PanelItemProps> = ({ children, value, index,sticky,sx }) => {
  return (
    <Box
      role="tabpanel"
      hidden={value !== index}
      id={`tabpanel-${index}`}
      aria-labelledby={`tab-${index}`}
      sx={{
        flex:1,
        // height: "calc(100% - 128px)",
        height:"100%",
        ...(!sticky) && {
          overflowY: "hidden",
        },
        // ".mui-1qcgnix-MuiTypography-root": { height: "100%" },
        "&>div":{
          height:"100%"
        }
      }}
    >
      {value === index && (
        <Box component="div" sx={{...sx}}>
          {children}
        </Box>
      )}
    </Box>
  );
};

export default PanelItem;
