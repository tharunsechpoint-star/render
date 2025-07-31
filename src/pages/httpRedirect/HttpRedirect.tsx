import {
  alpha,
  Box,
  Checkbox,
  CircularProgress,
  IconButton,
  Paper,
  Stack,
  TextField,
  Tooltip,
  Typography,
  useTheme,
  type SxProps,
} from "@mui/material";
import type {
  GridColDef,
  GridRenderCellParams,
  GridTreeNodeWithRender,
} from "@mui/x-data-grid";
import React, { Fragment, useEffect, useMemo, useState, type ReactNode } from "react";
import CustomOutlinedInput from "../../components/OutlinedInput";
import SvgComponent from "../../components/SvgComponent";
import { Main } from "../../components/buttons/drawer/InnerDrawer";
import SearchInputs from "../../components/SearchInputs";
import CommonDataGridTable from "../../components/CommonDataGridTable";
import EmptyPage from "../../components/EmptyPage";
import AutoFileProgressBtn from "../../components/button/AutoFileProgressBtn";
import {
  deleteFile,
  downloadFiles,
  getFilesByCategory,
  getHistoryFiles,
  getSingleFileDetails,
  multiUploadNonClassifiedFiles,
  postLocalServerFiles,
  updateRedirectUri,
} from "../webFiltering/urlService";
import FileProgressBtn from "../../components/button/FileProgressBtn";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  CategoryFile,
  localServerFile,
  payloadLocalServerFiles,
  SingleFile,
} from "../webFiltering/UrlInterface";
import { useToast } from "../../components/snackBar/SnackBarComponent";
import { CheckCircleOutline } from "@mui/icons-material";
import { useCcsConfig, useLocalServerFile } from "../../hooks/useCcsConfig";
import LocalServerFilesModal from "../../components/modal/LocalServerFilesModal";
import { debounce } from "lodash";
import ConfirmModal from "../../components/ConfirmModal";
import ConfirmSelectedDailog from "../../components/ConfirmSelectedDailog";
import HeaderBtn from "../../components/header/HeaderBtn";
import SomethingWentWrong from "../../components/SomethingWentWrong";
import type { Theme } from "@emotion/react";
import { byteToUnitConverterGraph, getFormattedDate } from "../../common/helper/helper";
import AppDrawer from "../../components/AppDrawer";

