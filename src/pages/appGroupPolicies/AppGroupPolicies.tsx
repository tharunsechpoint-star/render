import React, {
  useState,
  useMemo,
  useCallback,
  Fragment,
  useEffect,
} from "react";
import {
  alpha,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Collapse,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Paper,
  Stack,
  Typography,
  useTheme,
} from "@mui/material";
import type { GridColDef, GridRenderCellParams } from "@mui/x-data-grid";
import { Main } from "../../components/buttons/drawer/InnerDrawer";
import SvgComponent from "../../components/SvgComponent";
import DotComponent from "../../components/DotComponent";
import HeaderBtn from "../../components/header/HeaderBtn";
import EmptyPage from "../../components/EmptyPage";
import { Virtuoso } from "react-virtuoso";
import { TransitionGroup } from "react-transition-group";
import { useToast } from "../../components/snackBar/SnackBarComponent";
import type {
  AppGroupResponse,
  SaveAppGroupPayload,
} from "./appGroupPoliciesInterface";
import { useInfiniteQuery, useMutation } from "@tanstack/react-query";
import {
  deleteAppGroupPolicies,
  getAllAppGroupPolicies,
  saveAppGroupPolicies,
} from "./appGroupPoliciesService";
import CommonModal from "../../components/modal/CommonModal";
import CustomFormControlLabel from "../../components/CustomFormControlLabel";
import SearchInputs from "../../components/SearchInputs";
import ConfirmModal from "../../components/ConfirmModal";
import { debouncedState } from "../../common/helper/helper";
import { useInView } from "react-intersection-observer";
import { useCcsConfig } from "../../hooks/useCcsConfig";
import SomethingWentWrong from "../../components/SomethingWentWrong";

// Types
interface PolicyRow {
  id: number;
  name: string;
  applicationCount: number;
  action: string;
}

interface ReusableTableProps {
  columns: GridColDef[];
  rows: any[];
  hasNextPage: boolean;
  fetchNextPage: () => void;
  fetchingNextPage: boolean;
  sx?: any;
}

interface PolicyPanelProps {
  title: string;
  description: string;
  columns: GridColDef[];
  rows: any[];
  btnTitle: string;
  onAddClick: () => void;
  fetchingNextPage: boolean;
  hasNextPage: boolean;
  fetchNextPage: () => void;
  isCcsConnected: boolean;
}

