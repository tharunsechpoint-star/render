import {
  alpha,
  Autocomplete,
  Box,
  Checkbox,
  CircularProgress,
  ClickAwayListener,
  Collapse,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Paper,
  Radio,
  Stack,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
  Zoom,
} from "@mui/material";
import type { Theme } from "@mui/material";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  deleteFile,
  downloadFiles,
  getFileCategories,
  getFilesByCategory,
  getHistoryFiles,
  getLocalServerFiles,
  getSingleFileDetails,
  multiUploadNonClassifiedFiles,
  postLocalServerFiles,
  updateRedirectUri,
  uploadNonClassifiedFile,
} from "./urlService";
import {
  Fragment,
  useEffect,
  useState,
  useContext,
  useCallback,
  useMemo,
} from "react";
import type { ReactNode } from "react";
import type {
  CategoryFile,
  localServerFile,
  NonClassifiedCategory,
  payloadLocalServerFiles,
  SingleFile,
} from "./UrlInterface";
import { drawerWidth } from "../../utils/constants";
import SvgComponent from "../../components/SvgComponent";
import HoveredToolTip from "../../components/HoveredToolTip";
import { format } from "date-fns";
import type {
  GridColDef,
  GridRenderCellParams,
  GridTreeNodeWithRender,
} from "@mui/x-data-grid";
import HeaderBtn from "../../components/header/HeaderBtn";
import SearchInputs from "../../components/SearchInputs";
import EmptyPage from "../../components/EmptyPage";
import CommonDataGridTable from "../../components/CommonDataGridTable";

import {
  byteToUnitConverter,
  byteToUnitConverterGraph,
  getFormattedDate,
} from "../../common/helper/helper";
import type { SxProps } from "@mui/material";
import AppDrawer from "../../components/AppDrawer";
import ConfirmSelectedDailog from "../../components/ConfirmSelectedDailog";
import FileProgressBtn from "../../components/button/FileProgressBtn";
import { useToast } from "../../components/snackBar/SnackBarComponent";
import { Main } from "../../components/buttons/drawer/InnerDrawer";
import SomethingWentWrong from "../../components/SomethingWentWrong";
import { useCcsConfig, useLocalServerFile } from "../../hooks/useCcsConfig";
import CommonModal from "../../components/modal/CommonModal";
import CustomFormControlLabel from "../../components/CustomFormControlLabel";
import DotComponent from "../../components/DotComponent";
import { TransitionGroup } from "react-transition-group";
import { CheckCircleOutline } from "@mui/icons-material";
import { act } from "@testing-library/react";
import LocalServerFilesModal from "../../components/modal/LocalServerFilesModal";
import ByPassComponent from "./ByPassComponent";

