import {
  Box,
  Button,
  FormHelperText,
  IconButton,
  Paper,
  Stack,
  styled,
  Typography,
  useTheme,
} from "@mui/material";
import type { SxProps, Theme } from "@mui/material";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import SomethingWentWrong from "../../components/SomethingWentWrong";
import EmptyPage from "../../components/EmptyPage";
import AppDrawer from "../../components/AppDrawer";
import CustomOutlinedInput from "../../components/OutlinedInput";
import SvgComponent from "../../components/SvgComponent";
import HeaderBtn from "../../components/header/HeaderBtn";
import type {
  dnsSafeSearchDetails,
  dnsViewDetails,
  dnsEditSafeSearchDetails,
} from "./dnsSafeSearchInterface";
import { Pattern } from "../../utils/patternEnum";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  createDns,
  deleteDnsSearch,
  getDnsDetails,
  isDnsExist,
  updateDns,
} from "./dnsSafeSearchService";
import { useToast } from "../../components/snackBar/SnackBarComponent";
import _ from "lodash";
import { Main } from "../../components/buttons/drawer/InnerDrawer";
import type { GridColDef } from "@mui/x-data-grid";
import {
  byteToUnitConverterGraph,
  getFormattedDate,
} from "../../common/helper/helper";
import CommonDataGridTable from "../../components/CommonDataGridTable";
import CommonModal from "../../components/modal/CommonModal";
import { useCcsConfig } from "../../hooks/useCcsConfig";
import SearchInputs from "../../components/SearchInputs";
import ConfirmModal from "../../components/ConfirmModal";

const VisuallyHiddenInput = styled("input")({
  clip: "rect(0 0 0 0)",
  clipPath: "inset(50%)",
  height: 1,
  overflow: "hidden",
  position: "absolute",
  bottom: 0,
  left: 0,
  whiteSpace: "nowrap",
  width: 1,
});
const checkNameExistsDebounced = _.debounce(
  (
    name: string,
    index: number,
    checkFn: (name: string, index: number) => void
  ) => {
    checkFn(name, index);
  },
  500
);
const checkEditNameExistsDebounced = _.debounce(
  (name: string, checkFn: (name: string) => void) => {
    checkFn(name);
  },
  500
);

