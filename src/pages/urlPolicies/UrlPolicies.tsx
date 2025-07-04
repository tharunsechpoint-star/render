import React, { useState, useMemo, useCallback, useEffect } from "react";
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
import CommonModal from "../../components/modal/CommonModal";
import type { FileResponse, SaveFilePayload } from "./urlPoliciesInterface";
import CustomFormControlLabel from "../../components/CustomFormControlLabel";
import SearchInputs from "../../components/SearchInputs";
import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
} from "@tanstack/react-query";
import {
  deleteUrlPolicies,
  getAllUrlPolicies,
  saveUrlPolicies,
  selectedAllowFiles,
  selectedDenyFiles,
} from "./urlPoliciesService";
import { useToast } from "../../components/snackBar/SnackBarComponent";
import ConfirmModal from "../../components/ConfirmModal";
import { useInView } from "react-intersection-observer";
import SomethingWentWrong from "../../components/SomethingWentWrong";

// Types
interface PolicyRow {
  id: number;
  fileName: string;
  fileType: string;
  action: string;
}

interface ReusableTableProps {
  columns: GridColDef[];
  rows: any[];
  sx?: any;
  isLoading?: boolean;
  isFetching?: boolean;
  hasNextPage?: boolean;
  fetchNextPage?: () => void;
  totalCount?: number;
}

interface PolicyPanelProps {
  title: string;
  description: string;
  columns: GridColDef[];
  rows: any[];
  btnTitle: string;
  onAddClick: () => void;
  isLoading?: boolean;
  isFetching?: boolean;
  hasNextPage?: boolean;
  fetchNextPage?: () => void;
  totalCount?: number;
}