const CustomNoRowsOverlay = (
  category: string | undefined,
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
        title="No URL/IP Files are Uploaded !!"
        subTitle={
          <Typography component="div">
            Upload files for each category separately
            <Typography component="div">
              Supported formats to upload:{" "}
              <Typography
                component="span"
                sx={{
                  color: theme.palette.info.light,
                }}
              >
                .txt
              </Typography>
            </Typography>
          </Typography>
        }
        buttonComponent={
          <FileProgressBtn
            uploadFunction={multiUploadNonClassifiedFiles}
            type={category}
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

const UrlFileUpload = () => {
  const theme = useTheme();
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [innerDrawerOpen, setInnerDrawerOpen] = useState(true);
  const [searchHAllow, setSearchHAllow] = useState("");
  const [searchHDeny, setSearchHDeny] = useState("");
  const [searchUDeny, setSearchUDeny] = useState("");
  const [searchipv4Deny, setSearchipv4Deny] = useState("");
  const [searchipv6Deny, setSearchipv6Deny] = useState("");
  const [debouncedHAllowSearch, setDebouncedHAllowSearch] = useState(
    searchHAllow
  );
  const [debouncedHDenySearch, setDebouncedHDenySearch] = useState(searchHDeny);
  const [debouncedUDenySearch, setDebouncedUDenySearch] = useState(searchUDeny);
  const [debouncedipv4DenySearch, setDebouncedipv4DenySearch] = useState(
    searchipv4Deny
  );
  const [debouncedipv6DenySearch, setDebouncedipv6DenySearch] = useState(
    searchipv6Deny
  );

  const [openFileHistory, setOpenFileHistory] = useState<boolean>(false);
  const [openFileProfiles, setOpenFileProfiles] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<{ value: number; name: string }>({
    value: 0,
    name: "hashed",
  });
  const [selectedFile, setSelectedFile] = useState<string | undefined>(
    undefined
  );
  const [selectedSinglefile, setSelectedSingleFile] = useState<
    string | undefined
  >(undefined);
  const [selectedFiles, setSelectedFiles] = useState<
    Record<string, CategoryFile[]>
  >({
    hashed: [],
 
    url: [],
    ipv4: [],
    ipv6: [],
  });
  const [selectedFilesApplied, setSelectedFilesApplied] = useState<
    Record<string, CategoryFile[]>
  >({
    hashed: [],
 
    url: [],
    ipv4: [],
    ipv6: [],
  });

  const [selectedHistoryFiles, setSelectedHistoryFiles] = useState<
    Record<string, CategoryFile[]>
  >({
    hashed: [],
  
    url: [],
    ipv4: [],
    ipv6: [],
  });
  const [totalHDenyCount, setTotalHDenyCount] = useState<number>(0);
  const [HDenyPage, setHDenyPage] = useState<number>(0);
  const [HDenyRowsPerpage, setHDenyRowsPerPage] = useState<number>(30);
  const [confirmDeleteFiles, setConfirmDeleteFiles] = useState<boolean>(false);
  const [apiFailed, setApiFailed] = useState(false);
  const [openLocalServer, setOpenLocalServer] = useState<boolean>(false);
  const [selectedLocalFiles, setSelectedLocalFiles] = useState<
    localServerFile[]
  >([]);
  const [searchLocalFiles, setSearchLocalFiles] = useState<string>("");
  const [editingRedirectUriId, setEditingRedirectUriId] = useState<
    string | null
  >(null);
  const [redirectUriInput, setRedirectUriInput] = useState<string>("");

  const handleConfirmRedirectUri = (id: string) => {
    // Update the row in state or call an API to save it
    setEditingRedirectUriId(null);
  };

  const {
    data: ccsConfig,
    isLoading: ccsLoading,
    isError: ccsError,
    error,
    refetch: refetchCcs,
  } = useCcsConfig();

  const getsearchText = () => {
    if (activeTab.value === 0) {
      return searchHAllow;
    } else if (activeTab.value === 1) {
      return searchHDeny;
    } else if (activeTab.value === 2) {
      return searchUDeny;
    } else if (activeTab.value === 3) {
      return searchipv4Deny;
    } else if (activeTab.value === 4) {
      return searchipv6Deny;
    }
  };
  const setSearchText = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (activeTab.value === 0) {
      setSearchHAllow(value);
    } else if (activeTab.value === 1) {
      setSearchHDeny(value);
    } else if (activeTab.value === 2) {
      setSearchUDeny(value);
    } else if (activeTab.value === 3) {
      setSearchipv4Deny(value);
    } else if (activeTab.value === 4) {
      setSearchipv6Deny(value);
    }
  };
  const getFormattedDate = (date: string) => {
    const parsedDate = new Date(date);
    return format(parsedDate, "dd MMM yyyy hh:mm a");
  };
  const {
    data: fileCategories = [],
    isLoading: loadingCategories,
    error: categoriesError,
    isError,
    refetch,
  } = useQuery<
    { data: NonClassifiedCategory[]; message: string },
    Error,
    NonClassifiedCategory[]
  >({
    queryKey: ["fileCategories"],
    queryFn: getFileCategories,
    select: (response) => response.data,
    // refetchInterval: 10000,
    refetchIntervalInBackground: false,
    // retry: false,
  });
  const getFileByCategory = (category: string) =>
    (fileCategories.length &&
      (fileCategories.find(
        (item) => item.category === category
      ) as NonClassifiedCategory)) ||
    null;
  const hashed_File = getFileByCategory("hashed") || null;
  const url_File = getFileByCategory("url") || null;
  const ipv4_File = getFileByCategory("ipv4") || null;
  const ipv6_File = getFileByCategory("ipv6") || null;

  const defaultCategories: NonClassifiedCategory[] = [
    {
      id: 1,
      category: "hashed",
      fileName: hashed_File?.fileName || "",
      numberOfFile: hashed_File?.numberOfFile || 0,
      updatedAt: hashed_File?.updatedAt || "",
    },
  
    {
      id: 3,
      category: "url",
      fileName: url_File?.fileName || "",
      numberOfFile: url_File?.numberOfFile || 0,
      updatedAt: url_File?.updatedAt || "",
    },
    {
      id: 4,
      category: "ipv4",
      fileName: ipv4_File?.fileName || "",
      numberOfFile: ipv4_File?.numberOfFile || 0,
      updatedAt: ipv4_File?.updatedAt || "",
    },
    {
      id: 5,
      category: "ipv6",
      fileName: ipv6_File?.fileName || "",
      numberOfFile: ipv6_File?.numberOfFile || 0,
      updatedAt: ipv6_File?.updatedAt || "",
    },
  ];
  const selectedCategory = defaultCategories?.[activeTab.value]?.category;

  const getDebounceText = () => {
    if (activeTab.value === 0) {
      return debouncedHAllowSearch;
    } else if (activeTab.value === 1) {
      return debouncedHDenySearch;
    } else if (activeTab.value === 2) {
      return debouncedUDenySearch;
    } else if (activeTab.value === 3) {
      return debouncedipv4DenySearch;
    } else if (activeTab.value === 4) {
      return debouncedipv6DenySearch;
    }
  };

  const setDebounceText = () => {
    if (activeTab.value === 0) {
      setDebouncedHAllowSearch(searchHAllow);
    } else if (activeTab.value === 1) {
      setDebouncedHDenySearch(searchHDeny);
    } else if (activeTab.value === 2) {
      setDebouncedUDenySearch(searchUDeny);
    } else if (activeTab.value === 3) {
      setDebouncedipv4DenySearch(searchipv4Deny);
    } else if (activeTab.value === 4) {
      setDebouncedipv6DenySearch(searchipv6Deny);
    }
  };
  // Update `debouncedSearch` after 500ms when `searchHDeny` changes
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebounceText();
    }, 500);

    return () => clearTimeout(handler);
  }, [searchHAllow, searchHDeny, searchUDeny, searchipv4Deny, searchipv6Deny]);

  // Second API call: Fetch files based on selected category (Only runs when `fileCategories` is ready)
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
      selectedCategory,
      HDenyRowsPerpage,
      HDenyPage,
      getDebounceText(),
    ],
    queryFn: () =>
      getFilesByCategory(
        selectedCategory,
        HDenyRowsPerpage,
        HDenyPage,
        getDebounceText()
      ),
    // select: (response) => {
    //   return response.data
    // },
    refetchInterval: 10000,
    retry: false,
    enabled: !!selectedCategory, // Prevents execution until `selectedCategory` is available
  });

  const categoryFiles = data?.data ?? [];
  const message = data?.message ?? "";
  const totalCount = data?.totalCount ?? 0;

  // const handleUploadSuucess = (success: boolean) => {
  //   console.log(success);
  //   if (success && selectedCategory) {
  //     queryClient.invalidateQueries({
  //       queryKey: ["categoryFiles", selectedCategory],
  //     }); // ✅ Correct
  //   }
  // };

  useEffect(() => {
    if (categoryFiles.length > 0) {
      if (defaultCategories[activeTab.value].category === "hashed") {
        setSelectedFile((prev) => prev);
      } else {
        setSelectedFile(categoryFiles[0].name);
      }
    } else {
      setSelectedFile("");
    }
  }, [categoryFiles, activeTab]);

  useEffect(() => {
    if (apiFailed && !filesError && !categoriesError && !ccsError) {
      setApiFailed(false);
    }
  }, [apiFailed, filesError, categoriesError, ccsError]);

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

  const { data: singleFile = null } = useQuery<
    { data: SingleFile; message: string },
    Error,
    SingleFile
  >({
    queryKey: ["singleFile", selectedSinglefile],
    queryFn: () =>
      getSingleFileDetails(
        selectedSinglefile,
        defaultCategories[activeTab.value].category
      ),
    select: (response) => response.data,
    enabled: !!selectedSinglefile,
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
      });
      setSelectedHistoryFiles({
        hashed: [],
    
        url: [],
        ipv4: [],
        ipv6: [],
      });
    },
  });

  if (fileHistoryError) {
    queryClient.setQueryData(["fileHistory"], []); // ✅ Clear data on failure
  }
  // if (categoriesError) {
  //   return <div>Error: {categoriesError.message}</div>;
  // }

  const handleSetTab = (item: NonClassifiedCategory, index: number) => {
    if (activeTab.value === index) {
      return;
    }
    setActiveTab({ value: index, name: item.category });
    setSelectedFile("");
  };

  useEffect(() => {
    if (singleFile && selectedFile !== null) {
      setOpenFileProfiles(true);
    }
  }, [singleFile, activeTab, selectedSinglefile]);

  const handleViewProfiles = (row: CategoryFile) => {
    setSelectedSingleFile(row.name);
  };
  // useEffect(() => {
  //   if (
  //     // fileHistory.length > 0 &&
  //     // defaultCategories[activeTab.value].category === "hashed" &&
  //     selectedFile === ""
  //   ) {
  //     setOpenFileHistory(true);
  //   }
  // }, [fileHistory, activeTab, selectedFile]);

  const handleOpenDrawer = (row: CategoryFile) => {
    setSelectedFile(row.name);
    setOpenFileHistory(true);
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
  };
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
        [category]: [], // always reset applied files when toggling
      };
    });
  };

  const handleSelectAllHistory = (category: string) => {
    setSelectedHistoryFiles((prev) => {
      const isAllSelected = prev[category]?.length === categoryFiles.length;
      return {
        ...prev,
        [category]: isAllSelected ? [] : categoryFiles, // Select all or clear selection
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
  const isIndeterminate =
    selectedFiles[activeTab.name]?.length > 0 &&
    selectedFiles[activeTab.name]?.length < categoryFiles.length;

  const isAllSelected =
    selectedFiles[activeTab.name]?.length > 0 &&
    selectedFiles[activeTab.name]?.length === categoryFiles.length;

  const isHistoryIndeterminate =
    selectedHistoryFiles[activeTab.name]?.length > 0 &&
    selectedHistoryFiles[activeTab.name]?.length < categoryFiles.length;

  const isHistoryAllSelected =
    selectedHistoryFiles[activeTab.name]?.length > 0 &&
    selectedHistoryFiles[activeTab.name]?.length === categoryFiles.length;

  const handleOnUploadSuccess = (success?: boolean, overwritten?: boolean) => {
    queryClient.invalidateQueries({
      queryKey: [
        "categoryFiles",
        selectedCategory,
        HDenyRowsPerpage,
        HDenyPage,
        debouncedHDenySearch,
      ],
    });
    queryClient.invalidateQueries({
      queryKey: ["fileCategories"],
    });
    if (overwritten && activeTab.name !== "hashed_deny") {
      queryClient.invalidateQueries({
        queryKey: ["fileHistory"],
      });
    }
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
      console.log(response);
      showToast(response.message || "Something went wrong", "error");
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

  const hashedDenyColumns = (showUnderLine: boolean): GridColDef[] => {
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
            onChange={() => handleSelectAll(activeTab.name)}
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
              checked={selectedFiles[activeTab.name]?.some(
                (file) => file.id === params.row.id
              )}
              onChange={() => handleRowCheck(params.row, activeTab.name)}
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
                {/* </Centered> */}
                <FileProgressBtn
                  uploadFunction={multiUploadNonClassifiedFiles}
                  type={activeTab.name} // Your category value goes here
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
                      borderRadius:'4px',
                      "& .icon": { width: "20px", height: "20px" },
                    },
                  }}
                  fileName={params.row.name}
                  disabled={!!ccsConfig?.ccsStatus}
                />

                {/* <HeaderBtn
                  title="Overwrite"
                  icon="upload"
                  buttonProps={{ variant: "outlined" }}
                /> */}
                <IconButton
                  sx={{
                    padding: "6px",
                    margin: "0",
                    color: params.row.isAttached ? "#2196F3" : "text.secondary",
                  }}
                  // disabled={params.row.isAttached}
                  onClick={() => handleViewProfiles(params.row)}
                >
                  <SvgComponent
                    icon={"attachFiles"}
                    style={{ fill: "currentcolor" }}
                  />
                </IconButton>
              </Box>
            </Centered>
          );
        },
      },
    ];

    // ✅ Conditionally add redirect_uri column
    if (["hashed_deny", "url"].includes(activeTab.name)) {
      columns.splice(4, 0, {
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
      });
    }

    // ✅ Add actions column

    return columns;
  };

  useEffect(()=>{
    console.log("editingRedirectUriId", editingRedirectUriId);
  },[editingRedirectUriId])

  // const hashedDenyColumns = (showUnderLine: boolean): GridColDef[] => [
  //   {
  //     field: "checkbox",
  //     headerName: "checkbox",
  //     // minWidth: 50,
  //     headerAlign: "center",
  //     align: "center",
  //     sortable: false,
  //     hideSortIcons: true,
  //     disableColumnMenu: true,
  //     maxWidth: 50,
  //     renderHeader: (params) => (
  //       <Checkbox
  //         sx={{
  //           padding: "0px",
  //           margin: 0,
  //         }}
  //         indeterminate={isIndeterminate}
  //         checked={isAllSelected}
  //         onChange={() => handleSelectAll(activeTab.name)}
  //       />
  //     ),
  //     renderCell(params) {
  //       // const disable = params.row.uriGroup.length > 0;
  //       // const tooltipText = disable ? `Belongs to a URL Group` : " ";
  //       return (
  //         // <Tooltip title={tooltipText} arrow>
  //         <span>
  //           <Checkbox
  //             sx={{
  //               padding: "0px",
  //               margin: 0,
  //             }}
  //             disabled={
  //               params.row.status === "inprogress" ||
  //               params.row.status === "deleting" ||
  //               params.row.status === "deleted"
  //             }
  //             // disabled={params.row.isAttached}
  //             checked={selectedFiles[activeTab.name]?.some(
  //               (file) => file.id === params.row.id
  //             )}
  //             onChange={() => handleRowCheck(params.row, activeTab.name)}
  //           />
  //         </span>
  //         // </Tooltip>
  //       );
  //     },
  //   },
  //   {
  //     field: "name",
  //     headerName: "File Name",
  //     minWidth: 200,
  //     flex: 1,
  //     renderCell: (params) => (
  //       <Centered>
  //         <Typography
  //           sx={{
  //             color: theme.palette.primary.main,
  //             textDecoration: showUnderLine ? "underline" : "none",
  //             height: "fit-content",
  //             cursor: showUnderLine ? "pointer" : "default",
  //           }}
  //           onClick={() => handleOpenDrawer(params.row)}
  //         >
  //           {params.value}
  //         </Typography>
  //       </Centered>
  //     ),
  //   },
  //   {
  //     field: "size",
  //     headerName: "File Size",
  //     minWidth: 150,
  //     renderCell: (params) => {
  //       const value = byteToUnitConverterGraph(Number(params.value));
  //       return (
  //         <Centered>
  //           <Typography
  //             sx={{
  //               fontSize: "14px",
  //               height: "fit-content",
  //             }}
  //           >
  //             {value}
  //           </Typography>
  //         </Centered>
  //       );
  //     },
  //   },
  //   {
  //     field: "count",
  //     headerName: "File Count",
  //     minWidth: 120,
  //     renderCell: (params) => (
  //       <Centered>
  //         <Typography
  //           sx={{
  //             height: "fit-content",
  //           }}
  //         >
  //           {params.value}
  //         </Typography>
  //       </Centered>
  //     ),
  //   },
  //   {
  //     field: "redirect_uri",
  //     headerName: "Redirect URI",
  //     minWidth: 200,
  //     flex: 1,
  //     renderCell: (params) => {
  //       const isEditing = editingRedirectUriId === params.row.id;
  //       return (
  //         <TextField
  //           size="small"
  //           fullWidth
  //           variant="outlined"
  //           value={isEditing ? redirectUriInput : params.row.redirect_uri || ""}
  //           onChange={(e) => {
  //             setRedirectUriInput(e.target.value);
  //             setEditingRedirectUriId(params.row.id);
  //             if(e.target.value==""){
  //               setEditingRedirectUriId(null)
  //             }
  //           }}
  //           sx={{mt:"4px"}}
  //           onBlur={() => {
  //             if (params.row.redirect_uri === redirectUriInput) {
  //               setEditingRedirectUriId(null);
  //             }
  //           }}
  //         />
  //       );
  //     },
  //   },

  //   {
  //     field: "status",
  //     headerName: "File Status",
  //     headerAlign: "center",
  //     minWidth: 120,
  //     renderCell: (params) => {
  //       const isInProgress = params.value === "inprogress";
  //       const isDeleting = params.value === "deleting";
  //       return (
  //         <Centered
  //           specialColor={
  //             isInProgress
  //               ? theme.palette.info.light
  //               : isDeleting
  //               ? theme.palette.error.light
  //               : undefined
  //           }
  //         >
  //           <Typography
  //             sx={{
  //               width: "100%",
  //               height: "fit-content",
  //               textTransform: "capitalize",
  //               fontWeight: 400,
  //               color: isInProgress
  //                 ? theme.palette.info.main
  //                 : isDeleting
  //                 ? theme.palette.error.light
  //                 : "text.primary",
  //               textAlign: "center",
  //             }}
  //           >
  //             {isInProgress
  //               ? "In Progress"
  //               : isDeleting
  //               ? "Deleting..."
  //               : params.value}
  //           </Typography>
  //         </Centered>
  //       );
  //     },
  //   },
  //   {
  //     field: "updatedAt",
  //     headerName: "Updated At",
  //     flex: 1,
  //     minWidth: 200,
  //     renderCell: (params) => renderTime(params.value as string),
  //   },
  //   {
  //     field: "action",
  //     headerName: "",
  //     flex: 1,
  //     minWidth: 120,
  //     renderCell: (params) => {
  //       return (
  //         <Centered
  //           sx={{
  //             justifyContent: "center",
  //           }}
  //         >
  //           <Box
  //             sx={{
  //               width: "100%",
  //               display: "flex",
  //               alignItems: "center",
  //               gap: "8px",
  //               justifyContent: "space-evenly",
  //             }}
  //           >
  //              {/* <Centered> */}
  //       {editingRedirectUriId&&editingRedirectUriId===params.row.id ? (
  //         <IconButton
  //           color="success"
  //           size="medium"
  //           onClick={async () => {
  //             if (!redirectUriInput || redirectUriInput === params.row.redirect_uri) {
  //               setEditingRedirectUriId(null);
  //               return;
  //             }

  //             try {
  //               await updateRedirectUri(params.row.name, redirectUriInput); // 👈 Call API
  //               showToast("Redirect URI updated successfully", "success");
  //               setEditingRedirectUriId(null);
  //               await refetchFiles(); // optional
  //             } catch (err) {
  //               console.error(err);
  //               showToast("Failed to update Redirect URI", "error");
  //             }
  //           }}
  //         >
  //           <CheckCircleOutline />
  //         </IconButton>
  //       ) : null}
  //     {/* </Centered> */}
  //             <FileProgressBtn
  //               uploadFunction={multiUploadNonClassifiedFiles}
  //               type={activeTab.name} // Your category value goes here
  //               onSuccess={handleOnUploadSuccess}
  //               acceptedFileTypes=".txt,*"
  //               buttonText="Overwrite"
  //               buttonIcon="upload"
  //               iconVariant={true}
  //               buttonProps={{
  //                 variant: "outlined",
  //                 sx: {
  //                   padding: "0px",
  //                   minWidth: "26px",
  //                   minHeight: "26px",
  //                   "& .icon": { width: "20px", height: "20px" },
  //                 },
  //               }}
  //               fileName={params.row.name}
  //               disabled={!!ccsConfig?.ccsStatus}
  //             />

  //             {/* <HeaderBtn
  //               title="Overwrite"
  //               icon="upload"
  //               buttonProps={{ variant: "outlined" }}
  //             /> */}
  //             <IconButton
  //               sx={{
  //                 padding: "6px",
  //                 margin: "0",
  //                 color: params.row.isAttached ? "#2196F3" : "text.secondary",
  //               }}
  //               // disabled={params.row.isAttached}
  //               onClick={() => handleViewProfiles(params.row)}
  //             >
  //               <SvgComponent
  //                 icon={"attachFiles"}
  //                 style={{ fill: "currentcolor" }}
  //               />
  //             </IconButton>
  //           </Box>
  //         </Centered>
  //       );
  //     },
  //   },
  // ];

  const handleDownloadFiles = () => {
    // console.log("selectedFiles", selectedFiles);
    // console.log("selectedFilesHistory", selectedHistoryFiles);
    const activeCategory = activeTab.name;
    const fileGroups: string[][] = [];
    if (activeCategory !== "hashed_deny") {
      const selectedCategoryFiles =
        selectedFiles[activeCategory]?.map((file) => file.name) || [];
      const selectedHistoryCategoryFiles =
        selectedHistoryFiles[activeCategory]?.map((file) => file.name) || [];

      selectedCategoryFiles.forEach((fileName) => {
        fileGroups.push([fileName, ...selectedHistoryCategoryFiles]);
      });

      mutate(fileGroups);
    } else {
      const fileGroups: string[][] = selectedFiles[
        activeCategory
      ].map((file) => [file.name]);

      console.log("fileGroups (Selected Files)", fileGroups);
      mutate(fileGroups);
    }
  };

  const handleDownloadHistoryFiles = () => {
    const activeCategory = activeTab.name;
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
  const handleOpenConfirmFile = () => {
    setConfirmDeleteFiles(true);
  };
  const handleCloseConfirmFile = () => {
    fileCategories;
    setConfirmDeleteFiles(false);
  };
  const getSelectedData = () => {
    let data: string[] = [];
    const category = defaultCategories[activeTab.value].category;
    data = selectedFiles[activeTab.name].map((item) => item.name);
    // data.push(...selectedHistoryFiles[activeTab.name].map(item=>item.name))
    return { data, title: category };
  };
  const handleRemoveFile = (item: string) => {
    setSelectedFiles((prevSelected) => {
      const updatedList =
        prevSelected[activeTab.name]?.filter(
          (selectedItem) => selectedItem.name !== item
        ) || [];

      // If the updated list is empty, trigger handleCloseConfirmFile
      if (updatedList.length === 0) {
        handleCloseConfirmFile();
      }

      return {
        ...prevSelected,
        [activeTab.name]: updatedList, // Ensure the state structure remains consistent
      };
    });
  };

  const mutation = useMutation({
    mutationFn: async (fileName: string[]) => {
      return deleteFile(fileName);
    },
    onSuccess: (data) => {
      setSelectedFiles((prev) => {
        return {
          ...prev,
          [activeTab.name]: [],
        };
      });
      setConfirmDeleteFiles(false);
      showToast(data.message, "success");
      handleOnUploadSuccess(); // Invalidate related queries
    },
    onError: (error) => {
      showToast(error.message);
      console.error("Error deleting file:", error);
    },
  });

  const handleConfirmDelete = () => {
    console.log(selectedFiles[activeTab.name]);
    const names: string[] = selectedFiles[activeTab.name].map(
      (item) => item.name
    );
    mutation.mutate(names);
  };

  const handleHDenyPageChange = (event: any, newPage: number) => {
    setHDenyPage(newPage);
  };
  const handleChangeHDenyRowsPerPage = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const rowsPerPage = parseInt(event.target.value, 10);
    setHDenyRowsPerPage(rowsPerPage);
  };

  const handleReftech = useCallback(async () => {
    setApiFailed(true);
    await refetch();
    await refetchFiles();
    await refetchCcs();
  }, [filesError, categoriesError, ccsError]);

  useEffect(() => {
    if (apiFailed && !filesError && !categoriesError && !ccsError) {
      setApiFailed(false);
    }
  }, [apiFailed, filesError, categoriesError, ccsError]);

  const {
    data: localServerFiles,
    isLoading: localServerFilesLoading,
    isError: isLocalServerFilesError,
    refetch: fetchLocalServerFiles,
  } = useLocalServerFile();

  const handleLocalServer = async () => {
    await fetchLocalServerFiles();
    setOpenLocalServer(true);
  };
  const handleCancelLocalServer = () => {
    setOpenLocalServer(false);
    setSelectedLocalFiles([]);
  };
  const {
    mutate: saveServerFiles,
    isPending: isServerFilePending,
  } = useMutation({
    mutationKey: ["postLocalServerFiles"],
    mutationFn: (payload: payloadLocalServerFiles) =>
      postLocalServerFiles(payload),
    onSuccess: (response) => {
      handleCancelLocalServer();
      handleOnUploadSuccess();
    },
    onError: (err: any) => {
      showToast(err.response.data.message || "Something went wrong", "error");
    },
  });
  const handleSaveLocalServerFiles = () => {
    console.log(defaultCategories[activeTab.value].category);
    const payload: payloadLocalServerFiles = {
      type: defaultCategories[activeTab.value].category,
      fileName: selectedLocalFiles.map((file) => file.fileName),
    };
    saveServerFiles(payload);
  };

  const belowLarge = useMediaQuery(theme.breakpoints.down("lg"));
  useEffect(() => {
    if (belowLarge && innerDrawerOpen) {
      // If below 'lg' and the drawer is open, toggle (close) it
      setInnerDrawerOpen((prev) => !prev);
    } else if (!belowLarge && !innerDrawerOpen) {
      // If above 'lg' and the drawer is closed, toggle (open) it
      setInnerDrawerOpen((prev) => !prev);
    }
  }, [belowLarge]);

  useEffect(() => {
    setEditingRedirectUriId(null);
    setRedirectUriInput("");
  }, [activeTab]);

  return apiFailed || filesError || categoriesError || ccsError ? (
    <SomethingWentWrong
      onRetry={handleReftech}
      isLoading={loadingFiles || loadingCategories}
    />
  ) : (
    <Box
      sx={{
        display: "flex",
        width: "100%",
        height: "100%",
        overflow: "hidden",
      }}
    >
      <Drawer
        sx={{
          zIndex: innerDrawerOpen ? 1 : 0,
          position: "relative",
          width: drawerWidth,
          flexShrink: 0,
          "& .MuiDrawer-paper": {
            width: drawerWidth,
            boxSizing: "border-box",
            borderRight: "1px solid transparent",
            borderColor: "divider",
          },
        }}
        variant="persistent"
        anchor="left"
        open={innerDrawerOpen ? true : false}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            // height: "92%",
            flex: 1,
            backgroundColor: "background.bgColor",
            overflow: "hidden",
          }}
        >
          <Box
            sx={{
              padding: "16px 24px",
              display: "flex",
              flexDirection: "column",
              gap: "8px",
            }}
          >
            <Box
              sx={{
                display: "flex",
                flexDirection: "row",
                justifyContent: "flex-start",
                gap: "12px",
                alignItems: "center",
                position: "relative",
              }}
            >
              <Box
                sx={{
                  padding: "5px",
                  borderRadius: "50%",
                  display: "flex",
                  alignItem: "center",
                  backgroundColor: alpha("#00BCD4", 0.16),
                }}
              >
                <SvgComponent
                  icon="folder"
                  style={{ fill: "#00BCD4", width: "22px", height: "22px" }}
                />
              </Box>
              <Typography
                variant={"h6"}
                sx={{
                  fontWeight: 600,
                  fontFamily: "Montserrat",
                  fontSize: "18px",
                  textTransform: "capitalize",
                }}
              >
                URL/IP File Upload
              </Typography>
            </Box>
          </Box>
          <Divider />
          <Box
            sx={{
              position: "relative",
              display: "flex",
              height: "100%",
              flexDirection: "column",
              overflowY: "auto",
            }}
          >
            <Box
              sx={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                overflowY: "auto",
                padding: "8px",
              }}
            >
              <Box
                sx={{
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  gap: "8px",
                  position: "relative",
                }}
              >
                {loadingCategories ? (
                  <Box
                    sx={{
                      width: "100%",
                      height: "100%",
                      display: "grid",
                      placeItems: "center",
                      position: "absolute",
                    }}
                  >
                    <CircularProgress />
                  </Box>
                ) : null}
                {defaultCategories?.map(
                  (item: NonClassifiedCategory, index: number) => (
                    <Paper
                      key={index}
                      sx={{
                        cursor: "pointer",
                        borderRadius: "8px",
                        padding: "12px",
                        display: "flex",
                        flexDirection: "column",
                        boxShadow:
                          activeTab.value === index
                            ? theme.customShadows.md
                            : theme.customShadows.sm,
                        backgroundColor:
                          activeTab.value === index
                            ? "initial"
                            : theme.palette.action.selected,
                        border: "1.5px solid",
                        borderColor:
                          activeTab.value === index
                            ? "primary.main"
                            : "transparent",
                        transition: "all 200ms ease-in",
                      }}
                      onClick={() => handleSetTab(item, index)}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                        }}
                      >
                        <Box
                          sx={{
                            flex: 1,
                            display: "flex",
                            alignItems: "center",
                            gap: "4px",
                            alignItem: "center",
                            color: "primary.main",
                          }}
                        >
                          <SvgComponent
                            icon="urlFile"
                            style={{ fill: "currentcolor" }}
                          />
                          <Typography
                            variant="h1"
                            sx={{
                              textTransform: "capitalize",
                              fontSize: "15px",
                              fontWeight: 600,
                              color: "text.secondary",
                            }}
                          >
                            {item.category === "hashed"
                              ? "Hashed"
                        
                              : item.category === "url"
                              ? "URL"
                              : item.category === "ipv4"
                              ? "IPv4"
                              : "IPv6"}
                          </Typography>
                        </Box>
                        {item.numberOfFile > 0 && (
                          <Typography
                            variant="h1"
                            sx={{
                              textTransform: "capitalize",
                              fontSize: "15px",
                              fontWeight: 600,
                              color: "primary.main",
                              minWidth: "88px",
                              textAlign: "left",
                              display: "flex",
                              alignItems: "center",
                            }}
                          >
                            {item.numberOfFile}{" "}
                            <Typography
                              variant="caption"
                              sx={{
                                fontFamily: "Montserrat",
                                fontSize: "12px",
                                color: "primary.main",
                                fontWeight: 600,
                              }}
                            >
                              "Files"
                            </Typography>
                          </Typography>
                        )}
                      </Box>
                      <Divider
                        sx={{ marginTop: "14px", marginBottom: "8px" }}
                      />
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap:'4px',
                        }}
                      >
                        <Typography
                          sx={{
                            flex: 1,
                            fontSize: "14px",
                            fontWeight: 500,
                            maxWidth: "172px",
                            overflow: "hidden",
                            textWrap:'nowrap',
                          }}
                        >
                          Last Uploaded File
                        </Typography>
                        <HoveredToolTip title={item.fileName as string} sx={{}}>
                          <Typography
                            sx={{
                              textTransform: "capitalize",
                              fontSize: "12px",
                              fontWeight: 600,
                              color: "text.secondary",
                              minWidth: "88px",
                              textAlign: "left",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "pre",
                              maxWidth:'130px',
                            }}
                          >
                            {item.fileName}
                          </Typography>
                        </HoveredToolTip>
                      </Box>
                      <Divider
                        sx={{ marginTop: "14px", marginBottom: "8px" }}
                      />
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                        }}
                      >
                        <Typography
                          sx={{
                            fontSize: "14px",
                            fontWeight: 500,
                            color: "text.secondary",
                          }}
                        >
                          Last uploaded time
                        </Typography>
                        <Typography
                          variant="body2"
                          sx={{
                            maxWidth: "88px",
                            color: "text.secondary",
                            fontWeight: 500,
                          }}
                        >
                          {item.updatedAt
                            ? getFormattedDate(item.updatedAt as string)
                            : "-"}
                        </Typography>
                      </Box>
                    </Paper>
                  )
                )}
              </Box>
            </Box>
          </Box>
        </Box>
      </Drawer>
      <Main
        open={innerDrawerOpen}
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
              <Tooltip title={innerDrawerOpen ? "close" : "open"}>
                <IconButton
                  aria-label="open drawer"
                  onClick={(e) => setInnerDrawerOpen((prev: boolean) => !prev)}
                >
                  {innerDrawerOpen ? (
                    <SvgComponent
                      icon="leftPanelClose"
                      style={{ fill: "currentcolor" }}
                    />
                  ) : (
                    <SvgComponent
                      icon="leftPanelOpen"
                      style={{ fill: "currentcolor" }}
                    />
                  )}
                </IconButton>
              </Tooltip>
              <Typography
                variant={"h5"}
                sx={{
                  fontWeight: 600,
                  fontFamily: "Montserrat",
                  fontSize: "20px",
                  textTransform: "capitalize",
                }}
              >
                {activeTab.name === "hashed"
                  ? "Hashed"
                  : activeTab.name === "url"
                  ? "URL"
                  : activeTab.name === "ipv4"
                  ? "IPv4"
                  : "IPv6"}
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
            <>
              <HeaderBtn
                title="Download"
                icon="download_2"
                color={"primary"}
                handleOnclick={handleDownloadFiles}
                disabled={
                  !(
                    selectedHistoryFiles[activeTab.name].length !== 0 ||
                    selectedFiles[activeTab.name].length !== 0
                  ) || isPending
                }
                apiLoading={isPending}
              />
              <HeaderBtn
                title="Delete"
                icon="delete"
                color={"error"}
                handleOnclick={handleOpenConfirmFile}
                disabled={
                  ccsConfig?.ccsStatus ||
                  selectedFiles[activeTab.name].length === 0 ||
                  selectedFilesApplied[activeTab.name].length > 0
                }
              />
            </>
          </Box>
        </Paper>
        <Stack sx={{ flex: 1, padding: "0px" }}>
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
                boxShadow: theme.customShadows.md,
              }}
            >
              <Box sx={{ flex: 1 }}>
                <SearchInputs
                  placeholder="Search Files"
                  value={getsearchText()}
                  handleSearch={setSearchText}
                  colorBlue
                  onClear={() => {
                    if (activeTab.value === 0) {
                      setSearchHAllow("");
                    } else if (activeTab.value === 1) {
                      setSearchHDeny("");
                    } else if (activeTab.value === 2) {
                      setSearchUDeny("");
                    } else if (activeTab.value === 3) {
                      setSearchipv4Deny("");
                    } else if (activeTab.value === 4) {
                      setSearchipv6Deny("");
                    }
                  }}
                />
              </Box>
              {categoryFiles.length > 0 && (
                <FileProgressBtn
                  uploadFunction={multiUploadNonClassifiedFiles}
                  type={activeTab.name} // Your category value goes here
                  onSuccess={handleOnUploadSuccess}
                  acceptedFileTypes=".txt,*"
                  buttonIcon="upload"
                  disabled={!!ccsConfig?.ccsStatus}
                  handleLocalServer={handleLocalServer}
                  btnTitleElement={
                    <Box
                      sx={{ display: "flex", alignItems: "center", gap: "8px" }}
                    >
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
          </Box>
          <Box
            sx={{
              flex: 1,
              overflow: "auto",
            }}
          >
            <CommonDataGridTable<CategoryFile>
              columns={hashedDenyColumns(true)}
              rows={categoryFiles}
              loading={loadingFiles}
              slots={{
                noRowsOverlay: () =>
                  CustomNoRowsOverlay(
                    activeTab.name,
                    !!ccsConfig?.ccsStatus,
                    handleLocalServer,
                    handleOnUploadSuccess
                  ),
              }}
              rowHeight={50}
              shadowHover={true}
              tablePaginationProps={{
                count: totalCount,
                page: HDenyPage,
                onPageChange: handleHDenyPageChange,
                rowsPerPage: HDenyRowsPerpage,
                onRowsPerPageChange: handleChangeHDenyRowsPerPage,
              }}
            />
          </Box>
          {/* // )} */}
          {/* {defaultCategories[activeTab.value].category === "hashed_deny" && (
            <Box
              sx={{
                flex: 1,
              }}
            >
              <CommonDataGridTable<CategoryFile>
                columns={hashedDenyColumns(true)}
                rows={categoryFiles}
                loading={loadingFiles}
                slots={{
                  noRowsOverlay: () =>
                    CustomNoRowsOverlay(
                      activeTab.name,
                      !!ccsConfig?.ccsStatus,
                      handleOnUploadSuccess
                    ),
                }}
                rowHeight={50}
                shadowHover={true}
                tablePaginationProps={{
                  count: totalCount,
                  page: HDenyPage,
                  onPageChange: handleHDenyPageChange,
                  rowsPerPage: HDenyRowsPerpage,
                  onRowsPerPageChange: handleChangeHDenyRowsPerPage,
                }}
              />
            </Box>
          )}
          {defaultCategories[activeTab.value].category === "url_deny" && (
            <Box
              sx={{
                flex: 1,
              }}
            >
              <CommonDataGridTable<CategoryFile>
                columns={hashedDenyColumns(true)}
                rows={categoryFiles}
                loading={loadingFiles}
                slots={{
                  noRowsOverlay: () =>
                    CustomNoRowsOverlay(
                      activeTab.name,
                      !!ccsConfig?.ccsStatus,
                      handleOnUploadSuccess
                    ),
                }}
                rowHeight={50}
                shadowHover={true}
                tablePaginationProps={{
                  count: totalCount,
                  page: HDenyPage,
                  onPageChange: handleHDenyPageChange,
                  rowsPerPage: HDenyRowsPerpage,
                  onRowsPerPageChange: handleChangeHDenyRowsPerPage,
                }}
              />
            </Box>
          )}
          {defaultCategories[activeTab.value].category === "ipv4_deny" && (
            <Box
              sx={{
                flex: 1,
              }}
            >
              <CommonDataGridTable<CategoryFile>
                columns={hashedDenyColumns(true)}
                rows={categoryFiles}
                loading={loadingFiles}
                slots={{
                  noRowsOverlay: () =>
                    CustomNoRowsOverlay(
                      activeTab.name,
                      !!ccsConfig?.ccsStatus,
                      handleOnUploadSuccess
                    ),
                }}
                rowHeight={50}
                shadowHover={true}
                tablePaginationProps={{
                  count: totalCount,
                  page: HDenyPage,
                  onPageChange: handleHDenyPageChange,
                  rowsPerPage: HDenyRowsPerpage,
                  onRowsPerPageChange: handleChangeHDenyRowsPerPage,
                }}
              />
            </Box>
          )}
          {defaultCategories[activeTab.value].category === "ipv6_deny" && (
            <Box
              sx={{
                flex: 1,
              }}
            >
              <CommonDataGridTable<CategoryFile>
                columns={hashedDenyColumns(true)}
                rows={categoryFiles}
                loading={loadingFiles}
                slots={{
                  noRowsOverlay: () =>
                    CustomNoRowsOverlay(
                      activeTab.name,
                      !!ccsConfig?.ccsStatus,
                      handleOnUploadSuccess
                    ),
                }}
                rowHeight={50}
                shadowHover={true}
                tablePaginationProps={{
                  count: totalCount,
                  page: HDenyPage,
                  onPageChange: handleHDenyPageChange,
                  rowsPerPage: HDenyRowsPerpage,
                  onRowsPerPageChange: handleChangeHDenyRowsPerPage,
                }}
              />
            </Box>
          )} */}
        </Stack>
      </Main>
      <AppDrawer
        drawerOpen={openFileHistory}
        handleDrawerClose={handleUploadCancel}
        title={selectedFile}
        showActions={true}
        actionDefaultTitle="download"
        icon1="download_2"
        handleOnClick={handleDownloadHistoryFiles}
        mediumWidth
        disabledDefaultBtn={selectedHistoryFiles[activeTab.name].length === 0}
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
                    onClick={() => handleHistoryRowCheck(item, activeTab.name)}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                      }}
                    >
                      <Checkbox
                        checked={selectedHistoryFiles[activeTab.name]?.some(
                          (file) => file.id === item.id
                        )}
                        onChange={() =>
                          handleHistoryRowCheck(item, activeTab.name)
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
      <ConfirmSelectedDailog
        open={confirmDeleteFiles}
        handleClose={handleCloseConfirmFile}
        data={getSelectedData().data}
        dialogTitle={getSelectedData().title}
        totalCount={getSelectedData().data.length}
        handleRemoveItem={handleRemoveFile}
        handleDelete={handleConfirmDelete}
        apiLoading={mutation.isPending}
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
    </Box>
  );
};

export default UrlFileUpload;
