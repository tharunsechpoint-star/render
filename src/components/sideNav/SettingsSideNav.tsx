import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import type { ConfigGlobalObjectItem } from "../../utils/types";
import { Box, Typography } from "@mui/material";
import ConfigItem from "./ConfigItem";
import ArrowDropDownRoundedIcon from "@mui/icons-material/ArrowDropDownRounded";
import SvgComponent from "../SvgComponent";
import SubMenuItem from "./SubMenuItem";

interface ConfigSideNavProps {
  open: boolean;
  setOpen: (open: boolean) => void;
}

const SettingsSideNav = ({ open, setOpen }: ConfigSideNavProps) => {
  const [expanded, setExpanded] = useState<string | false>(false);
  const [isAccordionOpen, setIsAccordionOpen] = useState<Boolean>(false);

  const Navigate = useNavigate();
  const path = useLocation().pathname;

  useEffect(() => {
    if (
      path.includes("dpi-dynamic-upgrade") ||
      path.includes("system-upgrade") ||
      path.includes("image-upgrade")
    ) {
      setExpanded("panel1");
    }
  }, [path]);

  const upgradesItems: ConfigGlobalObjectItem[] = [
    { path: "/dpi-dynamic-upgrade", title: "DPI Dynamic Upgrade" },
    { path: "/system-upgrade", title: "System Level Upgrade" },
    { path: "/image-upgrade", title: "Docker Image Upgrade" },
    // { path: "/url-blocking", title: "URL/IP Blocking" },
  ];

  const handleChange = (panel: string) => (isExpanded: boolean) => {
    console.log(panel);
    setExpanded(isExpanded ? panel : false);
    setIsAccordionOpen(isExpanded);
  };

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
        Settings
      </Typography>
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: "1px",
          overflowY: "auto",
          padding: "1rem 24px 24px 24px",
        }}
      >
        <ConfigItem
          expanded={expanded}
          isOpen={open}
          setOpen={setOpen}
          title="Upgrades"
          handleChange={handleChange}
          icon={<ArrowDropDownRoundedIcon />}
          panel="panel1"
          icontwo={
            <SvgComponent icon="widgets" style={{ fill: "currentcolor" }} />
          }
          isAccordionOpen={isAccordionOpen}
          configGlobalItem={upgradesItems}
        />
        <SubMenuItem
          title="Device Configuration"
          active={path.includes("device-configuration")}
          icon={
            <SvgComponent icon={"dpiPolicy"} style={{ fill: "currentcolor" }} />
          }
          handleOnClick={() => {
            if (open) {
              setOpen(false);
              Navigate("/device-configuration");
            }
          }}
        />
      </Box>
    </Box>
  );
};

export default SettingsSideNav;