// Reusable Table Component that mimics DataGrid behavior
const ReusableTable: React.FC<ReusableTableProps> = ({
  columns,
  rows,
  sx,
  isLoading,
  isFetching,
  hasNextPage,
  fetchNextPage,
  totalCount,
}) => {
  const theme = useTheme();
  const [ref, inView] = useInView({
    threshold: 0.5,
  });

  useEffect(() => {
    if (inView) {
      fetchNextPage?.();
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
          borderBottom: `1px solid ${theme.palette.divider}`,
          boxShadow: theme.customShadows.sm,
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            borderRadius: "8px",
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
        </Box>
      </Box>
      {/* Table Body */}
      <Stack style={{ flex: 1 }}>
        {isLoading ? (
          <CircularProgress />
        ) : rows.length < 1000 ? (
          <>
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
                  <Collapse key={index} in={true} timeout={500}>
                    <Paper
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        borderRadius: "8px",
                        boxShadow: theme.customShadows.md,
                        padding: "8px 12px",
                        transition: "all 250ms ease",
                        // zIndex: 0,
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
                                  overflow: "hidden",
                                  textOverflow: "ellipsis",
                                  whiteSpace: "pre",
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
            </TransitionGroup>
            <div ref={ref} style={{ height: 1 }} />
            {inView && isFetching && (
              <Box
                sx={{
                  height: 60,
                  width: "100%",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <CircularProgress size={22} />
              </Box>
            )}
          </>
        ) : (
          <Virtuoso
            style={{ height: "100%" }}
            totalCount={totalCount}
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
            overscan={200}
            endReached={() => {
              if (hasNextPage && !isFetching) {
                fetchNextPage?.();
              }
            }}
            components={{
              Footer: () =>
                hasNextPage ? (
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
  isLoading,
  hasNextPage,
  isFetching,
  fetchNextPage,
  totalCount,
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
              {title}{" "}
              <Typography
                component={"span"}
                sx={{
                  color: "text.primary",
                  fontWeight: 400,
                  fontSize: "14px",
                }}
              >
                ({totalCount} Files)
              </Typography>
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
        {rows.length > 0 && (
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
          paddingBottom:'12px',
        }}
      >
        {rows.length > 0 && !isLoading && (
          <ReusableTable
            columns={columns}
            rows={rows}
            isLoading={isLoading}
            isFetching={isFetching}
            hasNextPage={hasNextPage}
            fetchNextPage={fetchNextPage}
          />
        )}
        {rows.length === 0 && !isLoading && <EmptyPage
          title="No files selected"
          subTitle={
            title.includes("Allow")
              ? "Select uploaded URL, IPv4, or IPv6 files to assign them for whitelisting"
              : "Select uploaded URL, IPv4, or IPv6 files to assign them for blacklisting"
          }
          btnText={
            title.includes("Allow") ? "Add Allow List" : "Add Deny List"
          }
          onClickHandle={onAddClick}
        />}
      </Stack>
    </Stack>
  );
};

// Main Component
const UrlPolicies: React.FC = () => {
  const theme = useTheme();
  const { showToast } = useToast();

  const [openSelectFileModal, setOpenSelectFileModal] = useState<{
    open: boolean;
    allowedDeny: "allow" | "deny" | undefined;
    selectAll: boolean;
  }>({ open: false, allowedDeny: undefined, selectAll: false });

  const [selectedFiles, setSelectedFiles] = useState<FileResponse[]>([]);
  const [searchAllFiles, setSearchAllFiles] = useState<string>("");
  const [openConfirmModal, setOpenConfirmModal] = useState<{
    open: boolean;
    allowedDeny: "allow" | "deny" | undefined;
    deleteItemName: string;
    name: string;
  }>({ open: false, allowedDeny: undefined, deleteItemName: "", name: "" });
  const [apiFailed, setApiFailed] = useState(false);

  const handleRemoveFromAllowList = useCallback((deleteItemName: string) => {
    setOpenConfirmModal({
      open: true,
      allowedDeny: "allow",
      deleteItemName: deleteItemName,
      name: deleteItemName,
    });
  }, []);

  const handleRemoveFromDenyList = useCallback((deleteItemName: string) => {
    setOpenConfirmModal({
      open: true,
      allowedDeny: "deny",
      deleteItemName: deleteItemName,
      name: deleteItemName,
    });
  }, []);

  const chunkSize = 15;

  // Define columns with renderCell similar to DataGrid
  const createColumns = useCallback(
    (onRemove: (deleteItemName: string) => void): GridColDef[] => [
      {
        field: "fileName",
        flex: 1,
        headerName: "File Name",
        sortable: false,
      },
      {
        field: "fileType",
        flex: 1,
        headerName: "File Type",
        headerAlign: "center",
        align: "center",
      },
      {
        field: "action",
        headerName: "Action",
        flex: 1,
        sortable: false,
        headerAlign: "center",
        align: "center",
        renderCell: (params: GridRenderCellParams) => (
          <Button
            color="error"
            size="small"
            onClick={() => onRemove(params.row.fileName)}
            disabled={deleteUrlFilesPending}
          >
            remove
          </Button>
        ),
      },
    ],
    []
  );

  const allowlistColumns = useMemo(
    () => createColumns(handleRemoveFromAllowList),
    [createColumns, handleRemoveFromAllowList]
  );

  const denylistColumns = useMemo(
    () => createColumns(handleRemoveFromDenyList),
    [createColumns, handleRemoveFromDenyList]
  );

  const {
    mutate: deleteUrlFiles,
    isPending: deleteUrlFilesPending,
  } = useMutation({
    mutationKey: ["deleteUrlFiles"],
    mutationFn: (payload: SaveFilePayload) => deleteUrlPolicies(payload),
    onError: (error: any) => {
      const err = error.response.data.message;
      showToast(err || "Something went wrong", "error");
    },
    onSuccess: (data) => {
      showToast(data.message || "Files deleted successfully", "success");
      if (openConfirmModal.allowedDeny === "allow") {
        refetchAllowList();
      } else {
        refetchDenyList();
      }
      setOpenConfirmModal({
        open: false,
        allowedDeny: undefined,
        deleteItemName: "",
        name: "",
      });
    },
  });

  const handleAddToAllowlist = useCallback(() => {
    setOpenSelectFileModal({
      open: true,
      allowedDeny: "allow",
      selectAll: false,
    });
  }, []);

  const handleAddToDenylist = useCallback(() => {
    setOpenSelectFileModal({
      open: true,
      allowedDeny: "deny",
      selectAll: false,
    });
  }, []);

  const handleCloseSelectFileModal = () => {
    setOpenSelectFileModal({
      open: false,
      allowedDeny: undefined,
      selectAll: false,
    });
    setSelectedFiles([]);
  };

  const handleSelectAllServerFiles = () => {
    if (selectedFiles.length === allFiles?.length) {
      setSelectedFiles([]);
      setOpenSelectFileModal((prev) => ({ ...prev, selectAll: false }));
    } else {
      setSelectedFiles(allFiles);
      setOpenSelectFileModal((prev) => ({ ...prev, selectAll: true }));
    }
  };

  const handleSelectionFile = (file: FileResponse) => {
    setSelectedFiles((prevSelected) => {
      const isSelected = prevSelected.some(
        (selectedFile) => selectedFile.fileName === file.fileName
      );

      if (isSelected) {
        // Remove the file if already selected
        setOpenSelectFileModal((prev) => ({ ...prev, selectAll: false }));
        return prevSelected.filter(
          (selectedFile) => selectedFile.fileName !== file.fileName
        );
      } else {
        const newSelectedFiles = [...prevSelected, file];
        //if all files selecting individually then selectAll true
        if (newSelectedFiles.length === allFiles?.length) {
          setOpenSelectFileModal((prev) => ({ ...prev, selectAll: true }));
        }
        // Add the file if not selected
        return newSelectedFiles;
      }
    });
  };

  const { mutate: saveFiles, isPending: saveFilesPending } = useMutation({
    mutationKey: ["saveUrlPolicies"],
    mutationFn: (payload: SaveFilePayload) => saveUrlPolicies(payload),
    onError: (error: any) => {
      const err = error.response.data.message;
      showToast(err || "Something went wrong", "error");
    },
    onSuccess: (data: { message: string }) => {
      showToast(data.message || "Files saved successfully", "success");
      setSelectedFiles([]);
      setOpenSelectFileModal({
        open: false,
        allowedDeny: undefined,
        selectAll: false,
      });
      if (openSelectFileModal.allowedDeny === "allow") {
        refetchAllowList();
      } else {
        refetchDenyList();
      }
    },
  });

  const saveFilesHandler = () => {
    let payload: SaveFilePayload = {
      type: openSelectFileModal.allowedDeny,
      files: openSelectFileModal.selectAll
        ? []
        : selectedFiles.map((file) => file.fileName),
      selectAll: openSelectFileModal.selectAll,
    };
    saveFiles(payload);
  };

  const {
    data: allListData,
    isLoading: AllListLoading,
    fetchNextPage: fetchNextAllPage,
    hasNextPage: hasNextAllPage,
    isFetchingNextPage: isFetchingNextAllPage,
  } = useInfiniteQuery({
    queryKey: ["allFiles", openSelectFileModal.allowedDeny],
    queryFn: ({ pageParam = 1 }) =>
      getAllUrlPolicies({
        chunkSize,
        page: pageParam,
        searchQuery: "",
        type: openSelectFileModal.allowedDeny,
      }),
    getNextPageParam: (lastPage, allPages) => {
      const totalPages = lastPage.totalPages;
      return totalPages > allPages.length ? allPages.length + 1 : undefined;
    },
    initialPageParam: 1,
    retry: false,
    enabled: !!openSelectFileModal.allowedDeny,
    placeholderData: keepPreviousData,
  });

  const allFiles = allListData?.pages?.flatMap((page) => page.data) || [];

  const {
    data: allowListData,
    isLoading: allowListLoading,
    fetchNextPage: fetchNextAllowPage,
    hasNextPage: hasNextAllowPage,
    isFetchingNextPage: isFetchingNextAllowPage,
    refetch: refetchAllowList,
    isError: allowListError,
    isSuccess: allowListSuccess,
  } = useInfiniteQuery({
    queryKey: ["allowList"],
    queryFn: ({ pageParam = 1 }) =>
      selectedAllowFiles({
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
    retry: false,
    placeholderData: keepPreviousData,
  });

  const {
    data: denyListData,
    isLoading: denyListLoading,
    fetchNextPage: fetchNextDenyPage,
    hasNextPage: hasNextDenyPage,
    isFetchingNextPage: isFetchingNextDenyPage,
    refetch: refetchDenyList,
    isError: denyListError,
    isSuccess: denyListSuccess,
  } = useInfiniteQuery({
    queryKey: ["denyList"],
    queryFn: ({ pageParam = 1 }) =>
      selectedDenyFiles({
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
    placeholderData: keepPreviousData,
  });

  const allowList = allowListData?.pages?.flatMap((page) => page.data) || [];
  const denyList = denyListData?.pages?.flatMap((page) => page.data) || [];

  const handleModalClose = () => {
    setOpenConfirmModal({
      open: false,
      allowedDeny: undefined,
      deleteItemName: "",
      name: "",
    });
  };

  const handleOperation = () => {
    deleteUrlFiles({
      files: [openConfirmModal.name],
      type: openConfirmModal.allowedDeny,
    });
  };

  const isChecked =
    (selectedFiles.length > 0 && selectedFiles.length === allFiles?.length) ||
    false;
  const isLocalServerIndeterminate =
    (selectedFiles.length > 0 &&
      allFiles &&
      selectedFiles.length < allFiles.length) ||
    false;

  const handleRefetch = () => {
    setApiFailed(true);
    refetchAllowList();
    refetchDenyList();
  };

  useEffect(() => {
    if (
      apiFailed &&
      ((!allowListError && allowListSuccess) ||
        (!denyListError && denyListSuccess))
    ) {
      setApiFailed(false);
    }
  }, [allowListError, denyListError, allowListSuccess, denyListSuccess]);

  return apiFailed || allowListError || denyListError ? (
    <SomethingWentWrong
      onRetry={handleRefetch}
      isLoading={allowListLoading || denyListLoading}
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
          URL Policies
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
            rows={allowList}
            btnTitle="Add to Allow List"
            onAddClick={handleAddToAllowlist}
            isLoading={allowListLoading}
            isFetching={isFetchingNextAllowPage}
            hasNextPage={hasNextAllowPage}
            fetchNextPage={fetchNextAllowPage}
            totalCount={allowListData?.pages[0].length}
          />
        </Stack>

        <Stack sx={{ overflowY: "auto", flex: 1, height: "100%" }}>
          <PolicyPanel
            title="Deny list"
            description="Select files to deny access to specific URLs or IPs."
            columns={denylistColumns}
            rows={denyList}
            btnTitle="Add to Deny List"
            onAddClick={handleAddToDenylist}
            isLoading={denyListLoading}
            isFetching={isFetchingNextDenyPage}
            hasNextPage={hasNextDenyPage}
            fetchNextPage={fetchNextDenyPage}
            totalCount={denyListData?.pages[0].length}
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
          disabled: saveFilesPending || selectedFiles.length === 0,
        }}
        slotProps={{
          paper: {
            sx: {
              width: "100%",
            },
          },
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
              Select Files for{" "}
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
                <Box sx={{ flex: 1 }}>
                  <SearchInputs
                    value={searchAllFiles}
                    handleSearch={(e) => setSearchAllFiles(e.target.value)}
                    placeholder="Search file names"
                    colorBlue
                    onClear={() => setSearchAllFiles("")}
                  />
                </Box>
              </Paper>
              <List
                sx={{
                  flex: 1,
                  gap: "1px",
                  bgcolor: "background.paper",
                  height: "100%",
                  overflowY: "auto",
                  scrollbarWidth: "none",
                  "&::-webkit-scrollbar": {
                    display: "none",
                  },
                }}
              >
                {allFiles?.length === 0 && !AllListLoading && (
                  <Box
                    sx={{
                      width: "100%",
                      height: "100%",
                      display: "grid",
                      placeItems: "center",
                    }}
                  >
                    <Typography>No Files</Typography>
                  </Box>
                )}
                {AllListLoading ? (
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
                ) : (
                  <Virtuoso
                    style={{
                      height: "100%",
                      scrollbarWidth: "none",
                    }}
                    data={allFiles}
                    itemContent={(index, file) => {
                      const isSelected = !!selectedFiles.find(
                        (x) => x.fileName === file.fileName
                      );
                      const labelId = `checkbox-list-label-${index}`;
                      return (
                        <ListItem
                          key={`${file.fileName} ${index}`}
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
                              {file.fileSize}
                            </Typography>
                          }
                        >
                          <ListItemButton
                            role={undefined}
                            onClick={() => handleSelectionFile(file)}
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
                              primary={file.fileName}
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
                      if (hasNextAllPage && !isFetchingNextAllPage) {
                        fetchNextAllPage();
                      }
                    }}
                    components={{
                      Footer: () =>
                        hasNextAllPage ? (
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
                  Selected Files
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
                  {selectedFiles.map((file, index) => (
                    <Collapse key={index}>
                      <Paper
                        key={index + file.fileName}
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
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "pre",
                          }}
                        >
                          {file.fileName}
                        </Typography>
                        <IconButton onClick={() => handleSelectionFile(file)}>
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
        btnTitle="Delete"
        color={"error"}
        headerTitle={`Remove File from ${
          openConfirmModal.allowedDeny === "allow" ? "Allow List" : "Deny List"
        }?`}
        deleteItemName={openConfirmModal.deleteItemName}
        headerSubText={`will be removed from the ${
          openConfirmModal.allowedDeny === "allow" ? "Allow List" : "Deny List"
        } and will no longer be part of the active policy.`}
      />
    </Main>
  );
};

export default UrlPolicies;

// Export the ReusableTable for use in other components
export { ReusableTable };