// Reusable Table Component that mimics DataGrid behavior
const ReusableTable: React.FC<ReusableTableProps> = ({
  columns,
  rows,
  sx,
  hasNextPage,
  fetchNextPage,
  fetchingNextPage,
}) => {
  const theme = useTheme();
  const { ref, inView } = useInView();

  useEffect(() => {
    if (inView && hasNextPage) {
      fetchNextPage();
    }
  }, [inView]);
  return (
    <Stack
      gap="4px"
      sx={{
        flex: 1,
        height: "100%",
        overflowY: "auto",
        scrollbarWidth: "none",
        ...sx,
      }}
    >
      {/* Table Header */}
      <Box
        sx={{
          padding: "6px 6px 0px 6px",
          position: "sticky",
          top: 0,
          zIndex: 1,
          backgroundColor: "background.paper",
        }}
      >
        <Paper
          sx={{
            display: "flex",
            alignItems: "center",
            borderRadius: "8px",
            boxShadow: theme.customShadows.md,
            padding: "8px 12px",
          }}
        >
          {columns.map((col) => (
            <Box
              key={col.field}
              sx={{
                flex: col.flex || "inherit",
                minWidth: col.minWidth || "100px",
                maxWidth: col.maxWidth,
                width: col.width,
                display: "flex",
                alignItems: "center",
                justifyContent: col.align || "flex-start",
              }}
            >
              <Typography
                sx={{
                  fontSize: "14px",
                  fontWeight: "500",
                  color: "text.primary",
                }}
              >
                {col.headerName}
              </Typography>
            </Box>
          ))}
        </Paper>
      </Box>
      {/* Table Body */}
      <Stack style={{}}>
        {rows.length < 10000 ? (
          <TransitionGroup
            style={{
              height: "100%",
              display: "flex",
              flexDirection: "column",
              gap: "4px",
              overflowY: "auto",
              overflowX: "hidden",
              padding: "0px 6px 6px 6px",
            }}
          >
            {rows.map((row, index) => {
              return (
                <Collapse
                  key={index}
                  in={true}
                  timeout={500}
                  component={Box}
                  sx={{ width: "100%" }}
                >
                  <Paper
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      borderRadius: "8px",
                      boxShadow: theme.customShadows.md,
                      padding: "8px 12px",
                      transition: "all 250ms ease",
                      width: "100%",
                      "&:hover": {
                        transform: "scale(1.009)",
                        zIndex: 1,
                      },
                    }}
                  >
                    {columns.map((col) => {
                      const value = row[col.field];

                      // Create params object similar to DataGrid
                      const params: GridRenderCellParams<any, any, any> = {
                        id: row.id,
                        field: col.field,
                        value,
                        row,
                        colDef: col as any,
                        cellMode: "view",
                        rowNode: {
                          id: row.id,
                          parent: "",
                          depth: 0,
                          groupingKey: null,
                          groupingField: null,
                        } as any,
                        hasFocus: false,
                        tabIndex: -1,
                        api: {} as any,
                      };

                      // Determine what to render
                      const cellContent = col.renderCell
                        ? col.renderCell(params)
                        : value;

                      return (
                        <Box
                          key={`${row.id}-${col.field}`}
                          sx={{
                            flex: col.flex || "inherit",
                            minWidth: col.minWidth || "100px",
                            maxWidth: col.maxWidth,
                            width: col.width,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: col.align || "flex-start",
                          }}
                        >
                          {col.renderCell ? (
                            cellContent
                          ) : (
                            <Typography
                              sx={{
                                fontSize: "14px",
                                fontWeight: "400",
                                color: "text.primary",
                              }}
                            >
                              {cellContent}
                            </Typography>
                          )}
                        </Box>
                      );
                    })}
                  </Paper>
                </Collapse>
              );
            })}
            <Box ref={ref} sx={{ display: "none" }} />
            {fetchingNextPage && (
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  width: "100%",
                  py: 2,
                }}
              >
                <CircularProgress size={22} />
              </Box>
            )}
          </TransitionGroup>
        ) : (
          <Virtuoso
            style={{ height: "100%" }}
            data={rows}
            itemContent={(index, row) => (
              <Collapse key={index} in={true} timeout={500}>
                <Paper
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    borderRadius: "8px",
                    boxShadow: theme.customShadows.md,
                    padding: "8px 12px",
                    transition: "all 250ms ease",
                    zIndex: 0,
                    "&:hover": {
                      transform: "scale(1.009)",
                      zIndex: 1,
                    },
                  }}
                >
                  {columns.map((col) => {
                    const value = row[col.field];

                    // Create params object similar to DataGrid
                    const params: GridRenderCellParams<any, any, any> = {
                      id: row.id,
                      field: col.field,
                      value,
                      row,
                      colDef: col as any,
                      cellMode: "view",
                      rowNode: {
                        id: row.id,
                        parent: "",
                        depth: 0,
                        groupingKey: null,
                        groupingField: null,
                      } as any,
                      hasFocus: false,
                      tabIndex: -1,
                      api: {} as any,
                    };

                    // Determine what to render
                    const cellContent = col.renderCell
                      ? col.renderCell(params)
                      : value;

                    return (
                      <Box
                        key={`${row.id}-${col.field}`}
                        sx={{
                          flex: col.flex || "inherit",
                          minWidth: col.minWidth || "100px",
                          maxWidth: col.maxWidth,
                          width: col.width,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: col.align || "flex-start",
                        }}
                      >
                        {col.renderCell ? (
                          cellContent
                        ) : (
                          <Typography
                            sx={{
                              fontSize: "14px",
                              fontWeight: "400",
                              color: "text.primary",
                            }}
                          >
                            {cellContent}
                          </Typography>
                        )}
                      </Box>
                    );
                  })}
                </Paper>
              </Collapse>
            )}
            endReached={
              hasNextPage && !fetchNextPage ? fetchNextPage : undefined
            }
            components={{
              Footer: () =>
                fetchingNextPage ? (
                  <Box
                    sx={{
                      height: 50,
                      width: "100%",
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                  >
                    <CircularProgress size={22} />
                  </Box>
                ) : null,
            }}
          />
        )}
      </Stack>
    </Stack>
  );
};

