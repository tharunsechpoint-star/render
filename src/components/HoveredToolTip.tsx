import * as React from "react";
import Tooltip from "@mui/material/Tooltip";
import type { Instance } from "@popperjs/core";
import { Box, Typography, Zoom } from "@mui/material";
import type {  BoxProps, SxProps, Theme } from "@mui/material";

interface ToolTipProp {
  title: React.ReactNode; // Allow title to be ReactNode for more flexibility
  children: React.ReactNode; // Accept children as a prop to make the component reusable
  sx?: SxProps<Theme>;
}

export default function HoveredToolTip({ title, children,sx }: ToolTipProp) {
  const positionRef = React.useRef<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const popperRef = React.useRef<Instance>(null);
  const areaRef = React.useRef<HTMLDivElement>(null);

  const handleMouseMove = (event: React.MouseEvent) => {
    positionRef.current = { x: event.clientX, y: event.clientY };

    if (popperRef.current != null) {
      popperRef.current.update();
    }
  };

  return (
    <Tooltip
      TransitionComponent={Zoom}
      title={title}
      placement="top"
      arrow
      PopperProps={{
        popperRef,
        anchorEl: {
          getBoundingClientRect: () => {
            return new DOMRect(
              positionRef.current.x,
              areaRef.current!.getBoundingClientRect().y,
              0,
              0
            );
          },
        },
      }}
    >
      <Box
        ref={areaRef}
        onMouseMove={handleMouseMove}
        style={{ display: "inline-block",}} // Ensure proper display for children
        sx={{
          ...sx
        }}
      >
        {children}
      </Box>
    </Tooltip>
  );
}