const DnsSafeSearchView = () => {
  const theme = useTheme();
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [openEdit, setOpenEdit] = useState<boolean>(false);
  const [chunkSize, setChunkSize] = useState<number>(30);
  const [initialOffset, setInitialOffset] = useState<number>(0);
  const [searchText, setSearchText] = useState<string>("");
  const [debounceSearchText, setDebounceSearchText] = useState<string>("");
  const [openDrawer, setOpenDrawer] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<{
    open: boolean;
    name: string | null;
  }>({ open: false, name: null });
  const [dnsDetails, setDnsDetails] = useState<dnsSafeSearchDetails[]>([
    {
      name: "",
      file: null,
      ipv4: "",
      ipv6: "",
    },
  ]);
  const [dnsEditDetails, setDnsEditDetails] = useState<
    dnsEditSafeSearchDetails
  >({
    name: "",
    file: "",
    ipv4: "",
    ipv6: "",
  });
  const [dnsEditDetailsError, setDnsEditDetailsError] = useState<
    dnsEditSafeSearchDetails
  >({
    name: "",
    file: "",
    ipv4: "",
    ipv6: "",
  });
  const [dnsDetailsError, setDnsDetailsError] = useState<
    Record<string, string>[]
  >([{ name: "", file: "", ipv4: "", ipv6: "" }]);
  const [apiFailed, setApiFailed] = useState(false);

  const {
    data: ccsConfig,
    isLoading: ccsLoading,
    isError: isCcsError,
    refetch: refetchCcs,
  } = useCcsConfig();

  const checkNameExists = useCallback(
    async (name: string, index: number) => {
      const updatedErrors = [...dnsDetailsError];
      const { data } = await queryClient.fetchQuery({
        queryKey: ["isProfileExist", name],
        queryFn: () => isDnsExist(name),
      });
      if (data.isExists) {
        updatedErrors[index].name = "Name already exists";
      } else {
        updatedErrors[index].name = "";
      }
      console.log("Dns Name exists:", data);
      setDnsDetailsError(updatedErrors);
    },
    [queryClient, dnsDetailsError]
  );

  const handleChange = (
    index: number,
    field: keyof dnsSafeSearchDetails,
    value: string | File | null
  ) => {
    const updatedDnsDetails = [...dnsDetails];
    const updatedErrors = [...dnsDetailsError];

    // Handle the type correctly based on the field
    if (field === "file" && value instanceof File) {
      const fileExtension = value.name.split(".").pop()?.toLowerCase();
      if (fileExtension && !["txt"].includes(fileExtension)) {
        updatedErrors[index].file =
          "Invalid file type. Allowed: txt";
      } else {
        updatedDnsDetails[index][field] = value;
        updatedErrors[index].file = "";
      }
    } else if (field !== "file" && typeof value === "string") {
      updatedDnsDetails[index][field] = value;

      // Name field validation using Pattern regex
      const nameRegex = new RegExp(Pattern.NAME);
      if (field === "name" && !nameRegex.test(value)) {
        updatedErrors[index].name = "Invalid name format.";
      } else if (field === "name" && value.length < 4) {
        updatedErrors[index].name = "Name must be at least 4 characters.";
      } else {
        updatedErrors[index].name = "";
        // checkNameExists(value, index).then(
        //   (value) => (updatedErrors[index].name = value)
        // );
      }
      const ipRegex = new RegExp(Pattern.SCTPIP);
      if (field === "ipv4" && !ipRegex.test(value)) {
        updatedErrors[index].ipv4 = "Invalid IPv4 address.";
      } else {
        updatedErrors[index].ipv4 = "";
      }
      const ipv4Regex = new RegExp(Pattern.IPV6);
      if (field === "ipv6" && !ipv4Regex.test(value)) {
        updatedErrors[index].ipv6 = "Invalid IPv6 address.";
      } else {
        updatedErrors[index].ipv6 = "";
      }
    }

    setDnsDetails(updatedDnsDetails);
    setDnsDetailsError(updatedErrors);
    if (field !== "file" && typeof value === "string" && field === "name") {
      checkNameExistsDebounced(value, index, checkNameExists);
    }
  };

  const handleAddDns = () => {
    // Validate the first object before adding a new one
    const isValid = validateDnsDetails(dnsDetails[0]);
    if (!isValid) return;

    setDnsDetails([
      ...dnsDetails,
      { name: "", file: null, ipv4: "", ipv6: "" },
    ]);
    setDnsDetailsError([
      ...dnsDetailsError,
      { name: "", file: "", ipv4: "", ipv6: "" },
    ]);
  };

  const handleDeleteDetails = (index: number) => {
    const updatedDnsDetails = [...dnsDetails];
    const updatedErrors = [...dnsDetailsError];

    // Remove the item at the specified index
    updatedDnsDetails.splice(index, 1);
    updatedErrors.splice(index, 1);

    setDnsDetails(updatedDnsDetails);
    setDnsDetailsError(updatedErrors);
  };

  // Validate DNS Details (simple example, you can customize as needed)
  const validateDnsDetails = (item: dnsSafeSearchDetails): boolean => {
    const errors: Record<string, string> = {};

    if (!item.name) errors.name = "DNS Name is required";
    if (!item.file) errors.file = "File is required";
    if (!item.ipv4 && !item.ipv6) {
      errors.ipv4 = "At least one of IPv4 or IPv6 is required";
      errors.ipv6 = "At least one of IPv4 or IPv6 is required";
    }

    setDnsDetailsError([errors]);

    return Object.keys(errors).length === 0;
  };

  const { mutate, isPending } = useMutation({
    mutationKey: ["createDNS"],
    mutationFn: (payload: dnsSafeSearchDetails) => createDns(payload),
    onSuccess: async (response: any) => {
      showToast("DNS created successfully", "success", 3000, true);
      handleCloseDrawer();
      await refetch();
      await refetchCcs();
    },
    onError: (err: any) => {
      showToast(
        err.response.data.message.error || "Something went wrong",
        "error"
      );
    },
  });

  const handleFormSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    // Validate all items
    const isValid = dnsDetails.every(validateDnsDetails);
    if (isValid) {
      console.log("Form Submitted:", dnsDetails);
      mutate(dnsDetails[0]);
    } else {
      console.log("Form validation failed");
    }
  };

  const isAddButtonDisabled = dnsDetails.some(
    (item) => !item.name || !item.file || !item.ipv4 || !item.ipv6
  );
  const isSaveDisabled = dnsDetails.some(
    (detail, index) =>
      !detail.name ||
      !detail.file ||
      (!detail.ipv4 && !detail.ipv6) || // At least one of IPv4 or IPv6 is required
      Object.values(dnsDetailsError[index]).some((error) => error !== "")
  );

  const handleCloseDrawer = () => {
    setOpenDrawer(false);
    setDnsDetails([
      {
        name: "",
        file: null,
        ipv4: "",
        ipv6: "",
      },
    ]);
    setDnsDetailsError([{ name: "", file: "", ipv4: "", ipv6: "" }]);
  };
  const debouncedSetSearchText = useMemo(
    () => _.debounce((text: string) => setDebounceSearchText(text), 500),
    []
  );
  useEffect(() => {
    debouncedSetSearchText(searchText);
  }, [searchText]);

  const { data: dnsDetailsList, isLoading, isError, refetch } = useQuery<
    {
      data: dnsViewDetails[];
      length: number;
      message: string;
    },
    Error
  >({
    queryKey: ["getDnsDetails", chunkSize, initialOffset, debounceSearchText],
    queryFn: () => getDnsDetails(chunkSize, initialOffset, debounceSearchText),
    placeholderData: keepPreviousData,
    retry: false,
  });
  const data =
    dnsDetailsList?.data.map((prev) => {
      return {
        ...prev,
        ipv4: prev.ipv4 || "-",
        ipv6: prev.ipv6 || "-",
      };
    }) || [];
  const totalCount = dnsDetailsList?.length || 0;
  useEffect(() => {
    if (apiFailed && !isError && !isCcsError) {
      setApiFailed(false);
    }
  }, [apiFailed, isError, isCcsError]);
  const handleRetry = useCallback(async () => {
    setApiFailed(true); // ✅ Reset state before retrying
    await refetch();
    await refetchCcs();
    if (!isError) {
      setApiFailed(false); // ✅ Reset state before retrying
    }
  }, [isError]);

  const handlePageChange = (event: any, newPage: number) => {
    setInitialOffset(newPage);
  };
  const handleChangeRowsPerPage = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const rowsPerPage = parseInt(event.target.value, 10);
    setChunkSize(rowsPerPage);
  };

  const renderTime = (date: string) => {
    return (
      <Box
        sx={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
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
  }: {
    children: ReactNode;
    sx?: SxProps<Theme>;
  }) => {
    return (
      <Box
        sx={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          ...sx,
        }}
      >
        {children}
      </Box>
    );
  };

  const DnsColumns: GridColDef[] = [
    {
      field: "name",
      headerName: "DNS Name",
      minWidth: 200,
      flex: 1,
      headerAlign: "center",
      align: "center",
    },
    {
      field: "ipv4",
      headerName: "IPv4 Address",
      minWidth: 200,
      flex: 1,
      headerAlign: "center",
      align: "center",
    },
    {
      field: "ipv6",
      headerName: "IPv6 Address",
      minWidth: 200,
      flex: 1,
      headerAlign: "center",
      align: "center",
    },
    {
      field: "fileName",
      headerName: "File Name",
      minWidth: 200,
      flex: 1,
      headerAlign: "center",
      renderCell: (params) => {
        return (
          <Box
            sx={{
              // maxWidth:'100%',
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Typography
              sx={{
                color: theme.palette.info.light,
                textOverflow: "ellipsis",
                overflow: "hidden",
              }}
            >
              {params.value}
            </Typography>
          </Box>
        );
      },
    },
    {
      field: "fileSize",
      headerName: "File Size",
      minWidth: 150,
      headerAlign: "center",
      renderCell: (params) => {
        const value = byteToUnitConverterGraph(Number(params.value));
        return (
          <Centered>
            <Typography
              sx={{
                fontSize: "14px",
                height: "fit-content",
              }}
            >
              {value}
            </Typography>
          </Centered>
        );
      },
    },
    {
      field: "fileCount",
      headerName: "Count",
      minWidth: 120,
      headerAlign: "center",
      align: "center",
    },
    {
      field: "updatedAt",
      headerName: "Updated Time",
      flex: 1,
      minWidth: 200,
      headerAlign: "center",
      align: "center",
      renderCell: (params) => renderTime(params.value as string),
    },
    {
      field: "action",
      headerName: "",
      minWidth: 120,
      renderCell: (params) => {
        // Check if group_name includes "No Group"
        return (
          <Box
            className="hoverView"
            sx={{
              width: "100%",
              height: "100%",
              alignItems: "center",
            }}
          >
            <Box
              sx={{
                width: "100%",
                height: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-around",
                gap: "4px",
              }}
            >
              {/* <IconButton
                onClick={() => {
                  setOpenEdit(true);
                  setDnsEditDetails({
                    name: params.row.name,
                    file: params.row.fileName,
                    ipv4: params.row.ipv4,
                    ipv6: params.row.ipv6,
                  });
                }}
              >
                <SvgComponent icon={"edit"} style={{ fill: "currentcolor" }} />
              </IconButton> */}
              <IconButton
                onClick={() => {
                  setConfirmDelete({ open: true, name: params.row.name });
                }}
              >
                <SvgComponent
                  icon={"delete"}
                  style={{ fill: "currentcolor" }}
                />
              </IconButton>
            </Box>
          </Box>
        ); // Render nothing if the condition is not met
      },
    },
  ];

  const checkEditNameExists = useCallback(
    async (name: string) => {
      const updatedErrors = dnsEditDetailsError;
      const { data } = await queryClient.fetchQuery({
        queryKey: ["isProfileExist", name],
        queryFn: () => isDnsExist(name),
      });
      if (data.isExists) {
        updatedErrors.name = "Name already exists";
      } else {
        updatedErrors.name = "";
      }
      console.log("Profile exists:", data);
      setDnsEditDetailsError(updatedErrors);
    },
    [queryClient, dnsDetailsError]
  );

  const handleEditChange = (
    field: keyof dnsSafeSearchDetails,
    value: string | File | null
  ) => {
    const updatedDnsDetails = { ...dnsEditDetails };
    const updatedErrors = { ...dnsEditDetailsError };
    // Handle the type correctly based on the field
    if (field === "file" && value instanceof File) {
      const fileExtension = value.name.split(".").pop()?.toLowerCase();
      if (fileExtension && !["txt"].includes(fileExtension)) {
        updatedErrors.file = "Invalid file type. Allowed: txt";
      } else {
        updatedDnsDetails.file = value;
        updatedErrors.file = "";
      }
    } else if (field !== "file" && typeof value === "string") {
      updatedDnsDetails[field] = value;

      // Name field validation using Pattern regex
      const nameRegex = new RegExp(Pattern.NAME);
      if (field === "name" && !nameRegex.test(value)) {
        updatedErrors.name = "Invalid name format.";
      } else if (field === "name" && value.length < 4) {
        updatedErrors.name = "Name must be at least 4 characters.";
      } else {
        updatedErrors.name = "";
        // checkNameExists(value, index).then(
        //   (value) => (updatedErrors[index].name = value)
        // );
      }
      const ipRegex = new RegExp(Pattern.SCTPIP);
      if (field === "ipv4" && !ipRegex.test(value)) {
        updatedErrors.ipv4 = "Invalid IPv4 address.";
      } else {
        updatedErrors.ipv4 = "";
      }
      const ipv4Regex = new RegExp(Pattern.IPV6);
      if (field === "ipv6" && !ipv4Regex.test(value)) {
        updatedErrors.ipv6 = "Invalid IPv6 address.";
      } else {
        updatedErrors.ipv6 = "";
      }
    }

    setDnsEditDetails(updatedDnsDetails);
    setDnsEditDetailsError(updatedErrors);
    if (field !== "file" && typeof value === "string" && field === "name") {
      checkEditNameExistsDebounced(value, checkEditNameExists);
    }
  };

  const { mutate: editDns, isPending: editPending } = useMutation({
    mutationKey: ["editDnsDetails"],
    mutationFn: (payload: dnsSafeSearchDetails) => updateDns(payload),
    onSuccess: (response: any) => {
      showToast("Edited Successfully", "success");
    },
    onError: (err: any) => {
      showToast("Something went wrong", "error");
    },
  });

  const handleSaveEditDns = (event: React.FormEvent) => {
    event.preventDefault();
    console.log(dnsEditDetails);
    // editDns(dnsEditDetails)
  };

  const disableEditSave =
    !dnsEditDetails.name ||
    !dnsEditDetails.file ||
    (!dnsEditDetails.ipv4 && !dnsEditDetails.ipv6) || // At least one of IPv4 or IPv6 is required
    dnsEditDetailsError.name !== "" ||
    dnsEditDetailsError.file !== "" ||
    dnsEditDetailsError.ipv4 !== "" ||
    dnsEditDetailsError.ipv6 !== "";

  const {
    mutate: deleteDns,
    isPending: isDeleting,
    isError: isDeleteError,
  } = useMutation({
    mutationKey: ["deleteDns"],
    mutationFn: (name: string) => deleteDnsSearch(name),
    onSuccess: async (response) => {
      showToast("DNS safe search deleted successfully", "success", 3000, true);
      await refetch();
      setConfirmDelete({ open: false, name: null });
    },
    onError: (err: any) => {
      showToast(
        err.response.data.message || "Something went wrong",
        "error"
      );
    },
  });
  const handleConfirmDeleteDns = () => {
    if (confirmDelete.name) {
      deleteDns(confirmDelete.name);
    }
  };
  return error || apiFailed || isCcsError ? (
    <SomethingWentWrong onRetry={handleRetry} isLoading={isLoading} />
  ) : (
    <Main
      open={true}
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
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
        <Typography
          variant={"h5"}
          sx={{
            fontWeight: 600,
            fontFamily: "Montserrat",
            fontSize: "20px",
            textTransform: "capitalize",
          }}
        >
          DNS Safe Search
        </Typography>
        {data.length > 0 && (
          <HeaderBtn
            title={"Add Dns"}
            icon={"add_circle"}
            handleOnclick={() => {
              setOpenDrawer(true);
            }}
          />
        )}
      </Paper>
      <Box
        sx={{
          flex: 1,
          display: "flex",
          height: "100%",
          flexDirection: "column",
          width: "100%",
          backgroundColor: "background.contentBgColor",
          paddingTop: "6px",
          overflowY: "auto",
        }}
      >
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
            }}
          >
            <Box sx={{ flex: 1 }}>
              <SearchInputs
                placeholder="Search Files"
                value={searchText}
                handleSearch={(e) => setSearchText(e.target.value)}
                colorBlue
                onClear={() => setSearchText("")}
              />
            </Box>
          </Paper>
        </Box>
        <CommonDataGridTable<dnsViewDetails>
          columns={DnsColumns}
          rows={data}
          loading={isLoading}
          rowHeight={50}
          slots={{
            noRowsOverlay: () => (
              <EmptyPage
                variant="other"
                title="No DNS Safe Searchs Found"
                subTitle="Add DNS Safe Searchs to see them here"
                buttonComponent={
                  <HeaderBtn
                    title="ADD DNS Safe Saerch"
                    icon="add"
                    handleOnclick={() => setOpenDrawer(true)}
                    disabled={!!ccsConfig?.ccsStatus}
                  />
                }
              />
            ),
          }}
          tablePaginationProps={{
            count: totalCount,
            page: initialOffset,
            onPageChange: handlePageChange,
            rowsPerPage: chunkSize,
            onRowsPerPageChange: handleChangeRowsPerPage,
          }}
          // shadowHover={true}
        />
      </Box>
      {newFunction(
        openDrawer,
        handleCloseDrawer,
        handleFormSubmit,
        theme,
        dnsDetails,
        handleChange,
        dnsDetailsError,
        handleDeleteDetails,
        isSaveDisabled,
        isPending
      )}
      <CommonModal
        open={openEdit}
        handleClose={() => setOpenEdit(false)}
        disabledSave={disableEditSave}
        btnType="submit"
        slotProps={{
          paper: {
            component: "form",
            onSubmit: handleSaveEditDns,
          },
        }}
        apiLoading={editPending}
      >
        <Box
          style={{
            display: "flex",
            flexDirection: "column",
            width: "100%",
            height: "auto",
            borderRadius: "8px",
          }}
        >
          <Stack gap={"14px"}>
            <Paper
              sx={{
                padding: "12px 24px",
                borderRadius: "8px 8px 0px 0px",
                display: "flex",
                flexDirection: "column",
                gap: "20px",
                // boxShadow: theme.shadows[3],
                boxShadow: "none",
                width: "100%",
                position: "relative",
              }}
            >
              <Typography
                variant="h1"
                sx={{
                  fontSize: "18px",
                  fontWeight: 600,
                  color: "text.primary",
                  textTransform: "capitalize",
                  lineHeight: "24px",
                }}
              >
                DNS Safe Search Details
              </Typography>
              <Box
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                }}
              >
                <Box
                  sx={{
                    width: "100%",
                    display: "flex",
                    flexDirection: "column",
                    gap: "20px",
                  }}
                >
                  <Box
                    sx={{
                      // width:'49%',
                      flex: 1,
                      display: "flex",
                      flexDirection: "column",
                      gap: "6px",
                    }}
                  >
                    <Typography
                      sx={{ color: "text.secondary", fontSize: "14px" }}
                    >
                      Enter DNS Name
                    </Typography>
                    <CustomOutlinedInput
                      placeholder="Microsoft Bing"
                      required
                      type="text"
                      value={dnsEditDetails.name || ""}
                      onChange={(e) => handleEditChange("name", e.target.value)}
                      error={!!dnsEditDetailsError.name}
                    />
                    <FormHelperText error>
                      {dnsEditDetailsError.name}
                    </FormHelperText>
                  </Box>
                  <Box
                    sx={{
                      flex: 1,
                      display: "flex",
                      flexDirection: "column",
                      gap: "6px",
                    }}
                  >
                    <Typography
                      sx={{ color: "text.secondary", fontSize: "14px" }}
                    >
                      Upload URL File
                    </Typography>
                    <CustomOutlinedInput
                      placeholder="File Upload"
                      required
                      type="text"
                      value={
                        dnsEditDetails.file instanceof File
                          ? dnsEditDetails.file.name
                          : dnsEditDetails.file || ""
                      }
                      onChange={() => {}}
                      sx={{
                        paddingRight: "0px",
                        "& .MuiOutlinedInput-notchedOutline": {
                          paddingRight: "0px",
                        },
                      }}
                      error={!!dnsEditDetailsError.file}
                      endAdornment={
                        <Button
                          variant="contained"
                          role="undefined"
                          tabIndex={-1}
                          sx={{
                            textWrap: "nowrap",
                            // padding: "10px 14px",
                            borderRadius: "8px",
                            width: "250px",
                            paddingX: "11px",
                          }}
                          component="label"
                          startIcon={
                            <SvgComponent
                              icon={"upload"}
                              style={{ fill: "currentcolor" }}
                            />
                          }
                        >
                          Upload File
                          <VisuallyHiddenInput
                            type="file"
                            onChange={(event) => {
                              console.log(event.target.files);
                              handleEditChange(
                                "file",
                                event.target.files?.[0] || null
                              );
                            }}
                            accept=".txt"
                            multiple
                          />
                        </Button>
                      }
                    />
                    {!!!dnsEditDetailsError.file && (
                      <FormHelperText
                        sx={{
                          color: "text.secondary",
                          fontSize: "12px",
                          fontWeight: 400,
                        }}
                      >
                        Supported formats to upload:{" "}
                        <Typography
                          component={"span"}
                          sx={{
                            color: theme.palette.info.light,
                            fontSize: "12px",
                            fontWeight: 400,
                          }}
                        >
                          .txt
                        </Typography>
                      </FormHelperText>
                    )}
                    <FormHelperText id="outlined-name-helper-text" error>
                      {dnsEditDetailsError.file as string}
                    </FormHelperText>
                  </Box>
                </Box>
                <Stack direction={"column"} spacing={"12px"}>
                  <Typography
                    variant="h1"
                    sx={{
                      fontSize: "16px",
                      fontWeight: 600,
                      lineHeight: "28px",
                    }}
                  >
                    DNS Addresses
                  </Typography>
                  <Box
                    sx={{
                      display: "flex",
                      gap: "20px",
                    }}
                  >
                    <Box
                      sx={{
                        flex: 1,
                        display: "flex",
                        flexDirection: "column",
                        gap: "6px",
                      }}
                    >
                      <CustomOutlinedInput
                        placeholder="IPv4 DNS Address"
                        required
                        type="text"
                        value={dnsEditDetails.ipv4}
                        onChange={(e) =>
                          handleEditChange("ipv4", e.target.value)
                        }
                        error={!!dnsEditDetailsError.ipv4}
                      />
                      <FormHelperText error>
                        {dnsEditDetailsError.ipv4}
                      </FormHelperText>
                    </Box>
                    <Box
                      sx={{
                        flex: 1,
                        display: "flex",
                        flexDirection: "column",
                        gap: "6px",
                      }}
                    >
                      <CustomOutlinedInput
                        placeholder="IPv6 DNS Address"
                        required
                        type="text"
                        value={dnsEditDetails.ipv6}
                        onChange={(e) =>
                          handleEditChange("ipv6", e.target.value)
                        }
                        error={!!dnsEditDetailsError.ipv6}
                      />
                      <FormHelperText error>
                        {dnsEditDetailsError.ipv6}
                      </FormHelperText>
                    </Box>
                  </Box>
                </Stack>
              </Box>
            </Paper>
          </Stack>
        </Box>
      </CommonModal>

      <ConfirmModal
        open={confirmDelete.open}
        handleModalClose={() => {
          setConfirmDelete({ open: false, name: null });
        }}
        handleOperation={handleConfirmDeleteDns}
        color={"error"}
        deleteItemName={confirmDelete.name as string}
        headerTitle="Confirm Delete"
        headerSubText="Are you sure you want to delete the DNS?"
        btnTitle="Delete"
        apiLoading={isDeleting}
      />
    </Main>
  );
};

