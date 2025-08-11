import {
  alpha,
  Box,
  Paper,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import type { SxProps } from "@mui/material";
import { useState, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import type { IconName } from "../../utils/types";
import SvgComponent from "../../components/SvgComponent";
import type { GridColDef } from "@mui/x-data-grid";
import CommonDataGridTable from "../../components/CommonDataGridTable";
import MuiAreaChart from "../../components/chart/MuiAreaChart";
import MuiStackedAreaChart from "../../components/chart/MuiStackedAreaChart";

type Props = {};

const StatContainer = ({
  title,
  icon,
  content,
  action,
  paperSx,
}: {
  title: string;
  icon: IconName;
  content: ReactNode;
  action?: ReactNode;
  paperSx?: SxProps;
}) => {
  const theme = useTheme();
  return (
    <Paper
      sx={{
        ...paperSx,
      }}
    >
      <Stack
        direction={"row"}
        justifyContent={"space-between"}
        alignItems={"center"}
      >
        <Stack direction={"row"} alignItems={"center"} gap={1.5}>
          <Box
            sx={{
              p: "8px",
              display: "flex",
              alignItems: "center",
              backgroundColor: alpha(theme.palette.info.light, 0.16),
              color: theme.palette.info.light,
              borderRadius: "50%",
            }}
          >
            <SvgComponent icon={icon} style={{ fill: "currentcolor" }} />
          </Box>
          <Typography
            sx={{
              fontSize: "16px",
              fontWeight: 600,
            }}
          >
            {title}
          </Typography>
        </Stack>
        {action && action}
      </Stack>
      <Stack
        sx={{
          flex: 1,
        }}
      >
        {content}
      </Stack>
    </Paper>
  );
};

const ContainerStats = (props: Props) => {
  const location = useLocation();
  const theme = useTheme();
  const containerName = location.pathname.split("/")[3];
  const [rows, setRows] = useState([
    {
      id: 1,
      uid: "dnsmasq",
      pid: "165703",
      ppid: "165612",
      c: "1",
      stime: "Aug 04 16:02",
      tty: "?",
      time: "01:29:53",
      cmd: "mongod --bind_ip_all",
    },
    {
      id: 2,
      uid: "dnsmasq",
      pid: "165703",
      ppid: "165612",
      c: "1",
      stime: "Aug 04 16:02",
      tty: "?",
      time: "01:29:53",
      cmd: "mongod --bind_ip_all",
    },
  ]);
  const cardStyle: SxProps = {
    minHeight: "400px",
    padding: 2,
    borderRadius: 2,
    boxShadow: theme.customShadows.md,
    display: "flex",
    flexDirection: "column",
    gap: 1,
  };
  const columns: GridColDef[] = [
    {
      field: "uid",
      headerName: "UID",
      flex: 1,
    },
    {
      field: "pid",
      headerName: "PID",
      flex: 1,
    },
    {
      field: "ppid",
      headerName: "PPID",
      flex: 1,
    },
    {
      field: "c",
      headerName: "C",
      flex: 1,
    },
    {
      field: "stime",
      headerName: "STIME",
      flex: 2,
    },
    {
      field: "tty",
      headerName: "TTY",
      flex: 1,
    },
    {
      field: "time",
      headerName: "TIME",
      flex: 1,
    },
    {
      field: "cmd",
      headerName: "CMD",
      flex: 1,
    },
  ];
  const isMdDown = useMediaQuery(theme.breakpoints.down("md"));
  const isBetweenLgAndXl = useMediaQuery(theme.breakpoints.between("lg", "xl"));
  const isXlUp = useMediaQuery(theme.breakpoints.up("xl"));
  return (
    <Stack sx={{ flex: 1, overflow: "auto" }}>
      <Box
        sx={{
          padding: 2,
          // boxShadow: theme.customShadows.sm,
          position: "sticky",
          top: "0px",
          backgroundColor: "background.contentBgColor",
          zIndex: 1,
        }}
      >
        <Typography
          sx={{
            fontSize: "24px",
            fontWeight: 500,
          }}
        >
          Container Statistics
        </Typography>
      </Box>
      {/* Grid Component start */}
      <Stack
        flex={1}
        sx={
          {
            // overflowY: "auto",
          }
        }
      >
        <Box
          sx={{
            height: "100%",
            display: "grid",
            gridTemplateColumns:
              isXlUp || isBetweenLgAndXl ? "repeat(2,1fr)" : "1fr",

            gap: 1.5,
            paddingX: 2,
            paddingY: 1,
          }}
        >
          <StatContainer
            title="Memory Usage"
            icon="signalCellular"
            content={<MuiAreaChart />}
            paperSx={{
              ...cardStyle,
            }}
          />
          <StatContainer
            title="CPU Usage"
            icon="signalCellular"
            content={
              <MuiStackedAreaChart
                colors={[
                  alpha(theme.palette.info.main, 0.16),
                  alpha(theme.palette.info.main, 0.26),
                  alpha(theme.palette.info.main, 0.36),
                ]}
              />
            }
            paperSx={{
              ...cardStyle,
            }}
          />
          <StatContainer
            title="Network Usage"
            icon="signalCellular"
            content={
              <MuiStackedAreaChart
                colors={[
                  alpha(theme.palette.info.main, 0.16),
                  alpha(theme.palette.info.main, 0.26),
                  alpha(theme.palette.info.main, 0.36),
                ]}
              />
            }
            paperSx={{
              ...cardStyle,
            }}
          />
          <StatContainer
            title="I/O Usage"
            icon="signalCellular"
            content={<MuiAreaChart />}
            paperSx={{
              ...cardStyle,
            }}
          />
        </Box>
        {/* Grid Component end */}
        {/* Table Component start */}
        <Box
          sx={{
            padding: 2,
            paddingTop: 0,
          }}
        >
          <StatContainer
            title="Processes"
            icon="signalCellular"
            content={
              <CommonDataGridTable
                columns={columns}
                rows={rows}
                disableColumnSorting={false}
                disableColumnMenu={false}
                border={true}
                headerBackgroundColor="#f2f4f7"
              />
            }
            paperSx={{
              ...cardStyle,
              minHeight: "300px",
            }}
          />
        </Box>
        {/* Table Component end */}
      </Stack>
    </Stack>
  );
};

export default ContainerStats;
