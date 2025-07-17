import {
  alpha,
  Box,
  IconButton,
  Paper,
  Skeleton,
  Stack,
  Tooltip,
  Typography,
  useTheme,
} from "@mui/material";
import { useToast } from "../../components/snackBar/SnackBarComponent";
import { useCallback, useEffect, useState } from "react";
import type { ChangeEvent } from "react";
import EmptyPage from "../../components/EmptyPage";
import AppDrawer from "../../components/AppDrawer";
import CreateAppGroupRateLimit from "./CreateAppGroupRateLimit";
import type { GridColDef, GridInputRowSelectionModel } from "@mui/x-data-grid";
import { Main } from "../../components/buttons/drawer/InnerDrawer";
import SvgComponent from "../../components/SvgComponent";
import HeaderBtn from "../../components/header/HeaderBtn";
import SearchInputs from "../../components/SearchInputs";
import CommonDataGridTable from "../../components/CommonDataGridTable";
import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import {
  deleteAppGroupRateLimit,
  getAppGroupRateLimits,
  getSelectedAppGroupRateLimit,
} from "./appGroupRateLimitService";
import { debouncedState, getFormattedDate } from "../../common/helper/helper";
import type {
  deleteAppGroupRateLimitPayload,
  getAppGroupRateLimitType,
} from "./appGroupRateLimitInterface";
import { useNavigate, useLocation } from "react-router-dom";
import ConfirmModal from "../../components/ConfirmModal";
import { useSelectionManager } from "../../hooks/useSelectionManager";
import { useCcsConfig } from "../../hooks/useCcsConfig";
import SomethingWentWrong from "../../components/SomethingWentWrong";

type Props = {};

