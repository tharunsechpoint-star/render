import {
  alpha,
  Box,
  IconButton,
  Paper,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import ConfirmModal from "../../../components/ConfirmModal";
import { keepPreviousData, useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import type { ChangeEvent } from "react";
import SvgComponent from "../../../components/SvgComponent";
import type { GridColDef } from "@mui/x-data-grid";
import SearchInputs from "../../../components/SearchInputs";
import CommonDataGridTable from "../../../components/CommonDataGridTable";
import { Main } from "../../../components/buttons/drawer/InnerDrawer";
import { useTheme } from "@mui/material";
import AppDrawer from "../../../components/AppDrawer";
import { getBridges, deleteBridge } from "./bridgeService";
import type { Bridge, BridgeListResponse } from "./bridgeInterfaces";
import HeaderBtn from "../../../components/header/HeaderBtn";
import ViewBridge from "./ViewBridge";
import CreateorEditBridge from "./CreateorEditBridge";
  
  const BridgeList = () => {
    const theme = useTheme();
    const queryClient = useQueryClient();
    const [searchQuery, setSearchQuery] = useState("");
    const [isViewDrawerOpen, setIsViewDrawerOpen] = useState(false);
    const [isCreateEditDialogOpen, setIsCreateEditDialogOpen] = useState(false);
    const [selectedBridge, setSelectedBridge] = useState<Bridge | null>(null);
    const [selectedRows, setSelectedRows] = useState<string[]>([]);
    const [editMode, setEditMode] = useState(false);
    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
    const [bridgeToDelete, setBridgeToDelete] = useState<Bridge | null>(null);
    const [lastBridgeId, setLastBridgeId] = useState<number>(0)

    const {
      data: bridges = [],
      isLoading,
      error: bridgeError,
      isError,
    } = useQuery<BridgeListResponse, Error, Bridge[]>({
      queryKey: ["bridges"],
      queryFn: getBridges,
      select: (response) => response.data,
      retry: (failureCount, error) => {
        if (!navigator.onLine) return false;
        return failureCount < 1;
      },
      refetchInterval: 10000,
      placeholderData: keepPreviousData,
    });
  
    useEffect(() => {
      if (bridgeError) {
        console.error("Error fetching bridges:", bridgeError);
      }
    }, [bridgeError]);

    useEffect(()=>
    {
      console.log(bridges)
      const bridgeLen = bridges.length
      if(bridgeLen > 0){
        setLastBridgeId(bridges[bridgeLen-1].bridgeId)
      }
     
    },
    [bridges])
  
    const handleViewBridge = (bridge: Bridge) => {
      setIsViewDrawerOpen(true);
      setSelectedBridge(bridge);
    };
  
    const handleCloseViewDrawer = () => {
      setIsViewDrawerOpen(false);
      setSelectedBridge(null);
    };
  
    const handleSuccess = () => {
      queryClient.invalidateQueries({ queryKey: ["bridges"] });
      if(isViewDrawerOpen) {
        handleCloseViewDrawer();
      }
    };

    const handleAddBridge = () => {
      setEditMode(false);
      setSelectedBridge(null);
      setIsCreateEditDialogOpen(true);
    };

    const handleEditBridge = (bridge: Bridge) => {
      setEditMode(true);
      setSelectedBridge(bridge);
      setIsCreateEditDialogOpen(true);
    };

    const handleCloseCreateEditDialog = () => {
      setIsCreateEditDialogOpen(false);
      setSelectedBridge(null);
      setEditMode(false);
    };
    
    // Delete bridge mutation
    const deleteBridgeMutation = useMutation({
      mutationFn: deleteBridge,
      onSuccess: (response) => {
        queryClient.invalidateQueries({ queryKey: ["bridges"] });
        setDeleteConfirmOpen(false);
        setBridgeToDelete(null);
      },
      onError: (error: Error) => {
        console.error("Error deleting bridge:", error);
      }
    });

    // Open delete confirmation dialog
    const handleDeleteBridge = (bridge: Bridge) => {
      setBridgeToDelete(bridge);
      setDeleteConfirmOpen(true);
    };

    // Close delete confirmation dialog
    const handleCloseDeleteDialog = () => {
      setDeleteConfirmOpen(false);
      setBridgeToDelete(null);
    };

    // Confirm and execute bridge deletion
    const confirmDeleteBridge = () => {
      if (bridgeToDelete) {
        deleteBridgeMutation.mutate(bridgeToDelete);
      }
    };
  

    
    const handleSelectionChange = (selectedIds: string[]) => {
      const selectedNames = bridges
        .filter(bridge => selectedIds.includes(bridge.id.toString()))
        .map(bridge => bridge.name);
      setSelectedRows(selectedNames);
    };
  // Define columns for bridge list
  const columns: GridColDef<Bridge>[] = [
    {
      field: "bridgeId",
      headerName: "Bridge ID",
      flex: 1,
    },
    {
      field: "name",
      headerName: "Bridge Name",
      flex: 1,
    },
    {
      field: "interfaces",
      headerName: "Interfaces",
      flex: 1,
      renderCell: (params: { row: Bridge }) => params.row.interfaces.length,
    },
      {
        field: "actions",
        headerName: "",
        width: 150,
        renderCell: (params: { row: Bridge }) => (
          <Box sx={{ height: "100%", display: "flex", alignItems: "center" }}>
            <Stack direction="row" spacing={1}>
              <Tooltip
                title="View Bridge"
              >
                <IconButton size="small" onClick={() => handleViewBridge(params.row)}>
                  <SvgComponent icon="visibility" style={{ fill: "currentcolor" }}/>
                </IconButton>
              </Tooltip>
              <Tooltip title="Edit">
                <IconButton
                  size="small"
                  onClick={() => handleEditBridge(params.row)}
                >
                  <SvgComponent icon="edit" style={{ fill: "currentcolor" }}/>
                </IconButton>
              </Tooltip>
              
              <Tooltip title="Delete">
                <IconButton
                  size="small"
                  onClick={() => handleDeleteBridge(params.row)}
                >
                  <SvgComponent icon="delete" style={{ fill: "currentcolor" }}/>
                </IconButton>
              </Tooltip>
            </Stack>
          </Box>
        ),
      },
    ];
  
    return (
      <>
        <Main
          open={true}
          sx={{
            flex: 1,
            height: "100%",
            width: "100%",
            backgroundColor: "background.contentBgColor",
            display: "flex",
            flexDirection: "column",
            // border: `5px solid ${theme.palette.background.paper}`,
            overflowX: "auto",
            overflowY: "hidden",
          }}
        >
          <Paper
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "10px 14px",
              borderRadius: 0,
              boxShadow: theme.customShadows.sm,
              marginBottom: "3px",
            }}
          >
            <Box>
              <Box sx={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <Box
                  sx={{
                    borderRadius: "50%",
                    width: "36px",
                    height: "36px",
                    backgroundColor: alpha("#00BCD4", 0.16),
                    color: "#00BCD4",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <SvgComponent icon="folder" style={{ fill: "currentcolor" }} />
                </Box>
                <Typography
                  variant={"h5"}
                  sx={{
                    fontWeight: 600,
                    fontFamily: "Montserrat",
                    fontSize: "20px",
                    textTransform: "capitalize",
                  }}
                >
                  Interface-Bridge
                </Typography>
              </Box>
            </Box>
            <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
            }}
          >
            <HeaderBtn
              title="Create Bridge"
              icon="add"
              color={"primary"}
              handleOnclick={handleAddBridge}
            />
          </Box>
          </Paper>
          <Stack sx={{ flex: 1, padding: "3px 6px", height: "100%", overflowY: "auto"}}>  
            <Box
              sx={{
                flex: 1,
                overflow: "auto"
              }}
            >
              <CommonDataGridTable
                rows={bridges}
                columns={columns}
                loading={isLoading}
                showPagination={false}
                getRowId={(row) => row.id.toString()}
              />
            </Box>
          </Stack>
        </Main>
  
        <AppDrawer
          drawerOpen={isViewDrawerOpen}
          smallerWidth
          handleDrawerClose={handleCloseViewDrawer}
          title={selectedBridge?.name || "Bridge Details"}
          content={<ViewBridge bridge={selectedBridge} />}
        />

        <AppDrawer
          drawerOpen={isCreateEditDialogOpen}
          biggerWidth
          handleDrawerClose={handleCloseCreateEditDialog}
          title={selectedBridge?.name || "Create or Edit Bridge"}
          content={<CreateorEditBridge
            isOpen={isCreateEditDialogOpen}
            onClose={handleCloseCreateEditDialog}
            onSuccess={handleSuccess}
            editBridge={editMode ? selectedBridge : null}
            lastBridgeId={lastBridgeId}
          />}
        />

        {/* Delete Confirmation Dialog */}
        <ConfirmModal
          open={deleteConfirmOpen}
          handleModalClose={handleCloseDeleteDialog}
          handleOperation={confirmDeleteBridge}
          btnTitle="Delete"
          btnColor="error.main"
          color="error"
          outlineColor="divider"
          headerTitle="Delete Bridge"
          headerSubText="Are you sure you want to delete this bridge? This action cannot be undone."
          btnIcon="delete"
          deleteItemName={bridgeToDelete?.name}
        />
      </>
    );
  };
  
  export default BridgeList;
  