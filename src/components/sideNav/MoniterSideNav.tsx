import { Box, Typography } from "@mui/material";
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import type { ConfigGlobalObjectItem } from "../../utils/types";
import ConfigItem from "./ConfigItem";
import SvgComponent from "../SvgComponent";
import ArrowDropDownRoundedIcon from "@mui/icons-material/ArrowDropDownRounded";

interface MoniterSideNavProps {
  open: boolean;
  setOpen: (open: boolean) => void;
}

const MoniterSideNav = ({ open, setOpen }: MoniterSideNavProps) => {
  const [expanded, setExpanded] = React.useState<string | false>(false);
  const [isAccordionOpen, setIsAccordionOpen] = useState<Boolean>(false);
  const [expandedSubItems, setExpandedSubItems] = useState<{
    [key: string]: boolean;
  }>({});

  const Navigate = useNavigate();
  const path = useLocation().pathname;

  useEffect(() => {
    if (path.includes("/monitor/containers")) {
      setExpanded("panel1");
    }
  }, [path]);

  const handleChange = (panel: string) => (isExpanded: boolean) => {
    setExpanded(isExpanded ? panel : false);
    setIsAccordionOpen(isExpanded);
  };

  const handleSubItemExpand = (title: string) => {
    setExpandedSubItems((prev) => {
      // Create a new state object with all submenus closed
      const newState = Object.keys(prev).reduce((acc, key) => {
        acc[key] = false;
        return acc;
      }, {} as { [key: string]: boolean });

      // Toggle the clicked submenu
      newState[title] = !prev[title];
      return newState;
    });
  };

  const configGlobalItem: ConfigGlobalObjectItem[] = [
    { path: "/monitor/containers", title: "Containers" },
    { path: "/monitor/system-stats", title: "System Stats" },
  ];
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: "1px",
      }}
    >
      <Typography
        variant="h1"
        sx={{
          textAlign: "left",
          fontWeight: "600",
          padding: "24px 24px 0px 24px ",
          fontSize: "20px",
          color: "text.secondary",
        }}
      >
        Monitor
      </Typography>
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: "1px",
          padding: "1rem 24px 24px 24px",
          overflowY: "auto",
        }}
      >
        <ConfigItem
          expanded={expanded}
          isOpen={open}
          setOpen={setOpen}
          title="Monitor"
          handleChange={handleChange}
          icon={<ArrowDropDownRoundedIcon />}
          panel="panel1"
          icontwo={
            <SvgComponent icon="widgets" style={{ fill: "currentcolor" }} />
          }
          isAccordionOpen={isAccordionOpen}
          configGlobalItem={configGlobalItem}
        />
      </Box>
    </Box>
  );
};

export default MoniterSideNav;