const CustomNoRowsOverlay = (
  disabled: boolean,
  handleLocalServer: () => void,
  onSuccess?: (success: boolean) => void
) => {
  const theme = useTheme();
  return (
    <Fragment>
      <EmptyPage
        backgroundIcon={false}
        variant="other"
        title="No Http Redirect are created !!"
        subTitle={"Start creating Http Redirects by uploading files"}
        btnText="upload Files"
        buttonComponent={
          <FileProgressBtn
            uploadFunction={multiUploadNonClassifiedFiles}
            type={"redirect"}
            onSuccess={onSuccess}
            acceptedFileTypes=".txt,*"
            disabled={disabled}
            handleLocalServer={handleLocalServer}
            btnTitleElement={
              <Box sx={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <Typography
                  variant="h1"
                  sx={{
                    fontSize: "14px",
                    fontWeight: 600,
                    lineHeight: "20px",
                  }}
                >
                  Upload File
                </Typography>
                <SvgComponent
                  icon="ExpandMore"
                  style={{ fill: "currentcolor" }}
                />
              </Box>
            }
          />
        }
      />
    </Fragment>
  );
};

type Props = {};

const debounceName = debounce(
  async (name: string, checkFn: (name: string) => void) => {
    checkFn(name);
  },
  500
);

const HttpRedirect = (props: Props) => {
  const { showToast } = useToast();
  const theme = useTheme();
  const [searchHttp, setSearchHttp] = useState<string>("");
  const [debounceSearchHttp, setDebounceSearchHttp] = useState<string>("");
  const [HDenyPage, setHDenyPage] = useState<number>(0);
  const [HDenyRowsPerpage, setHDenyRowsPerPage] = useState<number>(30);
  const [editingRedirectUriId, setEditingRedirectUriId] = useState<
    string | null
  >(null);
    const [confirmDeleteFiles, setConfirmDeleteFiles] = useState<boolean>(false);
  const [redirectUriInput, setRedirectUriInput] = useState<string>("");
  const [openLocalServer, setOpenLocalServer] = useState<boolean>(false);
  const [selectedLocalFiles, setSelectedLocalFiles] = useState<
    localServerFile[]
  >([]);
  const [selectedFiles, setSelectedFiles] = useState<
    Record<string, CategoryFile[]>
  >({
    hashed: [],
    url: [],
    ipv4: [],
    ipv6: [],
    redirect:[]
  });
  const [selectedRows, setSelectedRows] = useState<string[]>([]);
  const [confirmDilog, setConfirmDilog] = useState<{
    open: boolean;
  } | null>(null);
  const [apiFailed, setApiFailed] = useState<boolean>(false);
  const {
    data: ccsConfig,
    isLoading: ccsLoading,
    isError: ccsError,
    error,
    refetch: refetchCcs,
  } = useCcsConfig();

  const {
    data,
    isLoading: loadingFiles,
    error: filesError,
    refetch: refetchFiles,
  } = useQuery<
    { data: CategoryFile[]; message: string; totalCount: number },
    Error
  >({
    queryKey: [
      "categoryFiles",
      "redirect",
      HDenyRowsPerpage,
      HDenyPage,
      debounceSearchHttp,
    ],
    queryFn: () =>
      getFilesByCategory(
        "redirect",
        HDenyRowsPerpage,
        HDenyPage,
        debounceSearchHttp
      ),
    // select: (response) => {
    //   return response.data
    // },
    // refetchInterval: 10000,
    retry: false,
    enabled: true,
    placeholderData: keepPreviousData,
  });

  const handleChangePage = async (event: unknown, newPage: number) => {
    setHDenyPage(newPage);
    await refetchFiles();
  };
  const handleChangeRowsPerPage = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const rowsPerPage = parseInt(event.target.value, HDenyRowsPerpage);
    setHDenyRowsPerPage(rowsPerPage);
    await refetchFiles();
  };

  // useEffect(() => {
  //   rows.map((row) =>
  //     setRedirectInputs((prev) => {
  //       return { ...prev, [row.fileName]: row.redirectUrl };
  //     })
  //   );
  // }, [rows]);
   const [selectedFile, setSelectedFile] = useState<string | undefined>(
    undefined
  );
    const {
      data: fileHistory = [],
      isLoading: loadingHistory,
      isError: fileHistoryError,
    } = useQuery<
      { data: CategoryFile[]; message: string },
      Error,
      CategoryFile[]
    >({
      queryKey: ["fileHistory", selectedFile],
      queryFn: () => getHistoryFiles(selectedFile),
      select: (response) => response.data,
      enabled: !!selectedFile,
    });
    const { mutate, isPending } = useMutation({
      mutationKey: ["downloadFiles"],
      mutationFn: (fileGroups: string[][]) => downloadFiles(fileGroups),
      onSuccess: (response: any) => {
        if (response) {
          showToast("Downloaded sucessfully", "success");
        }
        setSelectedFiles({
          hashed: [],
  
          url: [],
          ipv4: [],
          ipv6: [],
          redirect:[]
        });
        setSelectedHistoryFiles({
          hashed: [],
  
          url: [],
          ipv4: [],
          ipv6: [],
          redirect:[]
        });
      },
    });
  const handleDownloadHistoryFiles = () => {
    const activeCategory = "redirect";
    const fileGroups: string[][] = selectedHistoryFiles[
      activeCategory
    ].map((file) => [file.name]);

    mutate(fileGroups);
  };
   const handleUploadCancel = () => {
    setSelectedFile(undefined);
    setOpenFileHistory(false);
  };
  const handleFileProfilesCancel = () => {
    setSelectedSingleFile(undefined);
    setOpenFileProfiles(false);
  };
 
 
 
  const { mutate: updateRedirect, isPending: isUpdating } = useMutation({
    mutationKey: ["updateRedirectUri"],
    mutationFn: ({
      fileName,
      newValue,
    }: {
      fileName: string;
      newValue: string;
    }) => updateRedirectUri(fileName, newValue),
    onError: (response) => {
      const error: any = response;
      showToast(error.response.data.message || "Something went wrong", "error");
    },
    onSuccess: (data) => {
      console.log(data);
      showToast(data.message || "Updated Successfully");
      refetchFiles(); // optional
      setEditingRedirectUriId(null);
    },
  });

  const submitRedirect = async (
    params: GridRenderCellParams<any, any, any, GridTreeNodeWithRender>
  ) => {
    if (!redirectUriInput || redirectUriInput === params.row.redirect_uri) {
      setEditingRedirectUriId(null);
      return;
    }
    updateRedirect({ fileName: params.row.name, newValue: redirectUriInput });
  };
  const [searchHDeny, setSearchHDeny] = useState("");
  const [debouncedHDenySearch, setDebouncedHDenySearch] = useState(searchHDeny);
  const [openFileHistory, setOpenFileHistory] = useState<boolean>(false);
  const [openFileProfiles, setOpenFileProfiles] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<{ value: number; name: string }>({
    value: 0,
    name: "hashed",
  });
 

  const [selectedSinglefile, setSelectedSingleFile] = useState<
    string | undefined
  >(undefined);

  const [selectedFilesApplied, setSelectedFilesApplied] = useState<
    Record<string, CategoryFile[]>
  >({
    hashed: [],

    url: [],
    ipv4: [],
    ipv6: [],
    redirect:[]
  });

  const [selectedHistoryFiles, setSelectedHistoryFiles] = useState<
    Record<string, CategoryFile[]>
  >({
    hashed: [],

    url: [],
    ipv4: [],
    ipv6: [],
    redirect:[]
  });
    const { data: singleFile = null } = useQuery<
      { data: SingleFile; message: string },
      Error,
      SingleFile
    >({
      queryKey: ["singleFile", selectedSinglefile],
      queryFn: () =>
        getSingleFileDetails(
          selectedSinglefile,
          "redirect"
        ),
      select: (response) => response.data,
      enabled: !!selectedSinglefile,
    });
  
  const handleOpenDrawer = (row: CategoryFile) => {
    setSelectedFile(row.name);
    setOpenFileHistory(true);
  };
  const categoryFiles = data?.data ?? [];
  
  const handleSelectAll = (category: string) => {
    const appliedFiles = categoryFiles.filter(
      (item) =>
        item.isAttached ||
        item.status === "inprogress" ||
        item.status === "deleting" ||
        item.status === "deleted"
    );

    const selectableFiles = categoryFiles.filter(
      (file) => !appliedFiles.includes(file)
    );

    setSelectedFiles((prev) => {
      const isAllSelected = prev[category]?.length === selectableFiles.length;

      return {
        ...prev,
        [category]: isAllSelected ? [] : selectableFiles,
      };
    });

    setSelectedFilesApplied((prev) => {
      return {
        ...prev,
        [category]: [],  
      };
    });
  };


  const handleRowCheck = (file: CategoryFile, category: string) => {
    setSelectedFiles((prev) => {
      const isSelected = prev[category].some((f) => f.id === file.id);
      return {
        ...prev,
        [category]: isSelected
          ? prev[category].filter((f) => f.id !== file.id)
          : [...prev[category], file],
      };
    });
    if (
      file.isAttached ||
      file.status.toLowerCase().includes("progress") ||
      file.status.toLowerCase().includes("deleting")
    ) {
      setSelectedFilesApplied((prev) => {
        const isSelected = prev[category].some((f) => f.id === file.id);
        return {
          ...prev,
          [category]: isSelected
            ? prev[category].filter((f) => f.id !== file.id)
            : [...prev[category], file],
        };
      });
    }
  };
  const handleHistoryRowCheck = (file: CategoryFile, category: string) => {
      setSelectedHistoryFiles((prev) => {
        const isSelected = prev[category].some((f) => f.id === file.id);
        return {
          ...prev,
          [category]: isSelected
            ? prev[category].filter((f) => f.id !== file.id)
            : [...prev[category], file],
        };
      });
    };
  const handleViewProfiles = (row: CategoryFile) => {
    setSelectedSingleFile(row.name);
  };
  const queryClient = useQueryClient();
  const handleOnUploadSuccess = (success?: boolean, overwritten?: boolean) => {
    queryClient.invalidateQueries({
      queryKey: [
        "categoryFiles",
        'redirect',
        HDenyRowsPerpage,
        HDenyPage,
        debouncedHDenySearch,
      ],
    });
    queryClient.invalidateQueries({
      queryKey: ["fileCategories"],
    });
    if (overwritten && "redirect" ) {
      queryClient.invalidateQueries({
        queryKey: ["fileHistory"],
      });
    }
  };

  const renderTime = (date: string) => {
    return (
      <Box
        sx={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
        }}
      >
        <Typography
          sx={{
            color: "text.secondary",
            fontSize: "14px",
            fontWeight: "500",
            height: "fit-content",
          }}
        >
          {getFormattedDate(date)}
        </Typography>
      </Box>
    );
  }
  const Centered = ({
    sx,
    children,
    specialColor = "",
  }: {
    children: ReactNode;
    sx?: SxProps<Theme>;
    specialColor?: string;
  }) => {
    return (
      <Box
        sx={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItmes: "center",
        }}
      >
        <Box
          sx={{
            width: "100%",
            marginY: "auto",
            height: specialColor ? "30px" : "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: !!specialColor ? "center" : "inherit",
            backgroundColor: !!specialColor
              ? alpha(specialColor, 0.12)
              : "none",
            borderRadius: !!specialColor ? "12px" : "default",
            ...sx,
          }}
        >
          {children}
        </Box>
      </Box>
    );
  };
  const isIndeterminate =
    selectedFiles["redirect"]?.length > 0 &&
    selectedFiles["redirect"]?.length < categoryFiles.length;

  const isAllSelected =
    selectedFiles["redirect"]?.length > 0 &&
    selectedFiles["redirect"]?.length === categoryFiles.length;

  const httpRedirectColumn = (showUnderLine: boolean): GridColDef[] => {
    const columns: GridColDef[] = [
     {
        field: "checkbox",
        headerName: "checkbox",
        headerAlign: "center",
        align: "center",
        sortable: false,
        hideSortIcons: true,
        disableColumnMenu: true,
        maxWidth: 50,
        renderHeader: () => (
          <Checkbox
            sx={{ padding: "0px", margin: 0 }}
            indeterminate={isIndeterminate}
            checked={isAllSelected}
            onChange={() => handleSelectAll("redirect")}
          />
        ),
        renderCell(params) {
          return (
            <Checkbox
              sx={{ padding: "0px", margin: 0 }}
              disabled={
                params.row.status === "inprogress" ||
                params.row.status === "deleting" ||
                params.row.status === "deleted"
              }
              checked={selectedFiles["redirect"]?.some(
                (file) => file.id === params.row.id
              )}
              onChange={() => handleRowCheck(params.row, "redirect")}
            />
          );
        },
      },
      {
        field: "name",
        headerName: "File Name",
        minWidth: 200,
        flex: 1,
        renderCell: (params) => (
          <Centered>
            <Typography
              sx={{
                color: theme.palette.primary.main,
                textDecoration: showUnderLine ? "underline" : "none",
                cursor: showUnderLine ? "pointer" : "default",
                height: "fit-content",
              }}
              onClick={() => handleOpenDrawer(params.row)}
            >
              {params.value}
            </Typography>
          </Centered>
        ),
      },
      {
        field: "size",
        headerName: "File Size",
        minWidth: 150,
        renderCell: (params) => (
          <Centered>
            <Typography sx={{ fontSize: "14px", height: "fit-content" }}>
              {byteToUnitConverterGraph(Number(params.value))}
            </Typography>
          </Centered>
        ),
      },
      {
        field: "count",
        headerName: "Count",
        minWidth: 120,
        renderCell: (params) => (
          <Centered>
            <Typography sx={{ height: "fit-content" }}>
              {params.value}
            </Typography>
          </Centered>
        ),
      },
      {
        field: "fileType",
        headerName: "Category",
        minWidth: 150,
        renderCell: (params) => (
          <Centered>
            <Typography sx={{ fontSize: "14px", height: "fit-content", textTransform: 'capitalize' }}>
              {params.value}
            </Typography>
          </Centered>
        ),
      },
      {
        field: "redirect_uri",
        headerName: "Redirect URI",
        minWidth: 200,
        flex: 1,
        renderCell: (params) => {
          const isEditing = editingRedirectUriId === params.row.id;
          return (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitRedirect(params);
              }}
            >
              <TextField
                size="small"
                fullWidth
                variant="outlined"
                disabled={isUpdating}
                value={
                  isEditing ? redirectUriInput : params.row.redirectUri || ""
                }
                onChange={(e) => {
                  setRedirectUriInput(e.target.value);
                  setEditingRedirectUriId(params.row.id);
                  if (e.target.value === "") {
                    setEditingRedirectUriId(null);
                  }
                }}
                onBlur={() => {
                  if (redirectUriInput.trim() === "") {
                    setEditingRedirectUriId(null);
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                    e.stopPropagation();
                  }
                }}
                sx={{ mt: "4px" }}
              />
            </form>
          );
        },
      },
      {
        field: "status",
        headerName: "File Status",
        minWidth: 120,
        headerAlign: "center",
        renderCell: (params) => {
          const isInProgress = params.value === "inprogress";
          const isDeleting = params.value === "deleting";
          return (
            <Centered
              specialColor={
                isInProgress
                  ? theme.palette.info.light
                  : isDeleting
                    ? theme.palette.error.light
                    : undefined
              }
            >
              <Typography
                sx={{
                  width: "100%",
                  height: "fit-content",
                  textTransform: "capitalize",
                  fontWeight: 400,
                  color: isInProgress
                    ? theme.palette.info.main
                    : isDeleting
                      ? theme.palette.error.light
                      : "text.primary",
                  textAlign: "center",
                }}
              >
                {isInProgress
                  ? "In Progress"
                  : isDeleting
                    ? "Deleting..."
                    : params.value}
              </Typography>
            </Centered>
          );
        },
      },
      {
        field: "updatedAt",
        headerName: "Updated At",
        flex: 1,
        minWidth: 200,
        renderCell: (params) => renderTime(params.value as string),
      },

      {
        field: "action",
        headerName: "",
        flex: 1,
        minWidth: 120,
        renderCell: (params) => {
          const isInProgress = params.row.status === "inprogress";

          return (
            <Centered
              sx={{
                justifyContent: "center",
              }}
            >
              <Box
                sx={{
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  justifyContent: "space-evenly",
                }}
              >
                {/* <Centered> */}
                {editingRedirectUriId &&
                  editingRedirectUriId === params.row.id ? (
                  isUpdating ? (
                    <CircularProgress size={22} />
                  ) : (
                    <Tooltip title={"update"}>
                      <IconButton
                        color="success"
                        size="small"
                        onClick={() => submitRedirect(params)}
                        sx={{
                          backgroundColor: alpha(
                            theme.palette.primary.main,
                            0.16
                          ),
                          border: `1px solid ${theme.palette.primary.main}`,
                          padding: "4px",
                        }}
                      >
                        <SvgComponent
                          icon={"check"}
                          style={{
                            fill: "currentcolor",
                            width: "20px",
                            height: "20px",
                          }}
                        />
                      </IconButton>
                    </Tooltip>
                  )
                ) : null}
                {!isInProgress && <FileProgressBtn
                  uploadFunction={multiUploadNonClassifiedFiles}
                  type={"redirect"}
                  onSuccess={handleOnUploadSuccess}
                  acceptedFileTypes=".txt,*"
                  buttonText="Overwrite"
                  buttonIcon="upload"
                  iconVariant={true}
                  buttonProps={{
                    variant: "outlined",
                    sx: {
                      padding: "0px",
                      minWidth: "26px",
                      minHeight: "26px",
                      borderRadius: '4px',
                      "& .icon": { width: "20px", height: "20px" },
                    },
                  }}
                  fileName={params.row.name}
                  disabled={!!ccsConfig?.ccsStatus}
                />
                }

                {<IconButton
                  sx={{
                    padding: "6px",
                    margin: "0",
                    color: params.row.isAttached ? "#2196F3" : "text.secondary",
                  }}
                  onClick={() => handleViewProfiles(params.row)}
                >
                  <SvgComponent
                    icon={"attachFiles"}
                    style={{ fill: "currentcolor" }}
                  />
                </IconButton>}
              </Box>
            </Centered>
          );
        },
      },
    ];
    return columns;
  };