// Policy Panel Component
const PolicyPanel: React.FC<PolicyPanelProps> = ({
  title,
  description,
  columns,
  rows,
  btnTitle,
  onAddClick,
  fetchingNextPage,
  hasNextPage,
  fetchNextPage,
  isCcsConnected,
}) => {
  const theme = useTheme();

  return (
    <Stack
      gap={1}
      flex={1}
      sx={{
        boxShadow: theme.customShadows.md,
        overflowY: "auto",
        height: "100%",
      }}
    >
      {/* Panel Header */}
      <Paper
        sx={{
          padding: 2,
          borderRadius: "8px",
          boxShadow: theme.customShadows.md,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1,
        }}
      >
        <Stack direction="row" alignItems="center" gap={1.5}>
          <DotComponent />
          <Stack>
            <Typography
              variant="h1"
              sx={{
                fontSize: "15px",
                fontWeight: 600,
                lineHeight: "24px",
              }}
            >
              {title}
            </Typography>
            <Typography
              sx={{
                color: "text.secondary",
                fontSize: "12px",
                fontWeight: 400,
                lineHeight: "20px",
              }}
            >
              {description}
            </Typography>
          </Stack>
        </Stack>
        {rows.length > 0 && !isCcsConnected && (
          <Box>
            <HeaderBtn title={btnTitle} icon="add" handleOnclick={onAddClick} />
          </Box>
        )}
      </Paper>

      {/* Panel Content */}
      <Stack
        sx={{
          backgroundColor: "background.bgColor",
          borderRadius: "0px 0px 8px 8px",
          border: `5px solid ${theme.palette.background.paper}`,
          flex: 1,
          overflowY: "auto",
          height: "100%",
        }}
      >
        {rows.length > 0 ? (
          <ReusableTable
            columns={columns}
            rows={rows}
            hasNextPage={hasNextPage}
            fetchNextPage={fetchNextPage}
            fetchingNextPage={fetchingNextPage}
          />
        ) : (
          <EmptyPage
            title="No files selected"
            subTitle={
              title.includes("Allow")
                ? "Select uploaded URL, IPv4, or IPv6 files to assign them for whitelisting"
                : "Select uploaded URL, IPv4, or IPv6 files to assign them for blacklisting"
            }
            btnText={
              title.includes("Allow") ? "Add Allow List" : "Add Deny List"
            }
            disabled={isCcsConnected}
            onClickHandle={onAddClick}
          />
        )}
      </Stack>
    </Stack>
  );
};

