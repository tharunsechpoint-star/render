import {
  alpha,
  Box,
  IconButton,
  Paper,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import { useToast } from "../../components/snackBar/SnackBarComponent";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getAllSubscribers, deleteSubscriber } from "./subscriberService";
import type { Subscriber } from "./subscriberInterfaces";
import { useState, useEffect } from "react";
import type { ChangeEvent } from "react";
import SvgComponent from "../../components/SvgComponent";
import type { GridColDef, GridRenderCellParams, GridTreeNodeWithRender } from "@mui/x-data-grid";

import HeaderBtn from "../../components/header/HeaderBtn";
import SearchInputs from "../../components/SearchInputs";
import EmptyPage from "../../components/EmptyPage";
import CommonDataGridTable from "../../components/CommonDataGridTable";
import { Main } from "../../components/buttons/drawer/InnerDrawer";
import { useTheme } from "@mui/material";
import { ThemeContext } from "@emotion/react";
import CreateOrEditSubscriber from "./CreateOrEditSubscriber";
import ViewSubscriberIPs from "./ViewSubscriberIPs";
import ConfirmModal from "../../components/ConfirmModal";
import AppDrawer from "../../components/AppDrawer";
import { useCcsConfig } from "../../hooks/useCcsConfig";
import ViewSubscriberDetails from "./ViewSubscriberDetails";
import { useNavigate, Outlet, useLocation, Link } from "react-router-dom";

// Interface for SubscriberData to match the expected format in CreateOrEditSubscriber
export interface SubscriberData {
  name: string;
  country: string;
  subscriberId: string;
  subscriberIps: { ipaddress: string[]; ipType: "ipv4" | "ipv6" }[];
}

