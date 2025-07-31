import { Box } from "@mui/material";
import React from "react";
import { useLocation } from "react-router-dom";

type Props = {};

const ContainerStats = (props: Props) => {
  const location = useLocation();
  const containerName = location.pathname.split("/")[3];
  console.log("containerName", containerName);
  return <Box>ContainerStats - {containerName}</Box>;
};

export default ContainerStats;
