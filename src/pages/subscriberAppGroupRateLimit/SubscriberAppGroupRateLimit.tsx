import { Box, IconButton, Paper, Stack, LinearProgress } from "@mui/material";
import React, { useState, useTransition, useMemo, useCallback, useEffect } from "react";
import { Typography } from "@mui/material";
import type { GridColDef } from "@mui/x-data-grid";
import CommonDataGridTable from "../../components/CommonDataGridTable";
import EmptyPage from "../../components/EmptyPage";
import { useTheme } from "@mui/material";
import SearchInputs from "../../components/SearchInputs";
import SvgComponent from "../../components/SvgComponent";
import HeaderBtn from "../../components/header/HeaderBtn";
import AppDrawer from "../../components/AppDrawer";
import CreateSubcriberAppGroupRateLimit from "./CreateSubcriberAppGroupRateLimit";
import {
  deleteSubAppGrpRateLimit,
  getSubAppGrpRateLimit,
} from "./subscriberAppGroupRateLimitService";
import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import { useSelectionManager } from "../../hooks/useSelectionManager";
import { debouncedState, getFormattedDate } from "../../common/helper/helper";
import { useToast } from "../../components/snackBar/SnackBarComponent";
import DetailesPage from "./DetailesPage";
import EditSubscriberAppGroupRateLimit from "./EditSubscriberAppGroupRateLimit";
import { useCcsConfig } from "../../hooks/useCcsConfig";
import SomethingWentWrong from "../../components/SomethingWentWrong";
import type { deleteSubAppGrpRateLimitPayload } from "./subscriberAppGroupRateLimit.interface";
import ConfirmModal from "../../components/ConfirmModal";

