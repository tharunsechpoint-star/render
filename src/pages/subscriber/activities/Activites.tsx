import { Stack, Paper, Typography, IconButton } from "@mui/material";
import { useParams } from "react-router-dom";
import type { GridCellParams, GridColDef } from "@mui/x-data-grid";
import { useState } from "react";
import { Main } from "../../../components/buttons/drawer/InnerDrawer";
import CommonDataGridTable from "../../../components/CommonDataGridTable";
import { useTheme } from "@mui/material";
import SvgComponent from "../../../components/SvgComponent";
import { useNavigate } from "react-router-dom";
import { getFormattedDate } from "../../../common/helper/helper";

const Activites = () => {
  const { subscriberId } = useParams();
  const navigate = useNavigate();
  const theme = useTheme();
  const [rows, setRows] = useState([
    {
      id: 1,
      time: "2025-06-06 12:00:00",
      action: "Create",
      description: "Subscriber created",
      changed_by: "admin",
    },
    {
      id: 2,
      time: "2025-06-06 12:00:00",
      action: "Update",
      description: "Subscriber updated",
      changed_by: "admin",
    },
    {
      id: 3,
      time: "2025-06-06 12:00:00",
      action: "Delete",
      description: "Subscriber deleted",
      changed_by: "admin",
    },
  ]);

  const columns: GridColDef[] = [
    {
      field: "time",
      headerName: "Time",
      flex: 1,
      renderCell: (params: { row: any }) => {
        return getFormattedDate(params.row?.time);
      },
    },
    {
      field: "action",
      headerName: "Action",
      flex: 1,
    },
    {
      field: "description",
      headerName: "Description",
      flex: 1,
    },
    {
      field: "changed_by",
      headerName: "Changed By",
      flex: 1,
    },
  ];
  return (
    <Main
      open={true}
      sx={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        flex: 1,
      }}
    >
      <Paper
        sx={{
          borderRadius: "8px 8px 0px 0px",
          boxShadow: theme.customShadows.md,
          padding: 1.5,
        }}
      >
        <Stack direction={"row"} gap={1} alignItems={"center"}>
          <IconButton onClick={() => navigate(-1)}>
            <SvgComponent
              icon="arrowBack"
              style={{ fill: theme.palette.text.secondary }}
            />
          </IconButton>
          <Typography >
            Activity Logs - Sub ID:{" "}
            <Typography component={"span"} sx={{ fontWeight: 600 }}>
              {subscriberId}
            </Typography>
          </Typography>
        </Stack>
      </Paper>
      <Stack flex={1} sx={{ height: "100%" }}>
        <CommonDataGridTable rows={rows} columns={columns} />
      </Stack>
    </Main>
  );
};

export default Activites;
