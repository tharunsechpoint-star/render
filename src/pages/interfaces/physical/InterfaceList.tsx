import {
  alpha,
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  IconButton,
  Menu,
  MenuItem,
  Paper,
  Stack,
  Switch,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import ConfirmModal from "../../../components/ConfirmModal";
import type { Interface, InterfaceListResponse } from "./interfaceInterfaces";
import { useState, useEffect } from "react";
import type { ChangeEvent } from "react";
import SvgComponent from "../../../components/SvgComponent";
import type { GridColDef } from "@mui/x-data-grid";

import HeaderBtn from "../../../components/header/HeaderBtn";
import SearchInputs from "../../../components/SearchInputs";
import EmptyPage from "../../../components/EmptyPage";
import CommonDataGridTable from "../../../components/CommonDataGridTable";
import { Main } from "../../../components/buttons/drawer/InnerDrawer";
import { useTheme } from "@mui/material";
import AppDrawer from "../../../components/AppDrawer";
import {
  getInterfaces,
  liveInterface,
  updateInterfaceAdminState,
} from "./physicalInterfaceService";
import ViewPhysical from "./ViewPhysical";
import EditInterface from "./EditInterface";
import { useToast } from "../../../components/snackBar/SnackBarComponent";

const InterfacesList = () => {
  const theme = useTheme();
    const { showToast } = useToast();
  
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(12);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isViewDrawerOpen, setIsViewDrawerOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedInterface, setSelectedInterface] = useState<Interface | null>(
    null
  );
  const [filteredInterfaces, setFilteredInterfaces] = useState<Interface[]>([]);

  const [selectedRows, setSelectedRows] = useState<string[]>([]);
  const [openDrawer, setOpenDrawer] = useState<boolean>(false);

  // State for delete confirmation modal
  const [openDeleteConfirm, setOpenDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // State for column filter
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [visibleColumns, setVisibleColumns] = useState<string[]>([]);

  // State for admin toggle modal.
  const [openConfirmAdminModal, setOpenConfirmAdminModal] = useState(false);
  const [updateAdminStateInteface, setUpdateAdminStateInteface] = useState<
    Interface
  >();

  const {
    data: interfaces = [],
    isLoading,
    error: interfaceError,
    isError,
  } = useQuery<InterfaceListResponse, Error, Interface[]>({
    queryKey: ["interfaces"],
    queryFn: getInterfaces,
    select: (response) => response.data,
    retry: (failureCount, error) => {
      if (!navigator.onLine) return false;
      return failureCount < 1;
    },
    refetchInterval: 10000,
    placeholderData: keepPreviousData,
  });


  // const filteredInterfaces = interfaces.filter((interfaceItem) => {
  //   return interfaceItem.name.toLowerCase().includes(searchQuery.toLowerCase());
  // });

  
  // Initialize visible columns on component mount
  useEffect(() => {
    // Initially show all columns
    const initialColumns = allColumns
      .filter(
        (col) => col.field !== "ipv6Address" && col.field !== "ipdrEnable"
      )
      .map((col) => col.field);
    setVisibleColumns(initialColumns);
  }, []);

  useEffect(() => {
    if (interfaces.length > 0) {
      setFilteredInterfaces(
        interfaces.filter((item) =>
          item.name.toLowerCase().includes(searchQuery.toLowerCase())
        )
      );
    }
  }, [interfaces, searchQuery]);
  

  const handleAddInterface = () => {
    setIsEditMode(false);
    setSelectedInterface(null);
    setIsDrawerOpen(true);
  };

  const handleEditInterface = (interfaceItem: Interface) => {
    setIsEditMode(true);
    setSelectedInterface(interfaceItem);
    setIsDrawerOpen(true);
  };

  const handleViewInterface = (interfaceItem: Interface) => {
    setIsViewDrawerOpen(true);
    setSelectedInterface(interfaceItem);
  };

  const handleCloseDrawer = () => {
    setIsDrawerOpen(false);
    setSelectedInterface(null);
  };

  const handleCloseViewDrawer = () => {
    setIsViewDrawerOpen(false);
    setSelectedInterface(null);
  };

  const handleSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ["interfaces"] });
    if (isDrawerOpen) {
      handleCloseDrawer();
    } else if (isViewDrawerOpen) {
      handleCloseViewDrawer();
    }
  };

  // Open confirmation modal before deletion
  const handleConfirmDelete = () => {
    if (selectedRows.length > 0) {
      setOpenDeleteConfirm(true);
    }
  };

  // Close confirmation modal
  const handleCloseDeleteConfirm = () => {
    setOpenDeleteConfirm(false);
  };

  // Execute the actual deletion after confirmation
  const handleDeleteInterfaces = async () => {
    try {
      if (selectedRows.length > 0) {
        setIsDeleting(true);
        console.log("Deleting interfaces:", selectedRows);

        if (selectedRows.length > 1) {
          for (const interfaceName of selectedRows) {
            //   await deleteInterface(interfaceName);
          }
        } else {
          const interfaceName = selectedRows[0];
          // await deleteInterface(interfaceName);
        }

        setSelectedRows([]);
        queryClient.invalidateQueries({ queryKey: ["interfaces"] });
        setOpenDeleteConfirm(false);
      }
    } catch (error) {
      console.error("Error deleting interface:", error);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleAdminStateChange = (interfaceItem: Interface) => {
    setUpdateAdminStateInteface(interfaceItem);
    setOpenConfirmAdminModal(true);
  };

  const handleSelectionChange = (selectedIds: string[]) => {
    const selectedNames = interfaces
      .filter((interfaceItem) =>
        selectedIds.includes(interfaceItem.id.toString())
      )
      .map((interfaceItem) => interfaceItem.name);
    setSelectedRows(selectedNames);
  };

  // Column filter functions
  const handleFilterClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleFilterClose = () => {
    setAnchorEl(null);
  };

  const handleColumnToggle = (columnField: string) => {
    setVisibleColumns((prev) => {
      if (prev.includes(columnField)) {
        return prev.filter((field) => field !== columnField);
      } else {
        return [...prev, columnField];
      }
    });
  };

  // Select all columns
  const handleSelectAllColumns = () => {
    const allFields = allColumns.map((col) => col.field);
    setVisibleColumns(allFields);
  };

  // Deselect all columns except required ones
  const handleDeselectAllColumns = () => {
    // Keep at least name and actions columns visible
    setVisibleColumns(["name", "actions"]);
  };

  // Mutation API call for updating admin state.
  const updateInterfaceAdminStateMutation = useMutation({
    mutationFn: ({
      interfaceId,
      adminState,
    }: {
      interfaceId: number;
      adminState: "UP" | "DOWN";
    }) => updateInterfaceAdminState(interfaceId, adminState),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["interfaces"] });
      setOpenConfirmAdminModal(false);
    },
  });

  // Api call for syncying the interface with db.
  const handleLiveInterface = async () => {
    try {
      const liveInterfaceData = await liveInterface();
      queryClient.setQueryData<Interface[]>(["interfaces"], () => liveInterfaceData.data);
  
      setFilteredInterfaces(
        liveInterfaceData.data.filter((item) =>
          item.name.toLowerCase().includes(searchQuery.toLowerCase())
        )
      );
      showToast("Live update success", "success", 1000);
    } catch (error) {
      showToast("Live update failed", "error", 2000);
    }
  };
  
  // Define all available columns
  const allColumns: GridColDef<Interface>[] = [
    {
      field: "name",
      headerName: "Name",
      flex: 1,
      renderCell: (params: { row: Interface }) =>
        params.row.displayName || params.row.name,
    },
    {
      field: "ipv4Address",
      headerName: "IPv4",
      flex: 1,
      renderCell: (params: { row: Interface }) =>
        params.row.ipv4Address || "---",
    },
    {
      field: "ipv6Address",
      headerName: "IPv6",
      flex: 1,
      renderCell: (params: { row: Interface }) =>
        params.row.ipv6Address || "---",
    },
    {
      field: "adminState",
      headerName: "Admin State",
      flex: 1,
      renderCell: (params: { row: Interface }) => {
        return (
          <Box
            sx={{
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Switch
              checked={params.row.adminState}
              onChange={() => handleAdminStateChange(params.row)}
            />
          </Box>
        );
      },
    },
    {
      field: "linkState",
      headerName: "Link Status",
      flex: 1,
      renderCell: (params: { row: Interface }) => {
        const isUp = params.row.linkState;
        return (
          <Box
            sx={{
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <IconButton
              sx={{
                cursor: "default",
                color: isUp ? "#4CAF50" : "#F44336",
              }}
              size="small"
            >
              <SvgComponent icon="inputHdmi" style={{ fill: "currentcolor" }} />
            </IconButton>
          </Box>
        );
      },
    },
    {
      field: "portMode",
      headerName: "Port Mode",
      flex: 1,
    },
    {
      field: "datapathTag",
      headerName: "Tag",
      flex: 1,
      renderCell: (params: { row: Interface }) =>
        params.row.datapathTag || "---",
    },
    {
      field: "networkSpeed",
      headerName: "Network Speed",
      flex: 1,
      renderCell: (params: { row: Interface }) => {
        return params.row.networkSpeed
          ? `${params.row.networkSpeed}${params.row.networkSpeedType || "Mbps"}`
          : "---";
      },
    },
    {
      field: "linkSpeed",
      headerName: "Port Speed",
      flex: 1,
    },
    {
      field: "mtu",
      headerName: "MTU",
      flex: 1,
    },
    {
      field: "ipdrEnable",
      headerName: "IPDR Enable",
      flex: 1,
      renderCell: (params: { row: Interface }) =>
        params.row.ipdrEnable ? "Enabled" : "Disabled",
    },
    {
      field: "bridgeId",
      headerName: "Bridge ID",
      flex: 1,
      renderCell: (params: { row: Interface }) =>
        params.row.bridge?.bridgeId || "---",
    },
    {
      field: "actions",
      headerName: "",
      width: 100,
      renderCell: (params: { row: Interface }) => (
        <Box sx={{ height: "100%", display: "flex", alignItems: "center" }}>
          <Stack direction="row" spacing={1}>
            <Tooltip title="View Interface">
              <IconButton
                size="small"
                onClick={() => handleViewInterface(params.row)}
              >
                <SvgComponent
                  icon="visibility"
                  style={{ fill: "currentcolor" }}
                />
              </IconButton>
            </Tooltip>
            <Tooltip title="Edit">
              <IconButton
                size="small"
                onClick={() => handleEditInterface(params.row)}
              >
                <SvgComponent icon="edit" style={{ fill: "currentcolor" }} />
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
              variant="h5"
              sx={{
                fontWeight: 600,
                fontFamily: "Montserrat",
                fontSize: "20px",
                textTransform: "capitalize",
              }}
            >
              Interface-Physical
            </Typography>
          </Box>

          <Button
            variant="outlined"
            startIcon={<SvgComponent icon="sync" style={{ fill: "currentcolor" }} />}
            onClick={handleLiveInterface}
            sx={{
              fontWeight: "600",
              letterSpacing: "0.4px",
            }}
            color="primary"
          >
            Live
          </Button>
        </Paper>

        <Stack
          sx={{
            flex: 1,
            padding: "3px 6px",
            height: "100%",
            overflowY: "auto",
          }}
        >
          <Paper
            sx={{
              padding: "6px 16px",
              borderRadius: "8px",
              display: "flex",
              gap: "8px",
              alignItems: "center",
              zIndex: "2",
            }}
          >
            <Box sx={{ flex: 1 }}>
              <SearchInputs
                placeholder="Search..."
                value={searchQuery}
                handleSearch={(e: ChangeEvent<HTMLInputElement>) =>
                  setSearchQuery(e.target.value)
                }
                colorBlue
                onClear={() => setSearchQuery("")}
              />
            </Box>
            <HeaderBtn
              title="Filter Columns"
              icon="filter_list"
              color={"primary"}
              handleOnclick={handleFilterClick}
              buttonProps={{
                variant: "outlined",
              }}
            />
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleFilterClose}
              PaperProps={{
                sx: {
                  maxHeight: 300,
                  width: "250px",
                  padding: "8px",
                },
              }}
            >
              <Typography
                variant="subtitle2"
                sx={{ padding: "8px 16px", fontWeight: "bold" }}
              >
                Select Columns to Display
              </Typography>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  padding: "0 16px 8px",
                }}
              >
                <Typography
                  variant="caption"
                  sx={{
                    color: "primary.main",
                    cursor: "pointer",
                    fontWeight: 500,
                  }}
                  onClick={handleSelectAllColumns}
                >
                  Select All
                </Typography>
                <Typography
                  variant="caption"
                  sx={{
                    color: "text.secondary",
                    cursor: "pointer",
                    fontWeight: 500,
                  }}
                  onClick={handleDeselectAllColumns}
                >
                  Deselect All
                </Typography>
              </Box>
              {allColumns.map((column) => (
                <MenuItem key={column.field} dense sx={{ padding: "4px 16px" }}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={visibleColumns.includes(column.field)}
                        onChange={() => handleColumnToggle(column.field)}
                        size="small"
                      />
                    }
                    label={column.headerName?.toString() || column.field}
                    sx={{ width: "100%" }}
                  />
                </MenuItem>
              ))}
            </Menu>
          </Paper>

          <Box
            sx={{
              flex: 1,
              overflow: "auto",
            }}
          >
            <CommonDataGridTable
              rows={filteredInterfaces}
              columns={allColumns.filter((column) =>
                visibleColumns.includes(column.field)
              )}
              loading={isLoading}
              showPagination={false}
              getRowId={(row) => row.id.toString()}
              disableColumnResize={false}
            />
          </Box>
        </Stack>

        <ConfirmModal
          open={openConfirmAdminModal}
          handleModalClose={() => {
            setOpenConfirmAdminModal(false);
          }}
          handleOperation={() => {
            if (!updateAdminStateInteface) return;
            updateInterfaceAdminStateMutation.mutate({
              interfaceId: updateAdminStateInteface.id,
              adminState: updateAdminStateInteface.adminState ? "DOWN" : "UP",
            });
          }}
          btnTitle={
            updateAdminStateInteface?.adminState ? "Shut" : "Don't Shut"
          }
          btnColor="primary"
          color="primary"
          outlineColor="divider"
          headerTitle="Sure you want to change Admin State ?"
          headerSubText="Make sure that no traffic is running in the Interface."
        />
      </Main>

      <AppDrawer
        drawerOpen={isDrawerOpen}
        fullWidth
        handleDrawerClose={handleCloseDrawer}
        title={selectedInterface?.name}
        content={
          <EditInterface
            isEditMode={isEditMode}
            selectedInterface={selectedInterface}
            handleSuccess={handleSuccess}
          />
        }
      />

      <AppDrawer
        drawerOpen={isViewDrawerOpen}
        smallerWidth
        handleDrawerClose={handleCloseViewDrawer}
        title={
          selectedInterface?.displayName ||
          selectedInterface?.name ||
          "Interface Details"
        }
        content={<ViewPhysical interface={selectedInterface} />}
      />
    </>
  );
};

export default InterfacesList;