console.log(selectedRows)
  const onSuccess = (success: boolean) => {
    if (success) {
      refetchFiles();
    }
  };
  const handleSelectionChange = (selectedNames: string[]) => {
    if (data?.data) {
      const selected = data?.data
        .filter((row) => selectedNames.includes(row.name.toString()))
        .map((policy) => policy.name);
      setSelectedRows(selected);
    }
  };

  const mutation = useMutation({
    mutationFn: async (fileName: string[]) => {
      return deleteFile(fileName);
    },
    onSuccess: (data) => {
       setConfirmDeleteFiles(false);
      showToast(data.message, "success");
      refetchFiles();
    },
    onError: (error) => {
      showToast(error.message);
      console.error("Error deleting file:", error);
    },
  });

  useEffect(() => {
    if (selectedRows.length === 0) {
      setConfirmDilog(null);
    }
  }, [selectedRows]);

  const handleDelete = () => {
    setConfirmDilog({ open: true });
  };

  const handleLocalServer = async () => {
    await fetchLocalServerFiles();
    setOpenLocalServer(true);
  };

  const handleCancelLocalServer = () => {
    setOpenLocalServer(false);
    setSelectedLocalFiles([]);
  };

  const {
    data: localServerFiles,
    isLoading: localServerFilesLoading,
    isError: isLocalServerFilesError,
    refetch: fetchLocalServerFiles,
  } = useLocalServerFile();
 
  const {
    mutate: saveServerFiles,
    isPending: isServerFilePending,
  } = useMutation({
    mutationKey: ["postLocalServerFiles"],
    mutationFn: (payload: payloadLocalServerFiles) =>
      postLocalServerFiles(payload),
    onSuccess: async (response) => {
      handleCancelLocalServer();
      await refetchFiles();
      // handleOnUploadSuccess();
    },
    onError: (err: any) => {
      showToast(err.response.data.message || "Something went wrong", "error");
    },
  });
  const handleSaveLocalServerFiles = () => {
    const payload: payloadLocalServerFiles = {
      type: "redirect",
      fileName: selectedLocalFiles.map((file) => file.fileName),
    };
    saveServerFiles(payload);
  };

  useEffect(() => {
    if (apiFailed && !filesError) {
      setApiFailed(false);
    }
  }, [filesError, apiFailed]);

  const handleRetry = () => {
    setApiFailed(true);
    refetchFiles();
  };
   const handleRemoveFile = (item: string) => {
    setSelectedFiles((prevSelected) => {
      const updatedList =
        prevSelected["redirect"]?.filter(
          (selectedItem) => selectedItem.name !== item
        ) || [];

      if (updatedList.length === 0) {
        handleCloseConfirmFile();
      }

      return {
        ...prevSelected,
        ["redirect"]: updatedList, // Ensure the state structure remains consistent
      };
    });
  };
    const handleConfirmDelete = () => {
    const names: string[] = selectedFiles["redirect"].map(
      (item) => item.name
    );
    mutation.mutate(names);
  };
   const handleCloseConfirmFile = () => {
    setConfirmDeleteFiles(false);
  };
    const getSelectedData = () => {
    let data: string[] = [];
    data = selectedFiles["redirect"].map((item) => item.name);
    return { data };
  };
  const handleOpenConfirmFile = () => {
    setConfirmDeleteFiles(true);
  };
  return apiFailed || filesError ? (
    <SomethingWentWrong onRetry={handleRetry} isLoading={loadingFiles} />
  ) : (
    <Main
      open={true}
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        overflowY: "auto",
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
        }}
      >
        <Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <Typography
              variant={"h5"}
              sx={{
                fontWeight: 600,
                fontFamily: "Montserrat",
                fontSize: "20px",
                textTransform: "capitalize",
              }}
            >
              HTTP Redirect
            </Typography>
          </Box>
        </Box>
        {data?.data && data?.data.length > 0 && (
          <FileProgressBtn
            uploadFunction={multiUploadNonClassifiedFiles}
            type={"redirect"}
            onSuccess={onSuccess}
            acceptedFileTypes=".txt,*"
            buttonIcon="upload"
            disabled={false}
            handleLocalServer={handleLocalServer}
            btnTitleElement={
              <Box sx={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <Typography
                  variant="h1"
                  sx={{
                    fontSize: "14px",
                    fontWeight: 600,
                    lineHeight: "20px",
                  }}
                >
                  Upload File
                </Typography>
                <SvgComponent
                  icon="ExpandMore"
                  style={{ fill: "currentcolor" }}
                />
              </Box>
            }
          />
        )}
      </Paper>
      <Stack
        sx={{
          flex: 1,
          paddingX: "6px",
          paddingY: "8px",
          paddingBottom: "0px",
        }}
      >
        <Paper
          sx={{
            flex: 1,
            padding: "4px 12px",
            borderRadius: "8px",
            boxShadow: theme.customShadows.md,
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          <Box
            sx={{
              flex: 1,
            }}
          >
            <SearchInputs
              colorBlue
              value={searchHttp}
              handleSearch={(e) => {
                setSearchHttp(e.target.value);
                debounceName(e.target.value, setDebounceSearchHttp);
              }}
              placeholder="Search by File Name"
              onClear={() => {
                setSearchHttp("");
                setDebounceSearchHttp("");
              }}
            />
          </Box>
     <HeaderBtn
                title="Delete"
                icon="delete"
                color={"error"}
                handleOnclick={handleOpenConfirmFile}
                disabled={
                   ccsConfig?.ccsStatus ||
                  selectedFiles["redirect"].length === 0 ||
                  selectedFilesApplied["redirect"].length > 0
                }
              />
        </Paper>
      </Stack>
      {/* <CommonDataGridTable
        columns={httpRedirectColumn(true)}
        rows={data?.data}
        loading={loadingFiles}
        getRowId={(row) => row.name.toString()}
        onRowSelectionModelChange={(newSelectionModel) => {
          handleSelectionChange(newSelectionModel as string[]);
        }}
        isRowSelectable={(params) => {
          return !(params.row?.name === "SHUNTING Policy");
        }}
        rowSelectionModel={selectedRows.map(
          (name) =>
            data?.data.find((row) => row.name === name)?.name.toString() || ""
        )}
        slots={{
          noRowsOverlay: () =>
            CustomNoRowsOverlay(
              !!ccsConfig?.ccsStatus,
              handleLocalServer,
              onSuccess
            ),
        }}
        tablePaginationProps={{
          rowsPerPageOptions: [30, 35, 40],
          count: data?.totalCount || 0,
          page: HDenyPage,
          onPageChange: handleChangePage,
          rowsPerPage: HDenyRowsPerpage,
          onRowsPerPageChange: handleChangeRowsPerPage,
        }}
      /> */}
   <AppDrawer
        drawerOpen={openFileHistory}
        handleDrawerClose={handleUploadCancel}
        title={selectedFile}
        showActions={true}
        actionDefaultTitle="download"
        icon1="download_2"
        handleOnClick={handleDownloadHistoryFiles}
        mediumWidth
        disabledDefaultBtn={selectedHistoryFiles["redirect"].length === 0}
        headerComponent={
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: "6px",
            }}
          >
            <Typography sx={{ fontSize: "16px", color: "text.primary" }}>
              File History-{" "}
              <Typography
                sx={{ color: "text.secondary", fontSize: "14px" }}
                component="span"
              >
                {selectedFile}
              </Typography>
            </Typography>
            <Typography
              variant="h1"
              sx={{ color: "text.secondary", fontSize: "12px" }}
            >
              Last 5 Uploaded Files
            </Typography>
          </Box>
        }
        content={
          <Box
            sx={{
              borderRadius: "16px",
              backgroundColor: "background.contentBgColor",
              border: "4px solid #fff",
              borderColor: "background.paper",
              // borderTopWidth: "0px",
              overflowY: "auto",
              height: "100%",
              boxShadow: theme.customShadows.md,
              display: "flex",
              flexDirection: "column",
              gap: "1.5px",
              width: "100%",
            }}
          >
            {fileHistory.length === 0 && (
              <Box
                sx={{
                  width: "100%",
                  height: "100%",
                  display: "grid",
                  placeItems: "center",
                }}
              >
                <Typography>No History</Typography>
              </Box>
            )}
            {fileHistory.length > 0 &&
              fileHistory?.map((item: CategoryFile, index) => {
                return (
                  <Paper
                    key={item.id}
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      padding: "12px 0px",
                      gap: "32px",
                      borderRadius: "8px",
                      boxShadow: theme.customShadows.md,
                      // justifyContent:'space-around',
                      cursor: "pointer",
                    }}
                    onClick={() => handleHistoryRowCheck(item, "redirect")}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                      }}
                    >
                      <Checkbox
                        checked={selectedHistoryFiles["redirect"]?.some(
                          (file) => file.id === item.id
                        )}
                        onChange={() =>
                          handleHistoryRowCheck(item, "redirect")
                        }
                        onClick={(e: any) => e.preventDefault()}
                      />
                      <Typography
                        sx={{ fontSize: "14px", color: "text.secondary" }}
                      >
                        {item.name}
                      </Typography>
                    </Box>
                    <Typography>
                      {byteToUnitConverterGraph(Number(item.size))}
                    </Typography>
                    {/* <Typography>{item.count}</Typography> */}
                    <Typography
                      sx={{ fontSize: "14px", color: "text.secondary" }}
                    >
                      {getFormattedDate(item.updatedAt)}
                    </Typography>
                  </Paper>
                );
              })}
          </Box>
        }
      />
      <AppDrawer
        drawerOpen={openFileProfiles}
        handleDrawerClose={handleFileProfilesCancel}
        title={selectedSinglefile}
        smallerWidth
        headerComponent={
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: "6px",
              alignItems: "flex-start",
            }}
          >
            <Typography sx={{ fontSize: "16px", color: "text.primary" }}>
              File Status-{" "}
              <Typography
                sx={{ color: "text.secondary", fontSize: "14px" }}
                component="span"
              >
                {selectedSinglefile}
              </Typography>
            </Typography>
            <Typography
              variant="h1"
              sx={{ color: "text.secondary", fontSize: "12px" }}
            >{`Linked to ${singleFile?.profiles.length} Profiles`}</Typography>
          </Box>
        }
        content={
          <Box
            sx={{
              borderRadius: "0px 0px 16px 16px",
              backgroundColor: "background.contentBgColor",
              border: "4px solid #fff",
              borderColor: "background.paper",
              borderTopWidth: "0px",
              overflowY: "auto",
              height: "100%",
              boxShadow: theme.customShadows.md,
              display: "flex",
              flexDirection: "column",
              gap: "1.5px",
              width: "100%",
            }}
          >
            {singleFile &&
              singleFile?.profiles?.map((item, index) => {
                return (
                  <Paper
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      padding: "12px 16px",
                      gap: "32px",
                      borderRadius: "8px",
                      boxShadow: theme.customShadows.md,
                      justifyContent: "space-between",
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        color: singleFile.status ? "#2196F3" : "text.secondary",
                      }}
                    >
                      <SvgComponent
                        icon="attachFiles"
                        style={{ fill: "currentcolor" }}
                      />
                      <Typography
                        sx={{
                          color: "text.primary",
                          fontSize: "14px",
                        }}
                      >
                        {item.name}
                      </Typography>
                    </Box>
                    <Typography
                      sx={{
                        color: "text.secondary",
                        fontSize: "14px",
                      }}
                    >
                      {getFormattedDate(item.updated_at)}
                    </Typography>
                  </Paper>
                );
              })}
            {singleFile?.profiles.length === 0 && (
              <Box
                sx={{
                  width: "100%",
                  height: "100%",
                  display: "grid",
                  placeItems: "center",
                }}
              >
                No Profiles
              </Box>
            )}
          </Box>
        }
      />
           <CommonDataGridTable<CategoryFile>
                    columns={httpRedirectColumn(true)}
                    rows={categoryFiles}
                    loading={loadingFiles}
                    slots={{
                      noRowsOverlay: () =>
                    CustomNoRowsOverlay(
              !!ccsConfig?.ccsStatus,
              handleLocalServer,
              onSuccess
            ),
                    }}
                    rowHeight={50}
                    shadowHover={true}
                 tablePaginationProps={{
          rowsPerPageOptions: [30, 35, 40],
          count: data?.totalCount || 0,
          page: HDenyPage,
          onPageChange: handleChangePage,
          rowsPerPage: HDenyRowsPerpage,
          onRowsPerPageChange: handleChangeRowsPerPage,
        }}
                  />
      <LocalServerFilesModal
        open={openLocalServer}
        handleClose={handleCancelLocalServer}
        handleSave={handleSaveLocalServerFiles}
        apiLoading={isServerFilePending}
        localServerFiles={localServerFiles}
        localServerFilesLoading={localServerFilesLoading}
        selectedLocalFiles={selectedLocalFiles}
        setSelectedLocalFiles={setSelectedLocalFiles}
      />
      <ConfirmSelectedDailog
        open={!!confirmDilog?.open}
        handleClose={() => setConfirmDilog(null)}
        data={selectedRows}
        dialogTitle={"Http redirect Files"}
        totalCount={data?.data.length}
        handleRemoveItem={(name) => {
          const updatedRows = selectedRows.filter((item) => item !== name);
          setSelectedRows(updatedRows);
        }}
        handleDelete={() => {
          mutation.mutate(selectedRows);
        }}
        apiLoading={mutation.isPending}
      />
         <ConfirmSelectedDailog
              open={confirmDeleteFiles}
              handleClose={handleCloseConfirmFile}
              data={getSelectedData().data}
              dialogTitle={"Http redirect Files"}
              totalCount={getSelectedData().data.length}
              handleRemoveItem={handleRemoveFile}
              handleDelete={handleConfirmDelete}
              apiLoading={mutation.isPending}
            />
    </Main>
  );
};

export default HttpRedirect;