const AppGroupRateLimit = (props: Props) => {
  const theme = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [openCreateModal, setOpenCreateModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearchSubscriber, setDebouncedSearchSubscriber] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(30);
  const [openConfirmModal, setOpenConfirmModal] = useState(false);
  const [openDetailsModal, setOpenDetailsModal] = useState<{
    title: string;
    open: boolean;
    id: number;
  }>({
    title: "",
    open: false,
    id: 0,
  });
  const [apiFailed, setApiFailed] = useState(false);
   const {
      data: ccsConfig,
      isLoading: ccsLoading,
      isError: ccsError,
      refetch: refetchCcs,
      isSuccess: ccsSuccess,
    } = useCcsConfig();
  // Use custom selection hook for better performance
  const {
    selectedCount,
    setSelection,
    getSelectedArray,
    clearAll,
  } = useSelectionManager<string>();

  useEffect(() => {
    if (location.state?.id) {
      setOpenCreateModal(true);
    } else {
      setOpenCreateModal(false);
    }
  }, [location.state]);

  const { data, isLoading, isError, refetch,isSuccess } = useQuery({
    queryKey: ["appGroupRateLimit", debouncedSearchSubscriber],
    queryFn: () => getAppGroupRateLimits(debouncedSearchSubscriber),
    retry: false,
  });

  const allAppGroupRateLimit = data?.data || [];

  // Function to handle opening the drawer for editing an existing subscriber
  const handleEditSubscriber = (subscriber: getAppGroupRateLimitType) => {
    navigate(`/app-group-rate-limiting/${subscriber.id}`, {
      state: { id: subscriber.id },
    });
    setOpenCreateModal(true);
  };

  const column: GridColDef[] = [
    {
      field: "name",
      headerName: "PolicyName",
      flex: 1,
    },
    {
      field: "appGroupCount",
      headerName: "App Groups",
      flex: 1,
    },
    {
      field: "planPolicyName",
      headerName: "Rate Plan",
      flex: 1,
    },
    {
      field: "createdAt",
      headerName: "Created On",
      flex: 1,
      valueGetter: (value, row) => getFormattedDate(value),
    },
    {
      field: "action",
      headerName: "Action",
      headerAlign: "center",
      flex: 1,
      renderCell: (params: { row: any }) => (
        <Box sx={{ height: "100%", display: "flex", alignItems: "center" }}>
          <Stack
            direction="row"
            spacing={1}
            alignItems="center"
            justifyContent="center"
            sx={{ width: "100%" }}
          >
            <Tooltip title="View IPs">
              <IconButton
                size="small"
                onClick={() => {
                  setOpenDetailsModal({
                    title: params.row.name,
                    open: true,
                    id: params.row.id,
                  });
                }}
              >
                <SvgComponent
                  icon="visibility"
                  style={{
                    fill: "currentcolor",
                    width: "20px",
                    height: "20px",
                  }}
                />
              </IconButton>
            </Tooltip>
            <Tooltip title="Edit">
              <IconButton
                size="small"
                onClick={() => handleEditSubscriber(params.row)}
                disabled={!!ccsConfig?.ccsStatus}
              >
                <SvgComponent
                  icon="edit"
                  style={{
                    fill: "currentcolor",
                    width: "20px",
                    height: "20px",
                  }}
                />
              </IconButton>
            </Tooltip>
          </Stack>
        </Box>
      ),
    },
  ];

  const {
    mutate: deleteMutation,
    isPending: deleteLoading,
    isError: deleteError,
    error: deleteErrorData,
  } = useMutation({
    mutationFn: (payload: deleteAppGroupRateLimitPayload) =>
      deleteAppGroupRateLimit(payload),
    onSuccess: (data) => {
      showToast(
        data.message || "App Group Rate Limit deleted successfully",
        "success"
      );
      setOpenConfirmModal(false);
      clearAll();
      refetch();
    },
    onError: (error: any) => {
      showToast(error.response.data.message || "Something went wrong", "error");
    },
  });

  const handleDelete = () => {
    const isAllSelected =
      getSelectedArray().length === allAppGroupRateLimit.length;
    deleteMutation({
      ids: isAllSelected ? [] : getSelectedArray().map(Number),
      selectAll: isAllSelected,
    });
  };

  // Optimized selection handler using custom hook
  const handleSelectionChange = useCallback(
    (newSelectionModel: string[]) => {
      setSelection(newSelectionModel);
    },
    [setSelection]
  );

  // Handle search input change
  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(event.target.value);
    debouncedState(event.target.value, setDebouncedSearchSubscriber);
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

  const handleSuccess = () => {
    setOpenCreateModal(false);
    navigate(-1);
    refetch();
  };

  const { data: detailsData, isLoading: isLoadingDetailsData } = useQuery({
    queryKey: ["getDetails", openDetailsModal.id],
    queryFn: () => getSelectedAppGroupRateLimit(openDetailsModal.id),
    enabled: !!openDetailsModal.id,
    retry: false,
    placeholderData: keepPreviousData
  });

  const handleRetry = () => {
    setApiFailed(true);
    refetch();
    refetchCcs();
  };

  useEffect(()=>{
    if(isSuccess && ccsSuccess){
      setApiFailed(false);
    }
  },[isSuccess,ccsSuccess])

  return apiFailed || ccsError || isError ? (
    <SomethingWentWrong onRetry={handleRetry} isLoading={isLoading || ccsLoading}/>
  ) : (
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
              App Group Rate Limiting
            </Typography>
          </Box>
        </Box>
        {allAppGroupRateLimit.length > 0 && (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
            }}
          >
            <HeaderBtn
              title="Add App Group Rate Limit"
              icon="add"
              color={"primary"}
              handleOnclick={() => setOpenCreateModal(true)}
              disabled={!!ccsConfig?.ccsStatus}
            />
          </Box>
        )}
      </Paper>
      <Stack sx={{ flex: 1, gap: "8px", overflowY: "auto" }}>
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
                }}
              />
            </Box>
            <Tooltip title={""}>
              <span>
                <HeaderBtn
                  title="Delete"
                  icon="delete"
                  color={"error"}
                  disabled={
                    !!ccsConfig?.ccsStatus ||
                    getSelectedArray().length === 0 ||
                    deleteLoading
                  }
                  handleOnclick={() => setOpenConfirmModal(true)}
                  apiLoading={deleteLoading}
                />
              </span>
            </Tooltip>
          </Paper>
        </Box>

        <Box
          sx={{
            flex: 1,
            overflowY: "auto",
          }}
        >
          <CommonDataGridTable
            rows={allAppGroupRateLimit}
            columns={column}
            loading={ccsLoading || isLoading}
            tablePaginationProps={{
              page,
              count: data?.total || 0, // Use the total count from API
              onPageChange: handlePageChange,
              rowsPerPage: rowsPerPage,
              onRowsPerPageChange: handleRowsPerPageChange,
            }}
            checkboxSelection
            getRowId={(row) => row.id}
            rowSelectionModel={getSelectedArray()}
            onRowSelectionModelChange={(ids) => {
              handleSelectionChange(ids as string[]);
            }}
            slots={{
              noRowsOverlay: () => (
                <EmptyPage
                  variant="other"
                  title="No Subscribers Found"
                  subTitle="Add subscribers to see them here"
                  buttonComponent={
                    <HeaderBtn
                      title="ADD APP GROUP RATE LIMIT"
                      icon="add"
                      handleOnclick={() => {
                        setOpenCreateModal(true);
                      }}
                      disabled={!!ccsConfig?.ccsStatus}
                    />
                  }
                />
              ),
            }}
          />
        </Box>
      </Stack>
      <AppDrawer
        fullWidth
        title="Create App Group Rate Limit"
        drawerOpen={openCreateModal}
        handleDrawerClose={() => {
          setOpenCreateModal(false);
          navigate("/app-group-rate-limiting");
        }}
        content={<CreateAppGroupRateLimit onSuccess={handleSuccess} />}
      />
      <ConfirmModal
        open={openConfirmModal}
        handleModalClose={() => setOpenConfirmModal(false)}
        handleOperation={handleDelete}
        btnTitle="Delete"
        color="error"
        headerTitle="Delete App Group Rate Limit"
        headerSubText="Are you sure you want to delete this app group rate limit?"
      />
      <AppDrawer
        customWidth="450px"
        drawerOpen={openDetailsModal.open}
        handleDrawerClose={() => {
          setOpenDetailsModal({
            title: "",
            open: false,
            id: 0,
          });
        }}
        title={openDetailsModal.title}
        content={
          <Stack
            sx={{
              flex: 1,
              overflowY: "auto",
              gap: 1,
            }}
          >
            <Paper
              sx={{
                borderRadius: 1,
                p: "16px 10px",
              }}
            >
              <Stack
                direction={"row"}
                alignItems={"center"}
                gap={1}
                sx={{
                  padding: "8px 16px 11px 16px",
                }}
              >
                <Typography
                  sx={{
                    color: "text.secondary",
                    fontSize: "14px",
                    fontWeight: 500,
                    lineHeight: "20px",
                    width: "96px",
                  }}
                >
                  Rate Plan
                </Typography>
                <Stack gap={1}>
                  {isLoadingDetailsData ? (
                    <Skeleton
                      variant="text"
                      sx={{
                        fontSize: "1rem",
                        width: "100%",
                      }}
                    />
                  ): (
                    <Typography
                      variant="h1"
                      sx={{
                        color: "text.primary",
                        fontSize: "14px",
                        fontWeight: 500,
                      }}
                    >
                      {detailsData?.planPolicy.name}
                    </Typography>
                  )}
                  <Stack direction={"row"}>
                    {isLoadingDetailsData ? (
                      <Skeleton
                        variant="text"
                        sx={{
                          fontSize: "1rem",
                          width: "100%",
                        }}
                      />
                    ): (
                      <Typography
                        variant="h1"
                        sx={{
                          color: "text.secondary",
                          fontSize: "14px",
                          fontWeight: 500,
                      }}
                    >
                      Upload{" "}
                      <Typography
                        variant="h1"
                        component={"span"}
                        sx={{
                          color: "text.primary",
                          fontSize: "14px",
                          fontWeight: 500,
                          marginRight: "12px",
                        }}
                      >
                        : {detailsData?.planPolicy.uploadLimit}{" "}
                        {detailsData?.planPolicy.uploadLimitType}
                      </Typography>
                      Download{" "}
                      <Typography
                        component={"span"}
                        sx={{
                          color: "text.primary",
                          fontWeight: 500,
                          lineHeight: "20px",
                        }}
                      >
                        : {detailsData?.planPolicy.downloadLimit}{" "}
                        {detailsData?.planPolicy.downloadLimitType}
                      </Typography>
                    </Typography>
                  )}
                  </Stack>
                </Stack>
              </Stack>
            </Paper>
            <Paper sx={{
              borderRadius: 1,
              p: "16px 10px",
            }}>
              <Stack direction={'row'} sx={{
                width:'100%'
              }}>
                <Box sx={{
                  padding:'10px 16px',
                  width:'fit-content'
                }}>
                  <Typography sx={{
                    color:'text.secondary',
                    fontSize:'14px',
                    fontWeight:500,
                    lineHeight:'20px',
                  }}>App Groups</Typography>
                </Box>
                <Stack sx={{
                  flex:1
                }}>
                  {isLoadingDetailsData ? (
                    <Skeleton
                      variant="text"
                      sx={{
                        fontSize: "1rem",
                        width: "100%",
                      }}
                    />
                  ): (
                    detailsData?.appGroupNames.map((item) => (
                      <Box sx={{
                        padding:'10px 16px',
                        borderBottom:`1px solid ${theme.palette.divider}`
                      }}>
                        <Typography key={item.id} sx={{
                          color:'text.primary',
                          fontSize:'14px',
                          fontWeight:500,
                          lineHeight:'20px',
                        }}>
                          {item.name}
                        </Typography>
                      </Box>
                    ))
                  )}
                </Stack>
              </Stack>
            </Paper>
          </Stack>
        }
      />
    </Main>
  );
};

export default AppGroupRateLimit;
