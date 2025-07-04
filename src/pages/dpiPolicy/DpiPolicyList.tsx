import {
  alpha,
  Box,
  Button,
  IconButton,
  Paper,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import { useToast } from "../../components/snackBar/SnackBarComponent";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getAllDpiPolicies, deleteDpiPolicy } from "./dpiPolicyService";
import ConfirmModal from "../../components/ConfirmModal";
import type { DpiPolicy } from "./dpiPolicyInterfaces";
import { useState, useEffect } from "react";
import type { ChangeEvent } from "react";
import { useNavigate } from "react-router-dom";
import SvgComponent from "../../components/SvgComponent";
import type { GridColDef } from "@mui/x-data-grid";

import HeaderBtn from "../../components/header/HeaderBtn";
import SearchInputs from "../../components/SearchInputs";
import EmptyPage from "../../components/EmptyPage";
import CommonDataGridTable from "../../components/CommonDataGridTable";
import { Main } from "../../components/buttons/drawer/InnerDrawer";
import { useTheme } from "@mui/material";
import { ThemeContext } from "@emotion/react";
import AppDrawer from "../../components/AppDrawer";
import ViewDpiPolicy from "./ViewDpiPolicy";

const DpiPolicyList = () => {
  const theme = useTheme();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(12);
  const [isViewDrawerOpen, setIsViewDrawerOpen] = useState(false);
  const [selectedDpiPolicy, setSelectedDpiPolicy] = useState<DpiPolicy | null>(
    null
  );
  const [selectedRows, setSelectedRows] = useState<string[]>([]);

  // State for delete confirmation modal
  const [openDeleteConfirm, setOpenDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [debounceSearchDpi, setDebounceSearchDpi] = useState<string>("");

  const {
    data: dpiPolicies = [],
    isLoading,
    error: dpiPolicyError,
    isError,
  } = useQuery<{ message: string; data: DpiPolicy[] }, Error, DpiPolicy[]>({
    queryKey: ["dpiPolicies", debounceSearchDpi],
    queryFn: () => getAllDpiPolicies(debounceSearchDpi),
    select: (response) => response.data,
    retry: (failureCount, error) => {
      if (!navigator.onLine) return false;
      return failureCount < 1;
    },
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebounceSearchDpi(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    if (dpiPolicyError) {
      console.error("Error fetching DPI policies:", dpiPolicyError);
    }
  }, [dpiPolicyError]);

  const handleAddDpiPolicy = () => {
    navigate('/dpi-policy/create');
  };

  const handleEditDpiPolicy = (dpiPolicy: DpiPolicy) => {
    navigate(`/dpi-policy/edit/${dpiPolicy.name}`);
  };

  const handleViewDpiPolicy = (dpiPolicy: DpiPolicy) => {
    setIsViewDrawerOpen(true);
    setSelectedDpiPolicy(dpiPolicy);
  };

  const handleCloseViewDrawer = () => {
    setIsViewDrawerOpen(false);
    setSelectedDpiPolicy(null);
  };

  const handleSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ["dpiPolicies"] });
    if (isViewDrawerOpen) {
      handleCloseViewDrawer();
    }
  };

  const toggleView = () => {
    // Navigate to the devices page
    navigate("/dpi-policy/devices");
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
  const handleDeleteDpiPolicies = async () => {
    try {
      if (selectedRows.length > 0) {
        setIsDeleting(true);

        // Use the updated deleteDpiPolicy function which accepts an array of names
        // This will make a single API call instead of multiple calls
        const response = await deleteDpiPolicy(selectedRows);

        setSelectedRows([]);
        queryClient.invalidateQueries({ queryKey: ["dpiPolicies"] });
        setOpenDeleteConfirm(false);
        
        // Show success message
        showToast(response.message || "DPI policies deleted successfully", "success", 3000);
      }
    } catch (error) {
      console.error("Error deleting DPI policy:", error);
      
      // Close the modal even on error
      setOpenDeleteConfirm(false);
      
      // Show error message in snackbar
      let errorMessage = "Failed to delete DPI policies";
      
      // Safely extract error message from response
      if (error && (error as any).response) {
        const responseData = (error as any).response.data;
        if (responseData) {
          if (typeof responseData.message === 'string') {
            errorMessage = responseData.message;
          } else if (responseData.message && typeof responseData.message === 'object') {
            // If message is an object, stringify it
            errorMessage = JSON.stringify(responseData.message);
          }
        }
      }
      
      showToast(errorMessage, "error", 3000);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSelectionChange = (selectedIds: string[]) => {
    const selectedNames = dpiPolicies
      .filter((policy) => selectedIds.includes(policy.id.toString()))
      .map((policy) => policy.name);
    setSelectedRows(selectedNames);
  };
  const columns: GridColDef<DpiPolicy>[] = [
    {
      field: "name",
      headerName: "Policy Name",
      flex: 1,
    },
    {
      field: "subscribers",
      headerName: "Subscriber List",
      flex: 1,
      renderCell: (params: { row: DpiPolicy }) =>
        params.row.subscriberCount || 0,
    },
    {
      field: "profile.name",
      headerName: "Profile",
      flex: 1,
      renderCell: (params: { row: DpiPolicy }) => {
        return (
          <Box sx = {{
            display: "flex",
            width: "100%",
            height: "100%",
            alignItems: "center",
            justifyContent: "center",
          }}>
            <Typography sx={{
              color: params?.row?.profile?.name === "SHUNTING" ? "#26C6DA" : "#717171",
              fontWeight: 500,
              fontFamily: "Inter",
              fontSize: "14px",
              textTransform: "capitalize",
            }}>{params?.row?.profile?.name}</Typography>
          </Box>);
      },
    },
    {
      field: "appGroupPolicy",
      headerName: "App Group",
      flex: 1,
      renderCell: (params: { row: DpiPolicy }) =>
        params.row?.appGroupBlocksCount || 0, // Placeholder, adjust as needed
    },
    {
      field: "basePlanPolicy",
      headerName: "Basic Policy",
      flex: 1,
      renderCell: (params: { row: DpiPolicy }) =>
        params.row?.basePlanPolicy?.name || "---",
    },
    {
      field: "appGroupDpiPolicies",
      headerName: "App group Policy",
      flex: 1,
      renderCell: (params: { row: DpiPolicy }) =>
        params.row.appGroupDpiPolicyCount || 0, // Placeholder, adjust as needed
    },
    {
      field: "updatedAt",
      headerName: "Modified Time",
      flex: 1,
      renderCell: (params: { row: DpiPolicy }) => params.row.updatedAt, // Placeholder, adjust as needed
    },
    {
      field: "scheduledStatus",
      headerName: "Scheduled Status",
      flex: 1,
      renderCell: (params: { row: DpiPolicy }) => "---", // Placeholder, adjust as needed
    },
    {
      field: "actions",
      headerName: "",
      width: 100,
      renderCell: (params: { row: DpiPolicy }) => (
        <Box sx={{ height: "100%", display: "flex", alignItems: "center" }}>
          <Stack direction="row" spacing={1}>
            <Tooltip title="View DPI Policy">
              <IconButton
                size="small"
                onClick={() => handleViewDpiPolicy(params.row)}
                sx={{ color: "text.secondary" }}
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
                onClick={() => handleEditDpiPolicy(params.row)}
                sx={{ color: "text.secondary" }}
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
          border: `5px solid ${theme.palette.background.paper}`,
          overflowX: "auto",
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
                DPI Policy
              </Typography>
            </Box>
          </Box>
          {dpiPolicies?.length > 0 && (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
              }}
            >
              <HeaderBtn
                title="Create DPI Policy"
                icon="add"
                color={"primary"}
                handleOnclick={handleAddDpiPolicy}
              />
            </Box>
          )}
        </Paper>
        <Stack sx={{ flex: 1, gap: "6px" }}>
          <Box
            sx={{
              padding: "3px 6px",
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
                boxShadow: theme.customShadows.sm,
              }}
              elevation={0}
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
                title="Delete"
                icon="delete"
                color={"error"}
                disabled={selectedRows.length === 0 || isDeleting}
                handleOnclick={handleConfirmDelete}
              />
            </Paper>
          </Box>

          <Box
            sx={{
              flex: 1,
            }}
          >
            <CommonDataGridTable
              rows={dpiPolicies}
              columns={columns}
              loading={isLoading}
              showPagination={dpiPolicies?.length > 0}
              tablePaginationProps={{
                page,
                count: dpiPolicies.length,
                onPageChange: (event, newPage) => setPage(newPage),
                rowsPerPage: rowsPerPage,
                onRowsPerPageChange: (event) =>
                  setRowsPerPage(parseInt(event.target.value, 10)),
              }}
              checkboxSelection
              getRowId={(row) => row.id.toString()}
              onRowSelectionModelChange={(newSelectionModel) => {
                handleSelectionChange(newSelectionModel as string[]);
              }}
              isRowSelectable={(params) => {
                // Disable checkbox for SHUNTING policy
                return !(params.row?.name === "SHUNTING Policy");
              }}
              rowSelectionModel={selectedRows.map(
                (name) =>
                  dpiPolicies
                    .find((policy) => policy.name === name)
                    ?.id.toString() || ""
              )}
              isOnlyShuntingPolicy={dpiPolicies?.length === 1 && dpiPolicies[0].name === "SHUNTING Policy"}
              slots={{
                noRowsOverlay: () => (
                  <EmptyPage
                    variant="other"
                    title="No DPI Policies Found"
                    subTitle="Add DPI policies to see them here"
                    buttonComponent={
                      <HeaderBtn
                        title="ADD DPI POLICY"
                        icon="add"
                        handleOnclick={handleAddDpiPolicy}
                      />
                    }
                  />
                )
              }}
            />
          </Box>
        </Stack>
      </Main>

      {/* Create/Edit DPI Policy moved to separate routes */}

      <AppDrawer
        drawerOpen={isViewDrawerOpen}
        biggerWidth
        handleDrawerClose={handleCloseViewDrawer}
        title={selectedDpiPolicy?.name || ""}
        content={<ViewDpiPolicy name={selectedDpiPolicy?.name || ""} />}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        open={openDeleteConfirm}
        handleModalClose={handleCloseDeleteConfirm}
        handleOperation={handleDeleteDpiPolicies}
        btnTitle="Delete"
        color="error"
        headerTitle={`Delete DPI ${selectedRows.length > 1 ? "Policies" : "Policy"
          }`}
        headerSubText={`Are you sure you want to delete ${selectedRows.length > 1 ? "these" : "this"
          } DPI ${selectedRows.length > 1 ? "policies" : "policy"
          }? This action cannot be undone.`}
        apiLoading={isDeleting}
        progressColor={theme.palette.error.main}
        btnIcon="delete"
        deleteItemName={selectedRows.length === 1 ? selectedRows[0] : undefined}
      />
    </>
  );
};

export default DpiPolicyList;
