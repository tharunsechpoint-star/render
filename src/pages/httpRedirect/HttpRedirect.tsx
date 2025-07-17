import {
  alpha,
  Box,
  CircularProgress,
  IconButton,
  Paper,
  Stack,
  TextField,
  Tooltip,
  Typography,
  useTheme,
} from "@mui/material";
import type {
  GridColDef,
  GridRenderCellParams,
  GridTreeNodeWithRender,
} from "@mui/x-data-grid";
import React, { Fragment, useEffect, useMemo, useState } from "react";
import CustomOutlinedInput from "../../components/OutlinedInput";
import SvgComponent from "../../components/SvgComponent";
import { Main } from "../../components/buttons/drawer/InnerDrawer";
import SearchInputs from "../../components/SearchInputs";
import CommonDataGridTable from "../../components/CommonDataGridTable";
import EmptyPage from "../../components/EmptyPage";
import AutoFileProgressBtn from "../../components/button/AutoFileProgressBtn";
import {
  deleteFile,
  getFilesByCategory,
  multiUploadNonClassifiedFiles,
  postLocalServerFiles,
  updateRedirectUri,
} from "../webFiltering/urlService";
import FileProgressBtn from "../../components/button/FileProgressBtn";
import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import type {
  CategoryFile,
  localServerFile,
  payloadLocalServerFiles,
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
            type={"http"}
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
  const [redirectUriInput, setRedirectUriInput] = useState<string>("");
  const [openLocalServer, setOpenLocalServer] = useState<boolean>(false);
  const [selectedLocalFiles, setSelectedLocalFiles] = useState<
    localServerFile[]
  >([]);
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
      "http",
      HDenyRowsPerpage,
      HDenyPage,
      debounceSearchHttp,
    ],
    queryFn: () =>
      getFilesByCategory(
        "http",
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
      const error:any = response;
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

  const httpRedirectColumn: GridColDef[] = [
    {
      field: "name",
      headerName: "File Name",
      flex: 1,
    },
    {
      field: "count",
      headerName: "Count",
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
            <Typography
              variant="h1"
              color={theme.palette.info.main}
              sx={{
                fontSize: "14px",
                fontWeight: "bold",
              }}
            >
              {params.value}
            </Typography>
          </Box>
        );
      },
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
              value={
                isEditing ? redirectUriInput : params.row.redirectUri || ""
              }
              onChange={(e) => {
                if (e.target.value === "") {
                  setEditingRedirectUriId(null);
                }
                setRedirectUriInput(e.target.value);
                setEditingRedirectUriId(params.row.id);
              }}
              onBlur={() => {
                if (redirectUriInput.trim() === "") {
                  setEditingRedirectUriId(null);
                }
              }}
              onKeyDown={(e) => {
                e.stopPropagation();
                // if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                //   e.stopPropagation();
                // }
              }}
              sx={{ mt: "4px" }}
            />
          </form>
        );
      },
    },
    {
      field: "actions",
      headerName: "",
      minWidth: 142,
      renderCell: (params) => (
        <Box
          //   className="hoverView"
          sx={{
            width: "100%",
            height: "100%",
          }}
        >
          <Box
            sx={{
              width: "100%",
              height: "100%",
              display: "flex",
              justifyContent: "space-around",
              alignItems: "center",
              gap:1,
            }}
          >
            {editingRedirectUriId && editingRedirectUriId === params.row.id ? (
              isUpdating ? (
                <CircularProgress size={22} />
              ) : (
                <>
                <Tooltip title={"update"}>
                  <IconButton
                    color="success"
                    size="small"
                    onClick={() => submitRedirect(params)}
                    sx={{
                      backgroundColor: alpha(theme.palette.primary.main, 0.16),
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
                <Tooltip title={"cancel"}>
                      <IconButton size="small" onClick={()=>{
                        setEditingRedirectUriId(null);
                      }}>
                        <SvgComponent icon="close" style={{fill:'currentcolor'}} />
                      </IconButton>
                </Tooltip>
                </>
              )
            ) : null}
            <FileProgressBtn
              uploadFunction={multiUploadNonClassifiedFiles}
              type={"http"} // Your category value goes here
              onSuccess={onSuccess}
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
                  "& .icon": { width: "20px", height: "20px" },
                },
              }}
              fileName={params.row.name}
              disabled={!!ccsConfig?.ccsStatus}
            />
          </Box>
        </Box>
      ),
    },
  ];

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
      setConfirmDilog({ open: false });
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
      type: "http",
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
          // <AutoFileProgressBtn
          //   uploadFunction={multiUploadNonClassifiedFiles}
          //   onSuccess={onSuccess}
          //   acceptedFileTypes=".txt,*"
          //   buttonIcon="upload"
          //   btnTitleElement={
          //     <Box sx={{ display: "flex", alignItems: "center", gap: "8px" }}>
          //       <Typography
          //         variant="h1"
          //         sx={{
          //           fontSize: "14px",
          //           fontWeight: 600,
          //           lineHeight: "20px",
          //         }}
          //       >
          //         Upload File
          //       </Typography>
          //       <SvgComponent
          //         icon="ExpandMore"
          //         style={{ fill: "currentcolor" }}
          //       />
          //     </Box>
          //   }
          // />
          <FileProgressBtn
            uploadFunction={multiUploadNonClassifiedFiles}
            type={"http"} // Your category value goes here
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
            color={"error"}
            icon="delete"
            disabled={selectedRows.length === 0}
            handleOnclick={() => handleDelete()}
          />
        </Paper>
      </Stack>
      <CommonDataGridTable
        columns={httpRedirectColumn}
        rows={data?.data}
        loading={loadingFiles}
        checkboxSelection
        getRowId={(row) => row.name.toString()}
        onRowSelectionModelChange={(newSelectionModel) => {
          handleSelectionChange(newSelectionModel as string[]);
        }}
        isRowSelectable={(params) => {
          // Disable checkbox for SHUNTING policy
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
      {/* <ConfirmModal
        open={!!confirmDilog?.open}
        btnTitle="delete"
        color={"error"}
        handleModalClose={() => {
          setConfirmDilog(null);
        }}
        handleOperation={() => {}}
        deleteItemName={confirmDilog?.name}
        headerTitle="Confirm Delete"
        headerSubText="Are you sure you want to delete the device configuration?"
      /> */}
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
    </Main>
  );
};

export default HttpRedirect;