// Main Component
const AppGroupPolicies: React.FC = () => {
  const theme = useTheme();
  const { showToast } = useToast();
  const [openSelectFileModal, setOpenSelectFileModal] = useState<{
    open: boolean;
    allowedDeny: "allow" | "deny" | null;
    selectAll: boolean;
  }>({ open: false, allowedDeny: null, selectAll: false });
  const [selectedGroups, setSelectedGroups] = useState<AppGroupResponse[]>([]);
  const [searchAllGroups, setSearchAllGroups] = useState<string>("");
  const [debouncedSearchAllGroups, setDebouncedSearchAllGroups] = useState<
    string
  >("");
  const [openConfirmModal, setOpenConfirmModal] = useState<{
    open: boolean;
    allowedDeny: "allow" | "deny" | null;
    deleteItemName: string;
    id: number;
  }>({ open: false, allowedDeny: null, deleteItemName: "", id: 0 });
  const [apiFailed,setApiFailed] = useState(false);

  const {
    data: ccsConfig,
    isLoading: ccsLoading,
    isError: ccsError,
    error,
    refetch: refetchCcs,
  } = useCcsConfig();

  const chunkSize = 20;

  const handleRemoveFromAllowlist = useCallback(
    (id: number, deleteItemName: string) => {
      setOpenConfirmModal({
        open: true,
        allowedDeny: "allow",
        deleteItemName: deleteItemName,
        id: id,
      });
    },
    []
  );

  const handleRemoveFromDenylist = useCallback(
    (id: number, deleteItemName: string) => {
      setOpenConfirmModal({
        open: true,
        allowedDeny: "deny",
        deleteItemName: deleteItemName,
        id: id,
      });
    },
    []
  );

  // Define columns with renderCell similar to DataGrid
  const createColumns = useCallback(
    (
      onRemove: (id: number, deleteItemName: string) => void,
      isDeleting: boolean
    ): GridColDef[] => [
      {
        field: "name",
        flex: 1,
        headerName: "App Group",
        sortable: false,
      },
      {
        field: "applicationCount",
        flex: 1,
        headerName: "App Count",
      },
      {
        field: "action",
        headerName: "Action",
        flex: 1,
        sortable: false,
        renderCell: (params: GridRenderCellParams) => (
          <HeaderBtn
            color="error"
            handleOnclick={() => onRemove(params.row.id, params.row.name)}
            title="Remove"
            disabled={isDeleting || !!ccsConfig?.ccsStatus}
            apiLoading={isDeleting}
            buttonProps={{
              size: "small",
              variant: "text",
            }}
          />
        ),
      },
    ],
    []
  );

  const {
    mutate: deleteAppGroup,
    isPending: deleteAppGroupPending,
  } = useMutation({
    mutationKey: ["deleteAppGroup"],
    mutationFn: (payload: { appGroupIds: number[] }) =>
      deleteAppGroupPolicies(payload),
    onError: (error: any) => {
      console.log(error);
      const err = error.response.data.message;
      showToast(err || "Something went wrong", "error");
    },
    onSuccess: async (data) => {
      console.log(openConfirmModal);
      showToast(data.message || "Policies deleted successfully", "success");
      if (openConfirmModal.allowedDeny === "allow") {
        await refetchAllowList();
      } else {
        await refetchDenyList();
      }
      handleModalClose();
    },
  });

  const allowlistColumns = useMemo(
    () => createColumns(handleRemoveFromAllowlist, deleteAppGroupPending),
    [createColumns, handleRemoveFromAllowlist]
  );

  const denylistColumns = useMemo(
    () => createColumns(handleRemoveFromDenylist, deleteAppGroupPending),
    [createColumns, handleRemoveFromDenylist]
  );

  const handleCloseSelectFileModal = () => {
    setOpenSelectFileModal({
      open: false,
      allowedDeny: null,
      selectAll: false,
    });
    setSelectedGroups([]);
  };

  const handleSelectAllServerFiles = () => {
    if (selectedGroups.length === allGroups?.length) {
      setSelectedGroups([]);
      setOpenSelectFileModal((prev) => ({ ...prev, selectAll: false }));
    } else {
      setSelectedGroups(allGroups);
      setOpenSelectFileModal((prev) => ({ ...prev, selectAll: true }));
    }
  };

  const handleSelectionFile = (file: AppGroupResponse) => {
    setSelectedGroups((prevSelected) => {
      const isSelected = prevSelected.some(
        (selectedFile) => selectedFile.name === file.name
      );

      if (isSelected) {
        // Remove the file if already selected
        setOpenSelectFileModal((prev) => ({ ...prev, selectAll: false }));
        return prevSelected.filter(
          (selectedFile) => selectedFile.name !== file.name
        );
      } else {
        const newSelectedFiles = [...prevSelected, file];
        //if all files selecting individually then selectAll true
        if (newSelectedFiles.length === allGroups?.length) {
          setOpenSelectFileModal((prev) => ({ ...prev, selectAll: true }));
        }
        // Add the file if not selected
        return newSelectedFiles;
      }
    });
  };

  const { mutate: saveFiles, isPending: saveFilesPending } = useMutation({
    mutationKey: ["saveUrlPolicies"],
    mutationFn: (payload: SaveAppGroupPayload) => saveAppGroupPolicies(payload),
    onError: (error: any) => {
      console.log(error);
      const err = error.response.data.message;
      showToast(err || "Something went wrong", "error");
    },
    onSuccess: async (data) => {
      console.log(openSelectFileModal);
      showToast(data.message || "Policies saved successfully", "success");
      if (openSelectFileModal.allowedDeny === "allow") {
        await refetchAllowList();
      } else {
        await refetchDenyList();
      }
      handleCloseSelectFileModal();
    },
  });

  const saveFilesHandler = () => {
    const payload = {
      type: openSelectFileModal.allowedDeny || "allow",
      appGroupIds: isChecked ? [] : selectedGroups.map((file) => file.id),
      selectAll: isChecked,
    };
    saveFiles(payload);
  };

  const {
    data: allAppGroups,
    isLoading: allAppGroupsLoading,
    fetchNextPage: fetchNextAllAppGroupsPage,
    hasNextPage: hasNextAllAppGroupsPage,
    isFetchingNextPage: isFetchingNextAllAppGroupsPage,
    refetch: refetchAllAppGroups,
  } = useInfiniteQuery({
    queryKey: ["allAppGroups", debouncedSearchAllGroups],
    queryFn: ({ pageParam = 1 }) =>
      getAllAppGroupPolicies({
        chunkSize,
        page: pageParam,
        searchQuery: debouncedSearchAllGroups,
      }),
    getNextPageParam: (lastPage, allPages) => {
      const totalPages = lastPage.totalPages;
      return totalPages > allPages.length ? allPages.length + 1 : undefined;
    },
    initialPageParam: 1,
  });
  const allGroups = allAppGroups?.pages?.flatMap((page) => page.data) || [];

  const isChecked =
    (selectedGroups.length > 0 &&
      selectedGroups.length === allGroups?.length) ||
    false;
  const isLocalServerIndeterminate =
    (selectedGroups.length > 0 &&
      allGroups &&
      selectedGroups.length < allGroups.length) ||
    false;

  const {
    data: allowList,
    isLoading: allowListLoading,
    fetchNextPage: fetchNextAllowPage,
    hasNextPage: allowListHasNextPage,
    isFetchingNextPage: allowListIsFetchingNextPage,
    refetch: refetchAllowList,
    isError: allowListError,
    isSuccess: allowListSuccess,
  } = useInfiniteQuery({
    queryKey: ["allowAppGroupList"],
    queryFn: ({ pageParam = 1 }) =>
      getAllAppGroupPolicies({
        chunkSize,
        page: pageParam,
        searchQuery: "",
        type: "allow",
      }),
    getNextPageParam: (lastPage, allPages) => {
      const totalPages = lastPage.totalPages;
      return totalPages > allPages.length ? allPages.length + 1 : undefined;
    },
    initialPageParam: 1,
  });

  const allowListRows = allowList?.pages?.flatMap((page) => page.data) || [];

  const handleAddToAllowlist = useCallback(() => {
    refetchAllAppGroups();
    setOpenSelectFileModal({
      open: true,
      allowedDeny: "allow",
      selectAll: false,
    });
  }, []);

  const handleAddToDenylist = useCallback(() => {
    refetchAllAppGroups();
    setOpenSelectFileModal({
      open: true,
      allowedDeny: "deny",
      selectAll: false,
    });
  }, []);

  const {
    data: denyList,
    isLoading: denyListLoading,
    fetchNextPage: fetchNextDenyPage,
    hasNextPage: denyListHasNextPage,
    isFetchingNextPage: denyListIsFetchingNextPage,
    refetch: refetchDenyList,
    isError: denyListError,
    isSuccess: denyListSuccess,
  } = useInfiniteQuery({
    queryKey: ["denyAppGroupList"],
    queryFn: ({ pageParam = 1 }) =>
      getAllAppGroupPolicies({
        chunkSize,
        page: pageParam,
        searchQuery: "",
        type: "deny",
      }),
    getNextPageParam: (lastPage, allPages) => {
      const totalPages = lastPage.totalPages;
      return totalPages > allPages.length ? allPages.length + 1 : undefined;
    },
    initialPageParam: 1,
    retry: false,
  });

  const denyListRows = denyList?.pages?.flatMap((page) => page.data) || [];

  const handleOperation = () => {
    if (openConfirmModal.allowedDeny === "allow") {
      deleteAppGroup({ appGroupIds: [openConfirmModal.id] });
    } else {
      deleteAppGroup({ appGroupIds: [openConfirmModal.id] });
    }
  };

  const handleModalClose = () => {
    setOpenConfirmModal({
      open: false,
      allowedDeny: null,
      deleteItemName: "",
      id: 0,
    });
  };

  const handleRetryAppSummary = useCallback(async () => {
    setApiFailed(true); // ✅ Reset state before retrying
    await refetchAllAppGroups();
    await refetchAllowList();
    await refetchDenyList();
    await refetchCcs();
  }, []);

  useEffect(() => {
    if ((allowListSuccess && !allowListError) && (denyListSuccess && !denyListError)) {
      setApiFailed(false);
    }
  }, [allowListError, denyListError, allowListSuccess, denyListSuccess]);

  return apiFailed || allowListError || denyListError || ccsError ? (
    <SomethingWentWrong
      onRetry={handleRetryAppSummary}
      isLoading={allowListLoading || denyListLoading || ccsLoading}
    />
  ) : (
    <Main
      open={true}
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Paper
        sx={{
          padding: 2,
          borderRadius: "8px 8px 0px 0px",
          boxShadow: theme.customShadows.md,
          display: "flex",
          alignItems: "center",
          gap: 1,
        }}
      >
        <Box
          sx={{
            padding: 1,
            borderRadius: "50%",
            backgroundColor: alpha(theme.palette.info.main, 0.16),
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <SvgComponent
            icon="folder"
            style={{ fill: theme.palette.info.light }}
          />
        </Box>

        <Typography
          variant="h1"
          sx={{
            fontSize: "18px",
            fontWeight: 600,
            lineHeight: "24px",
            color: "text.primary",
          }}
        >
          App Group Policies
        </Typography>
      </Paper>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
          gap: "8px",
          backgroundColor: "background.contentBgColor",
          flex: 1,
          padding: 2,
          overflow: "hidden",
        }}
      >
        <Stack sx={{ overflowY: "auto", flex: 1, height: "100%" }}>
          <PolicyPanel
            title="Allow list"
            description="Select files to allow access to specific URLs or IPs."
            columns={allowlistColumns}
            rows={allowListRows}
            btnTitle="Add to Allow List"
            onAddClick={handleAddToAllowlist}
            fetchingNextPage={allowListIsFetchingNextPage}
            hasNextPage={allowListHasNextPage}
            fetchNextPage={fetchNextAllowPage}
            isCcsConnected={!!ccsConfig?.ccsStatus}
          />
        </Stack>

        <Stack sx={{ overflowY: "auto", flex: 1, height: "100%" }}>
          <PolicyPanel
            title="Deny list"
            description="Select files to deny access to specific URLs or IPs."
            columns={denylistColumns}
            rows={denyListRows}
            btnTitle="Add to Deny List"
            onAddClick={handleAddToDenylist}
            fetchingNextPage={denyListIsFetchingNextPage}
            hasNextPage={denyListHasNextPage}
            fetchNextPage={fetchNextDenyPage}
            isCcsConnected={!!ccsConfig?.ccsStatus}
          />
        </Stack>
      </Box>
      <CommonModal
        dilogMaxWidth="807px"
        open={openSelectFileModal.open}
        handleClose={handleCloseSelectFileModal}
        handleSave={saveFilesHandler}
        apiLoading={saveFilesPending}
        btnProps={{
          disabled: saveFilesPending || selectedGroups.length === 0,
        }}
      >
        <Stack
          sx={{
            backgroundColor: theme.palette.background.paper,
            padding: "6px 24px 8px 24px",
            gap: "12px",
          }}
        >
          <Stack
            direction={"row"}
            justifyContent={"space-between"}
            alignItems={"center"}
          >
            <Typography
              variant="h1"
              sx={{
                fontSize: "16px",
                fontWeight: 600,
                lineHeight: "28px",
                color: "text.secondary",
              }}
            >
              Select App Groups for{" "}
              {openSelectFileModal.allowedDeny === "deny"
                ? "Deny List"
                : openSelectFileModal.allowedDeny === "allow"
                ? "Allow List"
                : ""}
            </Typography>
            <IconButton
              sx={{
                transition: "transform 250ms ease-in-out",
                ":hover": {
                  transform: "rotate(90deg)",
                },
              }}
              onClick={handleCloseSelectFileModal}
            >
              <SvgComponent icon="close" style={{ fill: "currentcolor" }} />
            </IconButton>
          </Stack>
          <Stack
            direction={"row"}
            sx={{
              height: "350px",
              padding: "6px",
              backgroundColor: "background.contentBgColor",
              gap: "6px",
            }}
          >
            <Stack
              sx={{
                flex: 1,
                height: "100%",
                overflow: "auto",
                border: "4px solid",
                borderColor: "background.paper",
                borderRadius: "0px 0px 8px 8px",
                gap: "2px",
              }}
            >
              <Paper
                sx={{
                  padding: "6px 12px",
                  display: "flex",
                  gap: "4px",
                  alignItems: "center",
                  boxShadow: theme.customShadows.md,
                  borderRadius: "4px",
                }}
              >
                <CustomFormControlLabel
                  label={"Select All"}
                  controlProps={{
                    checked: isChecked,
                    indeterminate: isLocalServerIndeterminate,
                  }}
                  onChange={() => handleSelectAllServerFiles()}
                />
                <Paper
                  sx={{
                    flex: 1,
                    boxShadow: theme.customShadows.md,
                    padding: "2px 6px",
                  }}
                >
                  <SearchInputs
                    value={searchAllGroups}
                    handleSearch={(e) => {
                      const value = e.target.value;
                      setSearchAllGroups(value);
                      debouncedState(value, setDebouncedSearchAllGroups);
                    }}
                    placeholder="Search app groups"
                    colorBlue
                    onClear={() => setSearchAllGroups("")}
                  />
                </Paper>
              </Paper>
              <List
                sx={{
                  flex: 1,
                  gap: "1px",
                  bgcolor: "background.paper",
                  overflowY: "auto",
                  scrollbarWidth: "none",
                  "&::-webkit-scrollbar": {
                    display: "none",
                  },
                }}
              >
                {allAppGroupsLoading ? (
                  <Box
                    sx={{
                      width: "100%",
                      height: "100%",
                      display: "grid",
                      placeItems: "center",
                    }}
                  >
                    <CircularProgress />
                  </Box>
                ) : allGroups?.length === 0 && !allAppGroupsLoading ? (
                  <Box
                    sx={{
                      width: "100%",
                      height: "100%",
                      display: "grid",
                      placeItems: "center",
                    }}
                  >
                    <Typography>No App Groups</Typography>
                  </Box>
                ) : (
                  <Virtuoso
                    style={{
                      height: "100%",
                      scrollbarWidth: "none",
                    }}
                    data={allGroups}
                    itemContent={(index, appGroup) => {
                      const isSelected = !!selectedGroups.find(
                        (x) => x.name === appGroup.name
                      );
                      const labelId = `checkbox-list-label-${index}`;
                      return (
                        <ListItem
                          key={`${appGroup.name} ${index}`}
                          sx={{
                            borderRadius: "8px",
                            boxShadow: theme.customShadows.md,
                          }}
                          disablePadding
                          secondaryAction={
                            <Typography
                              sx={{
                                color: "text.secondary",
                                fontSize: "13px",
                                fontWeight: 500,
                              }}
                            >
                              {appGroup.applicationCount} Apps
                            </Typography>
                          }
                        >
                          <ListItemButton
                            role={undefined}
                            onClick={() => handleSelectionFile(appGroup)}
                          >
                            <ListItemIcon
                              sx={{
                                minWidth: "fit-content",
                              }}
                            >
                              <Checkbox
                                edge="start"
                                checked={isSelected}
                                tabIndex={-1}
                                disableRipple
                                aria-labelledby={labelId}
                              />
                            </ListItemIcon>
                            <ListItemText
                              sx={{
                                fontWeight: 500,
                                fontSize: "14px",
                              }}
                              id={labelId}
                              primary={appGroup.name}
                              slotProps={{
                                primary: {
                                  sx: {
                                    fontWeight: 500,
                                    fontSize: "14px",
                                    textOverflow: "ellipsis",
                                    overflow: "hidden",
                                    maxWidth: "222px",
                                    whiteSpace: "pre",
                                  },
                                },
                              }}
                            />
                          </ListItemButton>
                        </ListItem>
                      );
                    }}
                    endReached={() => {
                      console.log("reached last");
                      if (
                        hasNextAllAppGroupsPage &&
                        !isFetchingNextAllAppGroupsPage
                      ) {
                        fetchNextAllAppGroupsPage();
                      }
                    }}
                    components={{
                      Footer: () =>
                        allowListIsFetchingNextPage ? (
                          <Box
                            sx={{
                              height: 50,
                              width: "100%",
                              display: "flex",
                              justifyContent: "center",
                              alignItems: "center",
                            }}
                          >
                            <CircularProgress size={22} />
                          </Box>
                        ) : null,
                    }}
                  />
                )}
              </List>
            </Stack>
            <Stack
              sx={{
                flex: 1,
                height: "100%",
                overflow: "auto",
                border: "4px solid",
                borderColor: "background.paper",
                borderRadius: "0px 0px 8px 8px",
                gap: "4px",
              }}
            >
              <Stack
                direction={"row"}
                alignItems={"center"}
                sx={{
                  padding: "16px",
                  gap: "8px",
                  borderRadius: "4px",
                  backgroundColor: "background.paper",
                }}
              >
                <DotComponent />
                <Typography
                  variant="h1"
                  sx={{ fontSize: "15px", fontWeight: "600" }}
                >
                  Selected App Groups
                </Typography>
              </Stack>
              <Stack
                sx={{
                  overflowY: "auto",
                  scrollbarWidth: "none",
                }}
              >
                <TransitionGroup
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "4px",
                  }}
                >
                  {selectedGroups.map((appGroup, index) => (
                    <Collapse key={index}>
                      <Paper
                        key={index + appGroup.name}
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          width: "100%",
                          justifyContent: "space-between",
                          padding: "8px 16px",
                          gap: "8px",
                          textOverflow: "ellipsis",
                          overflow: "hidden",
                          boxShadow: theme.customShadows.md,
                        }}
                      >
                        <Typography
                          sx={{
                            flex: 1,
                          }}
                        >
                          {appGroup.name}
                        </Typography>
                        <IconButton
                          onClick={() => handleSelectionFile(appGroup)}
                        >
                          <SvgComponent
                            icon="close"
                            style={{ fill: "currentcolor" }}
                          />
                        </IconButton>
                      </Paper>
                    </Collapse>
                  ))}
                </TransitionGroup>
              </Stack>
            </Stack>
          </Stack>
        </Stack>
      </CommonModal>
      <ConfirmModal
        open={openConfirmModal.open}
        handleModalClose={handleModalClose}
        handleOperation={handleOperation}
        headerTitle="Delete App Group"
        headerSubText={`Are you sure you want to delete this app group`}
        deleteItemName={openConfirmModal.deleteItemName}
        btnTitle="Delete"
        color="error"
      />
    </Main>
  );
};

export default AppGroupPolicies;

// Export the ReusableTable for use in other components
export { ReusableTable };