const SubscriberAppGroupRateLimit = () => {
  const { showToast } = useToast();
  const theme = useTheme();
  const [searchSubscriber, setSearchSubscriber] = useState("");
  const [debouncedSearchSubscriber, setDebouncedSearchSubscriber] =
    useState("");
  const [openDetailDrawer, setOpenDetailDrawer] = useState<{
    open: boolean;
    id: number | undefined;
    subscriberId: number | undefined;
  }>({
    open: false,
    id: undefined,
    subscriberId: undefined,
  });
  const [openEditModal, setOpenEditModal] = useState<{
    open: boolean;
    id: number | undefined;
    subscriberId: number | undefined;
  }>({
    open: false,
    id: undefined,
    subscriberId: undefined,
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
  const { selectedCount, setSelection, getSelectedArray, clearAll } =
    useSelectionManager<string>();

  // Use transitions for smoother updates
  const [isPending, startTransition] = useTransition();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(30);
  const [openCreateModal, setOpenCreateModal] = useState(false);
  const [openConfirmModal, setOpenConfirmModal] = useState(false);

  const { data, isLoading, refetch, isSuccess, isError } = useQuery({
    queryKey: [
      "getSubAppGrpRateLimit",
      page,
      rowsPerPage,
      debouncedSearchSubscriber,
    ],
    queryFn: () =>
      getSubAppGrpRateLimit({
        chunkSize: rowsPerPage,
        page: page,
        searchParam: debouncedSearchSubscriber,
      }),
    placeholderData: keepPreviousData,
    retry: false,
  });

  const allSubscriberAppGroupRateLimit = data?.data.subscribers || [];

  // Optimized selection handler using custom hook
  const handleSelectionChange = useCallback(
    (newSelectionModel: string[]) => {
      setSelection(newSelectionModel);
      console.log(
        getSelectedArray().length === allSubscriberAppGroupRateLimit.length
      );
    },
    [setSelection]
  );

  const handlePageChange = useCallback(
    (event: React.MouseEvent<HTMLButtonElement> | null, newPage: number) => {
      startTransition(() => {
        setPage(newPage);
      });
    },
    []
  );

  const handleRowsPerPageChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      startTransition(() => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0); // Reset to first page when rows per page changes
      });
    },
    []
  );

  // Memoize columns to prevent re-creation
  const columns: GridColDef[] = useMemo(
    () => [
      {
        field: "subscriberId",
        headerName: "Subscriber ID",
        width: 150,
        flex: 1,
      },
      {
        field: "appGroupAttached",
        headerName: "App Groups Count",
        width: 150,
        flex: 1,
      },
      // {
      //   field: "ratePlan",
      //   headerName: "Rate Plan",
      //   width: 150,
      //   flex: 1,
      // },
      {
        field: "updatedAt",
        headerName: "Modified At",
        width: 150,
        flex: 1,
        renderCell: (params) => {
          return (
            <Box
              sx={{
                width: "100%",
                height: "100%",
                display: "flex",
                alignItems: "center",
              }}
            >
              {getFormattedDate(params.value)}
            </Box>
          );
        },
      },
      {
        field: "action",
        headerName: "",
        width: 110,
        // flex: 1,
        renderCell: (params) => {
          return (
            <Box
              sx={{
                width: "100%",
                height: "100%",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <Stack direction={"row"} spacing={1}>
                <IconButton
                  disabled={params.row.appGroupAttached === 0}
                  onClick={() => {
                    setOpenDetailDrawer({
                      open: true,
                      id: params.row.id,
                      subscriberId: params.row.subscriberId,
                    });
                  }}
                >
                  <SvgComponent
                    icon="visibility"
                    style={{ fill: "currentcolor" }}
                  />
                </IconButton>
                <IconButton
                  disabled={params.row.appGroupAttached === 0}
                  onClick={() => {
                    setOpenEditModal({
                      open: true,
                      id: params.row.id,
                      subscriberId: params.row.subscriberId,
                    });
                  }}
                >
                  <SvgComponent icon="edit" style={{ fill: "currentcolor" }} />
                </IconButton>
              </Stack>
            </Box>
          );
        },
      },
    ],
    []
  );

  const handleSuccessCreate = useCallback(() => {
    setOpenCreateModal(false);
    refetch();
  }, []);

  const { mutateAsync: deleteSubAppGrpRateLimitMutation } = useMutation({
    mutationKey: ["deleteSubAppGrpRateLimit"],
    mutationFn: (payload: deleteSubAppGrpRateLimitPayload) =>
      deleteSubAppGrpRateLimit(payload),
    onSuccess: (data) => {
      setOpenConfirmModal(false);
      showToast(data.message, "success");
      refetch();
    },
    onError: (error: any) => {
      setOpenConfirmModal(false);
      showToast(
        error.response?.data.message ?? "Something went wrong",
        "error"
      );
    },
  });

  const handleDelete = () => {
    const selectedIds = getSelectedArray();
    deleteSubAppGrpRateLimitMutation({
      subscriberIds:
        getSelectedArray().length === allSubscriberAppGroupRateLimit.length
          ? []
          : selectedIds.map((id) => Number(id)),
      selectAllSubscribers:
        getSelectedArray().length === allSubscriberAppGroupRateLimit.length,
    });
    console.log("Deleting rows:", selectedIds);
    // Add your delete logic here
    // After deletion, clear selection
    clearAll();
  };

  const handleRetry = () => {
    setApiFailed(true);
    refetch();
    refetchCcs();
  };

  useEffect(() => {
    if (isSuccess && ccsSuccess) {
      setApiFailed(false);
    }
  }, [isSuccess, ccsSuccess]);

  return apiFailed || ccsError || isError ? (
    <SomethingWentWrong
      onRetry={handleRetry}
      isLoading={isLoading || ccsLoading}
    />
  ) : (
    <Stack
      sx={{
        flex: 1,
        gap: "4px",
        overflowY: "auto",
      }}
    >
      <Paper
        sx={{
          padding: 2,
          borderRadius: "8px 8px 0px 0px",
          boxShadow: theme.customShadows.md,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Typography
          variant="h1"
          sx={{
            fontWeight: "600",
            fontSize: "20px",
            lineHeight: "30px",
          }}
        >
          Subscriber App Group Rate Limit
        </Typography>
        {!ccsConfig?.ccsStatus && (
          <HeaderBtn
            title="Create"
            icon={"add_circle"}
            handleOnclick={() => setOpenCreateModal(true)}
          />
        )}
      </Paper>
      <Stack sx={{ flex: 1, overflowY: "auto" }}>
        <Box sx={{ paddingX: 1 }}>
          <Paper
            sx={{
              padding: "6px 16px",
              borderRadius: "8px",
              boxShadow: theme.customShadows.md,
              display: "flex",
              alignItems: "center",
              gap: 1,
            }}
          >
            <SearchInputs
              placeholder="Search by subnet , ID"
              value={searchSubscriber}
              handleSearch={(e) => {
                const value = e.target.value;
                setSearchSubscriber(value);
                debouncedState(value, setDebouncedSearchSubscriber);
              }}
              colorBlue={true}
              onClear={() => {
                setSearchSubscriber("");
                debouncedState("", setDebouncedSearchSubscriber);
              }}
            />
            {!ccsConfig?.ccsStatus && (
              <Box>
                <HeaderBtn
                  title="Delete"
                  icon="delete"
                  color={"error"}
                  disabled={selectedCount === 0}
                  handleOnclick={() => {
                    // Access selected rows from hook
                    setOpenConfirmModal(true);
                  }}
                />
              </Box>
            )}
          </Paper>
        </Box>
        <Stack sx={{ flex: 1, position: "relative", overflowY: "auto" }}>
          {isPending && (
            <LinearProgress
              sx={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                zIndex: 1,
              }}
            />
          )}
          <CommonDataGridTable
            columns={columns}
            rows={allSubscriberAppGroupRateLimit}
            loading={isLoading || isPending}
            checkboxSelection={!ccsConfig?.ccsStatus}
            getRowId={(row) => row.id}
            rowSelectionModel={getSelectedArray()}
            onRowSelectionModelChange={(newSelectionModel) => {
              handleSelectionChange(newSelectionModel as string[]);
            }}
            tablePaginationProps={{
              page,
              count: data?.data.length || 0, // Use the total count from API
              onPageChange: handlePageChange,
              rowsPerPage: rowsPerPage,
              onRowsPerPageChange: handleRowsPerPageChange,
            }}
            slots={{
              noRowsOverlay: () => {
                return (
                  <EmptyPage
                    title="No App Group Rate Limits Assigned!!!"
                    subTitle={
                      "Select subscribers and assign app groups with rate plans to control bandwidth usage."
                    }
                    btnText="Assign Now"
                    backgroundIcon={false}
                    onClickHandle={() => {
                      setOpenCreateModal(true);
                    }}
                    disabled={!!ccsConfig?.ccsStatus}
                  />
                );
              },
            }}
          />
        </Stack>
      </Stack>
      <AppDrawer
        biggerWidth
        drawerOpen={openCreateModal}
        title="Assign App Group Rate Limit"
        handleDrawerClose={() => setOpenCreateModal(false)}
        content={
          <CreateSubcriberAppGroupRateLimit onSuccess={handleSuccessCreate} />
        }
      />
      <AppDrawer
        mediumWidth
        drawerOpen={openEditModal.open}
        title={`Edit App Group Mapping: ${openEditModal.subscriberId}`}
        handleDrawerClose={() => {
          setOpenEditModal({
            open: false,
            id: undefined,
            subscriberId: undefined,
          });
          refetch();
        }}
        content={
          <EditSubscriberAppGroupRateLimit
            onSuccess={handleSuccessCreate}
            id={openEditModal.id ?? 0}
          />
        }
      />
      <AppDrawer
        mediumWidth
        drawerOpen={openDetailDrawer.open}
        title={`Sub ID: ${openDetailDrawer.subscriberId}`}
        handleDrawerClose={() =>
          setOpenDetailDrawer({
            open: false,
            id: undefined,
            subscriberId: undefined,
          })
        }
        content={
          <Stack sx={{ flex: 1, overflowY: "auto" }}>
            <DetailesPage subscriberId={openDetailDrawer.id ?? 0} />
          </Stack>
        }
      />
      <ConfirmModal
        open={openConfirmModal}
        handleModalClose={() => setOpenConfirmModal(false)}
        headerTitle="Confirm Action"
        headerSubText="Are you sure you want to delete selected subscribers?"
        btnTitle="Delete"
        color="error"
        btnColor="error"
        handleOperation={handleDelete}
      />
    </Stack>
  );
};

export default SubscriberAppGroupRateLimit;
