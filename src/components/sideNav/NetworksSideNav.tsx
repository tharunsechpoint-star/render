import { Box, Typography } from "@mui/material";
import React, { useEffect, useState } from "react";
import ConfigItem from "./ConfigItem";
import ArrowDropDownRoundedIcon from "@mui/icons-material/ArrowDropDownRounded";
import SvgComponent from "../../components/SvgComponent";
import type { ConfigGlobalObjectItem } from "../../utils/types";
import { useLocation, useNavigate } from "react-router-dom";

interface NetworksSideNavProps {
  open: boolean;
  setOpen: (open: boolean) => void;
}

const NetworksSideNav = ({ open, setOpen }: NetworksSideNavProps) => {
  const [expanded, setExpanded] = React.useState<string | false>(false);
  const [isAccordionOpen, setIsAccordionOpen] = useState<Boolean>(false);
  const [expandedSubItems, setExpandedSubItems] = useState<{ [key: string]: boolean }>({});

  const navigate = useNavigate();
  const path = useLocation().pathname;

  useEffect(() => {
    if (path.includes("interfaces")) {
      setExpanded("panel1");
    } else if (path.includes("static-routes")) {
      setExpanded("panel2");
    }
  }, [path]);

  const handleChange =
    (panel: string) => (isExpanded: boolean) => {
      console.log(panel);
      setExpanded(isExpanded ? panel : false);
      setIsAccordionOpen(isExpanded);
    };

  const handleSubItemExpand = (title: string) => {
    setExpandedSubItems({
      ...expandedSubItems,
      [title]: !expandedSubItems[title]
    });
  };

  // Define the interface items
  const interfacesItems: ConfigGlobalObjectItem[] = [
    { path: "/interfaces/physical", title: "Physical" },
    { path: "/interfaces/bridge", title: "Bridge" },
  ];

  // Define the static routes items
  const staticRoutesItems: ConfigGlobalObjectItem[] = [
    { path: "/static-routes/ipv4", title: "IPv4" },
    { path: "/static-routes/ipv6", title: "IPv6" }
  ];

  return (
    <Box
      sx={{
        padding: "24px",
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
          paddingBottom: "1rem",
          fontSize: "20px",
          color: "text.secondary",
        }}
      >
        Networks
      </Typography>
      
      <ConfigItem
        isOpen={open}
        setOpen={setOpen}
        expanded={expanded}
        title="Interfaces"
        handleChange={handleChange}
        icon={<ArrowDropDownRoundedIcon />}
        panel="panel1"
        icontwo={<SvgComponent icon="widgets" style={{ fill: "currentcolor" }} />}
        isAccordionOpen={isAccordionOpen}
        configGlobalItem={interfacesItems}
        expandedSubItems={expandedSubItems}
        onSubItemExpand={handleSubItemExpand}
      />

      <ConfigItem
        isOpen={open}
        setOpen={setOpen}
        expanded={expanded}
        title="Static Routes"
        handleChange={handleChange}
        icon={<ArrowDropDownRoundedIcon />}
        panel="panel2"
        icontwo={<SvgComponent icon="public" style={{ fill: "currentcolor" }} />}
        isAccordionOpen={isAccordionOpen}
        configGlobalItem={staticRoutesItems}
        expandedSubItems={expandedSubItems}
        onSubItemExpand={handleSubItemExpand}
      />
    </Box>
  );
};

export default NetworksSideNav;
