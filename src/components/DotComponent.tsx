import { Box, useTheme } from "@mui/material";
import React from "react";

type Props = {
  primaryBg?: boolean;
};

const DotComponent = ({ primaryBg }: Props) => {
  const theme = useTheme();
  return (
    <Box
      sx={{
        width: "24px",
        height: "24px",
        backgroundColor: primaryBg ? theme.palette.primary.main : "#979797",
        borderRadius: "50%",
        display: "grid",
        placeItems: "center",
      }}
    >
      <Box
        sx={{
          width: "12px",
          height: "12px",
          background: theme.palette.background.paper,
          borderRadius: "50%",
        }}
      />
    </Box>
  );
};

export default DotComponent;
