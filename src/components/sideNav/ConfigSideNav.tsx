import { Box, Typography } from "@mui/material";
import React, { useEffect, useState } from "react";
import ConfigItem from "./ConfigItem";
import ArrowDropDownRoundedIcon from "@mui/icons-material/ArrowDropDownRounded";
import SvgComponent from "../../components/SvgComponent";
import SubMenuItem from "../../components/sideNav/SubMenuItem";
import type { ConfigGlobalObjectItem } from "../../utils/types";
import { useLocation, useNavigate } from "react-router-dom";

interface ConfigSideNavProps {
  open: boolean;
  setOpen: (open: boolean) => void;
}

const ConfigSideNav = ({ open, setOpen }: ConfigSideNavProps) => {
  const [expanded, setExpanded] = React.useState<string | false>(false);
  const [isAccordionOpen, setIsAccordionOpen] = useState<Boolean>(false);
  const [expandedSubItems, setExpandedSubItems] = useState<{
    [key: string]: boolean;
  }>({});

  const Navigate = useNavigate();
  const path = useLocation().pathname;

  useEffect(() => {
    if (
      path === "/app-group" ||
      path.includes("address-group") ||
      path.includes("url-file-upload") ||
      path === "/plan-policy" ||
      path.includes("profiles") ||
      path.includes("dns-safe-search") ||
      path.includes("banner") ||
      path.includes("http-redirect") ||
      path.includes("http-enrichment")
    ) {
      setExpanded("panel1");
    } else if (
      path.includes("url-policies") ||
      path.includes("app-group-access-policies") ||
      path.includes("app-group-rate-limiting")
    ) {
      setExpanded("panel2");
    } else if (
      path === "/subscriber-list" ||
      path === "/subscriber-profile" ||
      path === "/subscriber-rate-plan" ||
      path === "/subscriber-app-group" ||
      path === "/subscriber-app-group-rate-limit"
    ) {
      setExpanded("panel3");
    }
    if (path.includes("dpi")) {
      setExpanded("panel4");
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
    { path: "/app-group", title: "Application Groups" },
    { path: "/url-file-upload", title: "URL / IP File Upload" },
    { path: "/plan-policy", title: "Plan Policy" },
    { path: "/profiles", title: "Profiles" },
    { path: "/dns-safe-search", title: "DNS Safe Search" },
    { path: "/banner", title: "Banner" },
    { path: "/http-redirect", title: "HTTP Redirect" },
    { path: "/http-enrichment", title: "HTTP Enrichment" },
  ];

  const configGlobalPolicies: ConfigGlobalObjectItem[] = [
    { path: "/url-policies", title: "URL Policies" },
    { path: "/app-group-access-policies", title: "App Group Access Policies" },
    { path: "/app-group-rate-limiting", title: "App Group Rate Limiting" },
    // { path: "/url-blocking", title: "URL/IP Blocking" },
  ];
  const configSubscriberPolicies: ConfigGlobalObjectItem[] = [
    { path: "/subscriber-list", title: "Subscriber List" },
    { path: "/subscriber-profile", title: "Subscriber Profile" },
    { path: "/subscriber-rate-plan", title: "Subscriber Rate Plan" },
    { path: "/subscriber-app-group", title: "Subscriber App Group" },
    {
      path: "/subscriber-app-group-rate-limit",
      title: "Subscriber App Group Rate Limit",
    },
    // { path: "/url-blocking", title: "URL/IP Blocking" },
  ];
  const webFilteringItems: ConfigGlobalObjectItem[] = [
    { path: "/url-file-upload", title: "URL/IP File Upload" },
    { path: "/url-block", title: "URL/IP Blocking Policy" },
    // { path: "/url-blocking", title: "URL/IP Blocking" },
  ];

  // const qualityOfServiceItems: ConfigGlobalObjectItem[] = [
  //   { path: "/plan-policy", title: "Plan Policy" },
  //   { path: "/rate-limit", title: "Rate Limiting" },
  //   // { path: "/url-blocking", title: "URL/IP Blocking" },
  // ];
  // const firewallPolicyItems: ConfigGlobalObjectItem[] = [
  //   { path: "/dpi-firewall", title: "DPI Firewall" },
  //   { path: "/dpi-firewall-policy", title: "DPI Firewall Policy" },
  // ];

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
        Configuration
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
          title="Global Objects"
          handleChange={handleChange}
          icon={<ArrowDropDownRoundedIcon />}
          panel="panel1"
          icontwo={
            <SvgComponent icon="widgets" style={{ fill: "currentcolor" }} />
          }
          isAccordionOpen={isAccordionOpen}
          configGlobalItem={configGlobalItem}
        />
        <ConfigItem
          expanded={expanded}
          isOpen={open}
          setOpen={setOpen}
          title="Global Policies"
          handleChange={handleChange}
          icon={<ArrowDropDownRoundedIcon />}
          panel="panel2"
          icontwo={
            <SvgComponent icon="widgets" style={{ fill: "currentcolor" }} />
          }
          isAccordionOpen={isAccordionOpen}
          configGlobalItem={configGlobalPolicies}
        />

        <ConfigItem
          isOpen={open}
          setOpen={setOpen}
          expanded={expanded}
          title="Subscriber Policies"
          handleChange={handleChange}
          icon={<ArrowDropDownRoundedIcon />}
          panel="panel3"
          icontwo={
            <SvgComponent icon="security" style={{ fill: "currentcolor" }} />
          }
          isAccordionOpen={isAccordionOpen}
          configGlobalItem={configSubscriberPolicies}
          expandedSubItems={expandedSubItems}
          onSubItemExpand={handleSubItemExpand}
        />

        {/* <SubMenuItem
          title="DPI Policy"
          active={path.includes("dpi-policy")}
          icon={
            <SvgComponent icon={"security"} style={{ fill: "currentcolor" }} />
          }
          handleOnClick={() => {
            if (open) {
              setOpen(false);
              Navigate("/dpi-policy");
            }
          }}
        /> */}
        <SubMenuItem
          title="Shunting Policy"
          active={path.includes("shunting-policy")}
          icon={
            <SvgComponent icon="dpiPolicy" style={{ fill: "currentcolor" }} />
          }
          handleOnClick={() => {
            if (open) {
              setOpen(false);
              Navigate("/shunting-policy");
            }
          }}
        />
        {/* <ConfigItem
        isOpen={open}
        setOpen={setOpen}
        expanded={expanded}
        title="Web Filtering"
        handleChange={handleChange}
        icon={<ArrowDropDownRoundedIcon />}
        panel="panel3"
        icontwo={
          <SvgComponent icon="filter_alt" style={{ fill: "currentcolor" }} />
        }
        isAccordionOpen={isAccordionOpen}
        configGlobalItem={webFilteringItems}
      /> */}
        {/* <ConfigItem
        isOpen={open}
        setOpen={setOpen}
        expanded={expanded}
        title="Firewall Policy"
        Acodianitems={firewallPolicyItem}
        handleChange={handleChange}
        icon={<ArrowDropDownRoundedIcon />}
        panel="panel4"
        icontwo={
          <SvgComponent icon="security" style={{ fill: "currentcolor" }} />
        }
        routepath="/acl"
        isAccordionOpen={isAccordionOpen}
        configGlobalItem={firewallPolicyItems}
      /> */}
        {/* <SubMenuItem
        title="Firewall Policy"
        active={path.includes("dpi-firewall")}
        icon={
          <SvgComponent icon={"security"} style={{ fill: "currentcolor" }} />
        }
        handleOnClick={() => {
          if (open) {
            setOpen(false);
            Navigate("/dpi-firewall-policy");
          }
        }}
      />
      <SubMenuItem
        title="SCTP Firewall Policy"
        active={path.includes("sctp-firewall")}
        icon={
          <SvgComponent icon={"encrypted"} style={{ fill: "currentcolor" }} />
        }
        handleOnClick={() => {
          if (open) {
            setOpen(false);
            Navigate("/sctp-firewall");
          }
        }}
      /> */}
        {/* <ConfigItem
        expanded={expanded}
        isOpen={open}
        setOpen={setOpen}
        title="Quality of Service"
        handleChange={handleChange}
        icon={<ArrowDropDownRoundedIcon />}
        panel="panel4"
        icontwo={
          <SvgComponent icon="filter_alt" style={{ fill: "currentcolor" }} />
        }
        isAccordionOpen={isAccordionOpen}
        configGlobalItem={qualityOfServiceItems}
      /> */}
      </Box>
    </Box>
  );
};

export default ConfigSideNav;
