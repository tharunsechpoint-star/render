import { Box, Typography, useTheme } from "@mui/material";
import React, { useState } from "react";
import SvgComponent from "../../components/SvgComponent";
import SubMenuItem from "./SubMenuItem";
import { useLocation, useNavigate } from "react-router-dom";

type Props = {
  open: boolean;
  setOpen: (open: boolean) => void;
};

const LogsSideNav = ({ open, setOpen }: Props) => {
  const [selectedIndex, setSelectedIndex] = useState(1);
  const path = useLocation().pathname;
  const navigate = useNavigate();
  const LogsList: {
    id: string;
    link: string;
    title: string;
    svgIcon: React.ReactNode;
  }[] = [
    {
      id: "1",
      link: "/logs",
      title: "System Logs",
      svgIcon: <SvgComponent icon="shieldLock" style={{ fill: "currentcolor" }} />,
    },
    {
      id: "2",
      link: "/packet-capture",
      title: "Packet Capture (PCAP)",
      svgIcon: <SvgComponent icon="pcapGenerator" style={{ fill: "currentcolor" }} />,
    },
  ];

  const handleListItemClick = (
    item: { id: string; link: string; title: string; svgIcon: React.ReactNode },
    index: number
  ) => {
    setSelectedIndex(index);
    setOpen(false);
    navigate(item.link, { state: { selectedLink: item.title } });
  };

  return (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        padding: 3,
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
        Logs
      </Typography>

      {LogsList.map((item, i) => (
        <SubMenuItem
          key={item.id}
          title={item.title}
          icon={item.svgIcon}
          active={path === LogsList[i].link}
          handleOnClick={() => handleListItemClick(item, i)}
        />
      ))}
    </Box>
  );
};

export default LogsSideNav;