export default DnsSafeSearchView;
function newFunction(
  openDrawer: boolean,
  handleCloseDrawer: () => void,
  handleFormSubmit: (event: React.FormEvent) => void,
  theme: Theme,
  dnsDetails: dnsSafeSearchDetails[],
  handleChange: (
    index: number,
    field: keyof dnsSafeSearchDetails,
    value: string | File | null
  ) => void,
  dnsDetailsError: Record<string, string>[],
  handleDeleteDetails: (index: number) => void,
  isSaveDisabled: boolean,
  isPending: boolean
) {
  return (
    <AppDrawer
      drawerOpen={openDrawer}
      handleDrawerClose={handleCloseDrawer}
      title="Create DNS Safe Search"
      biggerWidth
      content={
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: "8px",
            padding: " 8px 12px",
            width: "100%",
            height: "100%",
          }}
        >
          <form
            onSubmit={handleFormSubmit}
            style={{
              display: "flex",
              flexDirection: "column",
              width: "100%",
              height: "auto",
              boxShadow: theme.shadows[3],
              borderRadius: "8px",
            }}
          >
            <Stack gap={"14px"}>
              {dnsDetails.map((item, index) => {
                return (
                  <Paper
                    key={index}
                    sx={{
                      padding: "16px",
                      borderRadius: "8px 8px 0px 0px",
                      display: "flex",
                      flexDirection: "column",
                      gap: "20px",
                      // boxShadow: theme.shadows[3],
                      boxShadow: "none",
                      width: "100%",
                      position: "relative",
                    }}
                  >
                    <Typography
                      variant="h1"
                      sx={{
                        fontSize: "18px",
                        fontWeight: 600,
                        color: "text.primary",
                        textTransform: "capitalize",
                        lineHeight: "24px",
                      }}
                    >
                      DNS Safe Search Details
                    </Typography>
                    <Box
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "12px",
                      }}
                    >
                      <Box
                        sx={{
                          width: "100%",
                          display: "flex",
                          gap: "20px",
                          flexWrap: "wrap",
                        }}
                      >
                        <Box
                          sx={{
                            // width:'49%',
                            flex: 1,
                            display: "flex",
                            flexDirection: "column",
                            gap: "6px",
                          }}
                        >
                          <Typography
                            sx={{ color: "text.secondary", fontSize: "14px" }}
                          >
                            Enter DNS Name
                          </Typography>
                          <CustomOutlinedInput
                            placeholder="Microsoft Bing"
                            required
                            type="text"
                            value={item.name}
                            onChange={(e) =>
                              handleChange(index, "name", e.target.value)
                            }
                            error={!!dnsDetailsError[index].name}
                          />
                          <FormHelperText error>
                            {dnsDetailsError[index]?.name}
                          </FormHelperText>
                        </Box>
                        <Box
                          sx={{
                            flex: 1,
                            display: "flex",
                            flexDirection: "column",
                            gap: "6px",
                          }}
                        >
                          <Typography
                            sx={{ color: "text.secondary", fontSize: "14px" }}
                          >
                            Upload URL File
                          </Typography>
                          <CustomOutlinedInput
                            placeholder="File Upload"
                            required
                            type="text"
                            value={item.file?.name || ""}
                            onChange={() => {}}
                            sx={{
                              paddingRight: "0px",
                              "& .MuiOutlinedInput-notchedOutline": {
                                paddingRight: "0px",
                              },
                            }}
                            error={!!dnsDetailsError[index]?.file}
                            endAdornment={
                              <Button
                                variant="contained"
                                role="undefined"
                                tabIndex={-1}
                                sx={{
                                  textWrap: "nowrap",
                                  // padding: "10px 14px",
                                  borderRadius: "8px",
                                  width: "220px",
                                  paddingX: "10px",
                                }}
                                component="label"
                                startIcon={
                                  <SvgComponent
                                    icon={"upload"}
                                    style={{ fill: "currentcolor" }}
                                  />
                                }
                              >
                                Upload File
                                <VisuallyHiddenInput
                                  type="file"
                                  onChange={(event) => {
                                    console.log(event.target.files);
                                    handleChange(
                                      index,
                                      "file",
                                      event.target.files?.[0] || null
                                    );
                                  }}
                                  accept=".txt"
                                  multiple
                                />
                              </Button>
                            }
                          />
                          {!!!dnsDetailsError[index]?.file && (
                            <FormHelperText
                              sx={{
                                color: "text.secondary",
                                fontSize: "12px",
                                fontWeight: 400,
                              }}
                            >
                              Supported formats to upload:{" "}
                              <Typography
                                component={"span"}
                                sx={{
                                  color: theme.palette.info.light,
                                  fontSize: "12px",
                                  fontWeight: 400,
                                }}
                              >
                                .txt
                              </Typography>
                            </FormHelperText>
                          )}
                          <FormHelperText id="outlined-name-helper-text" error>
                            {dnsDetailsError[index]?.file}
                          </FormHelperText>
                        </Box>
                      </Box>
                      <Stack direction={"column"} spacing={"12px"}>
                        <Typography
                          variant="h1"
                          sx={{
                            fontSize: "16px",
                            fontWeight: 600,
                            lineHeight: "28px",
                          }}
                        >
                          DNS Addresses
                        </Typography>
                        <Typography
                          sx={{
                            color: "text.secondary",
                            fontSize: "12px",
                            lineHeight: "20px",
                          }}
                        >
                          At least{" "}
                          <Typography
                            component={"span"}
                            sx={{ fontWeight: 700 }}
                          >
                            one valid
                          </Typography>{" "}
                          DNS address (IPv4 or IPv6) is required to configure
                          Safe Search.
                        </Typography>
                        <Box
                          sx={{
                            display: "flex",
                            gap: "20px",
                          }}
                        >
                          <Box
                            sx={{
                              flex: 1,
                              display: "flex",
                              flexDirection: "column",
                              gap: "6px",
                            }}
                          >
                            <CustomOutlinedInput
                              placeholder="IPv4 DNS Address"
                              type="text"
                              value={item.ipv4}
                              onChange={(e) =>
                                handleChange(index, "ipv4", e.target.value)
                              }
                              error={!!dnsDetailsError[index]?.ipv4}
                            />
                            <FormHelperText error>
                              {dnsDetailsError[index]?.ipv4}
                            </FormHelperText>
                          </Box>
                          <Box
                            sx={{
                              flex: 1,
                              display: "flex",
                              flexDirection: "column",
                              gap: "6px",
                            }}
                          >
                            <CustomOutlinedInput
                              placeholder="IPv6 DNS Address"
                              type="text"
                              value={item.ipv6}
                              onChange={(e) =>
                                handleChange(index, "ipv6", e.target.value)
                              }
                              error={!!dnsDetailsError[index]?.ipv6}
                            />
                            <FormHelperText error>
                              {dnsDetailsError[index]?.ipv6}
                            </FormHelperText>
                          </Box>
                        </Box>
                      </Stack>
                    </Box>
                    {dnsDetails.length > 1 && index > 0 && (
                      <Button
                        variant="contained"
                        sx={{
                          position: "absolute",
                          right: 0,
                          top: 0,
                          borderRadius: "0px 8px 0px 8px",
                          padding: "3px 4px 5px 6px",
                          minWidth: "fit-content",
                          backgroundColor: "transparent",
                          boxShadow: "none",
                          color: theme.palette.error.main,
                          ":hover": {
                            backgroundColor: theme.palette.error.main,
                            color: theme.palette.error.contrastText,
                            "& .deleteIcon": {
                              fill: "#fff",
                              width: "40px",
                            },
                          },
                        }}
                        onClick={() => handleDeleteDetails(index)}
                        disabled={false}
                        color="error"
                      >
                        <SvgComponent
                          className="deleteIcon"
                          icon="delete"
                          style={{
                            fill: "currentcolor",
                            width: "18px",
                            height: "18px",
                          }}
                        />
                      </Button>
                    )}
                  </Paper>
                );
              })}
            </Stack>
            <Paper
              sx={{
                borderRadius: "0px 0px 8px 8px",
                boxShadow: "none",
                padding: "16px",
                display: "flex",
                justifyContent: "flex-end",
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  gap: "12px",
                  alignItems: "center",
                }}
              >
                {/* <HeaderBtn
                  title="Add"
                  icon="add_circle"
                  handleOnclick={handleAddDns}
                  disabled={isAddButtonDisabled}
                /> */}
                <HeaderBtn
                  buttonProps={{
                    type: "submit",
                  }}
                  title="Save"
                  icon="save"
                  handleOnclick={() => {}}
                  disabled={isSaveDisabled || isPending}
                  apiLoading={isPending}
                />
              </Box>
            </Paper>
          </form>
        </Box>
      }
    />
  );
}