const SubscribersList = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(30);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedSubscriber, setSelectedSubscriber] =
    useState<SubscriberData | null>(null);
  const [viewIPsDialogOpen, setViewIPsDialogOpen] = useState(false);
  const [subscriberDetails, setSubscriberDetails] = useState<Subscriber | null>(
    null
  );
  const [subscriberDetailsDialogOpen, setSubscriberDetailsDialogOpen] =
    useState(false);
  const [selectedSubscriberForIPs, setSelectedSubscriberForIPs] =
    useState<SubscriberData | null>(null);
  // Track selected rows for delete/download functionality
  const [selectedRows, setSelectedRows] = useState<string[]>([]);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  // State to store total count of subscribers from API
  const [totalSubscriberCount, setTotalSubscriberCount] = useState<number>(0);

  const {
    data: ccsConfig,
    isLoading: ccsLoading,
    isError: ccsError,
    error,
    refetch: refetchCcs,
  } = useCcsConfig();

  const {
    data: response,
    isLoading,
    error: subscriberError,
    isError,
  } = useQuery({
    queryKey: ["subscribers", searchQuery, page, rowsPerPage],
    queryFn: () => getAllSubscribers(searchQuery, page, rowsPerPage),
    retry: (failureCount, error) => {
      if (!navigator.onLine) return false;
      return failureCount < 1;
    },
  });

  // Extract subscribers data from response
  const subscribers = response?.data.subscribers || [];

  // Update total count when response changes
  useEffect(() => {
    if (response?.data?.length !== undefined) {
      setTotalSubscriberCount(response.data.length);
    }
  }, [response]);

  useEffect(() => {
    if (subscriberError) {
      console.error("Error fetching subscribers:", subscriberError);
    }
  }, [subscriberError]);

  // Function to handle opening the drawer for creating a new subscriber
  const handleAddSubscriber = () => {
    setIsEditMode(false);
    setSelectedSubscriber(null);
    setIsDrawerOpen(true);
  };

  // Function to transform Subscriber to SubscriberData format
  const transformToSubscriberData = (
    subscriber: Subscriber
  ): SubscriberData => {
    return {
      name: subscriber.name,
      country: subscriber.country,
      subscriberId: subscriber.subscriberId,
      subscriberIps: subscriber.subscriberIps.map((ip) => ({
        ipType: ip.ipType,
        ipaddress: ip.ipaddress, // Already an array of strings
      })),
    };
  };

  // Function to handle opening the drawer for editing an existing subscriber
  const handleEditSubscriber = (subscriber: Subscriber) => {
    setIsEditMode(true);
    setSelectedSubscriber(transformToSubscriberData(subscriber));
    setIsDrawerOpen(true);
  };

  // Function to handle closing the drawer
  const handleCloseDrawer = () => {
    setIsDrawerOpen(false);
  };

  // Function to handle viewing subscriber IPs
  const handleViewSubscriberIPs = (subscriber: Subscriber) => {
    setSelectedSubscriberForIPs(transformToSubscriberData(subscriber));
    setViewIPsDialogOpen(true);
  };
  // Function to handle viewing subscriber activity logs
  const handleViewSubscriberDetails = (subscriber: Subscriber) => {
    setSubscriberDetails(subscriber);
    setSubscriberDetailsDialogOpen(true);
  };

  // Function to handle closing the IPs drawer
  const handleCloseIPsDrawer = (status: boolean) => {
    setViewIPsDialogOpen(status);
  };

  // Function to handle successful submit (create/edit)
  const handleSuccess = () => {
    // Refetch subscribers data
    queryClient.invalidateQueries({ queryKey: ["subscribers"] });
  };

  // Function to handle deleting selected subscribers
  const handleDeleteSubscribers = async () => {
    try {
      // If there are selected rows, delete them all at once
      if (selectedRows.length > 0) {
        const response = await deleteSubscriber(selectedRows);

        // Show success message from API response
        if (response && response.message) {
          showToast(response.message, "success", 3000);
        } else {
          showToast("Subscribers deleted successfully", "success", 3000);
        }

        // Clear selection after successful deletion
        setSelectedRows([]);

        // Refresh the data
        queryClient.invalidateQueries({ queryKey: ["subscribers"] });
      }
    } catch (error) {
      console.error("Error deleting subscribers:", error);

      // Extract error message from API response
      try {
        const errorResponse = (error as any)?.response?.data;
        if (errorResponse?.message) {
          let errorMessage = errorResponse.message;

          // Check if there is additional data with affected IP addresses
          if (
            Array.isArray(errorResponse.data) &&
            errorResponse.data.length > 0
          ) {
            errorMessage += `: ${errorResponse.data.join(", ")}`;
          }

          showToast(errorMessage, "error", 5000);
        } else {
          showToast("Failed to delete subscribers", "error", 3000);
        }
      } catch (e) {
        showToast("Failed to delete subscribers", "error", 3000);
      }
    }
  };

  // Function to handle opening the delete confirmation modal
  const handleOpenDeleteModal = () => {
    setIsDeleteModalOpen(true);
  };

  // Function to handle closing the delete confirmation modal
  const handleCloseDeleteModal = () => {
    setIsDeleteModalOpen(false);
  };

  // Function to handle confirming the deletion
  const handleConfirmDelete = async () => {
    handleCloseDeleteModal();
    await handleDeleteSubscribers();
  };

  // Check if the subscriber can be deleted (has no DPI policy)
  const canDeleteSubscriber = (subscriberId: string): boolean => {
    const subscriber = subscribers.find(
      (sub) => sub.subscriberId === subscriberId
    );
    return subscriber ? subscriber.dpiPolicy === null : false;
  };

  // Handle row selection changes
  const handleSelectionChange = (newSelection: string[]) => {
    // Filter out subscribers with dpiPolicy not null
    const filteredSelection = newSelection.filter((id) => {
      const subscriber = subscribers.find((sub) => sub.subscriberId === id);
      return subscriber && subscriber.dpiPolicy === null;
    });
    setSelectedRows(filteredSelection);
  };

  const columns: GridColDef<Subscriber>[] = [
    {
      field: "subscriberId",
      headerName: "Subscriber ID",
      flex: 1,
      sortable: false, // Disable sorting
    },
    // {
    //   field: "name",
    //   headerName: "Subscriber Name",
    //   flex: 1,
    //   sortable: false, // Disable sorting
    // },
    {
      field: "ipv4Count",
      headerName: "IPv4",
      flex: 1,
      sortable: false, // Disable sorting
      renderCell: (params: GridRenderCellParams<Subscriber, any, any, GridTreeNodeWithRender>) => {
        return (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              width: "100%",
              height: "100%",
            }}
          >
            <Typography
              sx={{
                fontWeight: 400,
                color: theme.palette.info.main,
                textDecoration: "underline",
                cursor: "pointer",
              }}
              onClick={() => handleViewSubscriberIPs(params.row)}
            >
              {
                params.value
              }
            </Typography>
          </Box>
        );
      },
    },
    {
      field: "ipv6Count",
      headerName: "IPv6",
      flex: 1,
      sortable: false, // Disable sorting
      renderCell: (params: GridRenderCellParams<Subscriber, any, any, GridTreeNodeWithRender>) => {
        return (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              width: "100%",
              height: "100%",
            }}
          >
            <Typography
              sx={{
                fontWeight: 400,
                color: theme.palette.info.main,
                textDecoration: "underline",
                cursor: "pointer",
              }}
              onClick={() => handleViewSubscriberIPs(params.row)}
            >
              {
                params.value
              }
            </Typography>
          </Box>
        );
      },
    },
    {
      field: "location",
      headerName: "Location",
      flex: 1,
      sortable: false, // Disable sorting
      renderCell: (params: GridRenderCellParams<Subscriber, any, any, GridTreeNodeWithRender>) => params.row.country || "-",
    },
    // {
    //   field: "activity",
    //   headerName: "Activity",
    //   flex: 1,
    //   sortable: false,
    //   renderCell: (params: GridRenderCellParams<Subscriber, any, any, GridTreeNodeWithRender>) => {
    //     return (
    //       <Box
    //         sx={{
    //           display: "flex",
    //           alignItems: "center",
    //           width: "100%",
    //           height: "100%",
    //           gap: "4px",
    //         }}
    //       >
    //         <Box
    //           sx={{
    //             backgroundColor: "success.main",
    //             borderRadius: "50%",
    //             width: "12px",
    //             height: "12px",
    //           }}
    //         />
    //         <Link
    //           to={`/subscriber-list/activities/${params.row.subscriberId}`}
    //           style={{
    //             fontWeight: 500,
    //             color: theme.palette.info.main,
    //           }}
    //         >
    //           Activity Logs
    //         </Link>
    //       </Box>
    //     );
    //   },
    // },
    // {
    //   field: "actions",
    //   headerName: "",
    //   width: 150,
    //   sortable: false, // Disable sorting
    //   renderCell: (params: { row: Subscriber }) => (
    //     <Box sx={{ height: "100%", display: "flex", alignItems: "center" }}>
    //       <Stack direction="row" spacing={1}>
    //         <Tooltip title="View IPs">
    //           <IconButton
    //             size="small"
    //             onClick={() => handleViewSubscriberDetails(params.row)}
    //           >
    //             <SvgComponent
    //               icon="visibility"
    //               style={{
    //                 fill: "currentcolor",
    //                 width: "20px",
    //                 height: "20px",
    //               }}
    //             />
    //           </IconButton>
    //         </Tooltip>
    //         <Tooltip title="Edit">
    //           <IconButton
    //             size="small"
    //             onClick={() => handleEditSubscriber(params.row)}
    //             disabled={!!ccsConfig?.ccsStatus}
    //           >
    //             <SvgComponent
    //               icon="edit"
    //               style={{
    //                 fill: "currentcolor",
    //                 width: "20px",
    //                 height: "20px",
    //               }}
    //             />
    //           </IconButton>
    //         </Tooltip>
    //       </Stack>
    //     </Box>
    //   ),
    // },
  ];

  // Handle search input change
  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(event.target.value);
    setPage(0); // Reset to first page when search changes
  };

  // Handle page change
  const handlePageChange = (
    event: React.MouseEvent<HTMLButtonElement> | null,
    newPage: number
  ) => {
    setPage(newPage);
  };

  // Handle rows per page change
  const handleRowsPerPageChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0); // Reset to first page when rows per page changes
  };

  // Check if we're on a child route (activities)
  const isOnChildRoute = location.pathname.includes("/activities/");

  if (isOnChildRoute) {
    return <Outlet />;
  }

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
          elevation={0}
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
                Subscriber List
              </Typography>
            </Box>
          </Box>
          {/* <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
            }}
          >
            <HeaderBtn
              title="Add Subscriber"
              icon="add"
              color={"primary"}
              handleOnclick={handleAddSubscriber}
              disabled={!!ccsConfig?.ccsStatus}
            />
          </Box> */}
        </Paper>
        <Stack sx={{ flex: 1, gap: "8px",overflowY:"auto" }}>
          <Box sx={{ padding: "3px 6px" }}>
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
                  placeholder="Search Subscribers"
                  value={searchQuery}
                  handleSearch={handleSearchChange}
                  colorBlue
                  onClear={() => {
                    setSearchQuery("");
                    setPage(0);
                  }}
                />
              </Box>
              {/* <Tooltip
                title={
                  selectedRows.length === 0
                    ? "Select subscribers to delete"
                    : "Delete selected subscribers"
                }
              >
                <span>
                  <HeaderBtn
                    title="Delete"
                    icon="delete"
                    color={"primary"}
                    disabled={
                      selectedRows.length === 0 || !!ccsConfig?.ccsStatus
                    }
                    handleOnclick={handleOpenDeleteModal}
                  />
                </span>
              </Tooltip> */}
            </Paper>
          </Box>

          <Box
            sx={{
              flex: 1,
              overflowY:"auto"
            }}
          >
            <CommonDataGridTable
              rows={subscribers}
              columns={columns}
              loading={isLoading}
              tablePaginationProps={{
                page,
                count: totalSubscriberCount, // Use the total count from API
                onPageChange: handlePageChange,
                rowsPerPage: rowsPerPage,
                onRowsPerPageChange: handleRowsPerPageChange,
              }}
              checkboxSelection={false}
              getRowId={(row) => row?.subscriberId || ''}
              onRowSelectionModelChange={(newSelectionModel) => {
                handleSelectionChange(newSelectionModel as string[]);
              }}
              isRowSelectable={(params) => params.row.dpiPolicy === null}
              rowSelectionModel={selectedRows}
              slots={{
                noRowsOverlay: () => (
                  <EmptyPage
                    variant="other"
                    title="No Subscribers Found"
                    subTitle="Add subscribers to see them here"
                    buttonComponent={
                      <HeaderBtn
                        title="ADD SUBSCRIBER"
                        icon="add"
                        handleOnclick={handleAddSubscriber}
                        disabled={!!ccsConfig?.ccsStatus}
                      />
                    }
                  />
                ),
              }}
            />
          </Box>
        </Stack>
      </Main>

      {/* Add/Edit Subscriber Drawer */}
      <CreateOrEditSubscriber
        isDrawerOpen={isDrawerOpen}
        drawerTitle={isEditMode ? "Edit Subscriber" : "Add Subscriber"}
        changeDrawerStatus={handleCloseDrawer}
        existingSubscriber={selectedSubscriber}
        isEditMode={isEditMode}
        onSuccess={handleSuccess}
      />

      {/* View Subscriber IPs Drawer */}
      {selectedSubscriberForIPs && (
        <ViewSubscriberIPs
          isDrawerOpen={viewIPsDialogOpen}
          changeDrawerStatus={handleCloseIPsDrawer}
          subscriber={selectedSubscriberForIPs}
        />
      )}
      {/* View Subscriber Details Drawer */}
      {subscriberDetails && (
        <ViewSubscriberDetails
          isDrawerOpen={subscriberDetailsDialogOpen}
          changeDrawerStatus={() => setSubscriberDetailsDialogOpen(false)}
          subscriber={subscriberDetails}
        />
      )}
      <ConfirmModal
        open={isDeleteModalOpen}
        handleModalClose={handleCloseDeleteModal}
        handleOperation={handleConfirmDelete}
        btnTitle="Delete"
        btnColor="error"
        color="red"
        outlineColor="red"
        headerTitle="Confirm Deletion"
        headerSubText="Are you sure you want to delete the selected subscriber(s)? Note: Subscribers with DPI policies cannot be deleted."
      />
    </>
  );
};

export default SubscribersList;
