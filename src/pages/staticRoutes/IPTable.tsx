import { Box, Paper, styled, useTheme } from "@mui/material";
import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import SvgComponent from "../../components/SvgComponent";
import type { StaticRouteItem } from "./staticRoutesInterface";
import { useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteStaticRoutes } from "./staticRoutesServices";
import { useToast } from "../../components/snackBar/SnackBarComponent";
import ConfirmModal from "../../components/ConfirmModal";
import { useState } from "react";

const IPTable = ({ tableData }: { tableData: StaticRouteItem[] }) => {
  const theme = useTheme();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const [openDeleteModal, setOpenDeleteModal] = useState(false)
  const [deleteRow, setDeleteRow] = useState<StaticRouteItem | null>(null);


  // Mutation API call for deleting the static route.
  const deleteStaticRouteMutation = useMutation({
    mutationFn: deleteStaticRoutes,
    onSuccess: () => {
      showToast("Static route deleted successfully", "success");
      queryClient.invalidateQueries({ queryKey: ["staticRoutes"] });
    },
    onError: (error: Error) => {
      showToast(`Failed to delete static route: ${error.message}`, "error");
    },
  });

  const handleEdit = (row: StaticRouteItem) => {
    const navPath = `/static-routes/create-${
      row.ip_type === "ipv4" ? "IPv4" : "IPv6"
    }`;
    navigate(navPath, { state: { row } });
  };

  const handleView = (row: StaticRouteItem) => {
    const navPath = `/static-routes/create-${
      row.ip_type === "ipv4" ? "IPv4" : "IPv6"
    }`;
    navigate(navPath, { state: { row, view: true } });
  };

  const handleDelete = () => {
    if(deleteRow === null) return
    deleteStaticRouteMutation.mutate({
      destination: deleteRow.destination,
      interfaceIndex: deleteRow.interfaceLink.interfaceIndex,
      metric: deleteRow.metric,
      nextHop: deleteRow.nextHop,
      ipType: deleteRow.ip_type,
    });
    setOpenDeleteModal(false)
  };

  const columns: GridColDef[] = [
    { field: "destination", headerName: "Destination", flex: 1 },
    { field: "nextHop", headerName: "Next Hop IP", flex: 1 },
    { 
      field: "interfaceLink.displayName", 
      headerName: "Destination Interface", 
      flex: 1, 
      renderCell:(params)=>{
        return params.row.interfaceLink.displayName
      }
    },
        { field: "metric", headerName: "Metric", flex: 1 },
    {
      field: "actions",
      headerName: "",
      flex: 1,
      renderCell: (params) => (
        <Box sx={{ display: "flex", gap: "8px", justifyContent: "flex-end", paddingTop: "8px" }}>
          <Box onClick={() => handleEdit(params.row)} sx={{ cursor: "pointer" }}>
            <SvgComponent icon="edit" style={{ fill: "#344054", opacity: "0.7" }} />
          </Box>
          <Box onClick={() => handleView(params.row)} sx={{ cursor: "pointer" }}>
            <SvgComponent icon="visibility" style={{ fill: "#344054", opacity: "0.7" }} />
          </Box>
          <Box onClick={() => {
            setDeleteRow(params.row)
            setOpenDeleteModal(true)
          }} sx={{ cursor: "pointer" }}>
            <SvgComponent icon="delete" style={{ fill: "#344054", opacity: "0.7" }} />
          </Box>
        </Box>
      ),
    },
  ];

  return (
    <Box
      sx={{
        width: "100%",
        height: "100%",
        borderRadius: "0px 0px 8px 8px",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      <Box
        sx={{
          width: "100%",
          height: "100%",
          borderRadius: "0px 0px 8px 8px",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        <DataGrid
          columns={columns}
          rows={tableData}
          disableRowSelectionOnClick
          getRowId={(row) => row.id}
          checkboxSelection={false}
          columnHeaderHeight={42}
          rowSpacingType="margin"
          hideFooter={true}
          disableColumnMenu={true}
          disableColumnSorting={true}
          disableColumnResize={true}
          getRowClassName={() => "row-hover"}
          getRowSpacing={(params) => ({
            top: 0,
            bottom: 2,
          })}
          sx={{
            outline: "none",
            border: "none",
            "& .MuiDataGrid-columnHeader": {
            },
            "& .MuiDataGrid-cell:focus, & .MuiDataGrid-cell:focus-within": {
              outline: "none",
              border: "none",
            },
            "& .MuiDataGrid-cell:focus-within": {
              outline: "none",
              border: "none",
            },
            "& .MuiDataGrid-row": {
              boxShadow: theme.customShadows.md,
              backgroundColor: "background.paper",
              borderRadius: "8px",
              overflow: "hidden",
              transition: 'all 250ms ease',
              zIndex: 0,
            },
          }}
        />
      </Box>
      <ConfirmModal
        open={openDeleteModal}
        handleModalClose={() => {
          setOpenDeleteModal(false)
        }}
        handleOperation={handleDelete}
        btnTitle="Delete"
        btnColor="error"
        color="error"
        outlineColor="divider"
        headerTitle={`Sure you want to delete ? ${deleteRow?.destination}`}
        btnIcon="delete"
        // headerSubText="Make sure that no traffic is running in the Interface."
      />
    </Box>
  );
};

export default IPTable;