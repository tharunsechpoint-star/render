import React, {
  useState,
  useEffect,
  useRef,
  Fragment,
  useCallback,
  useMemo,
} from "react";
import type { ChangeEvent } from "react";
import {
  Box,
  Typography,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  LinearProgress,
  Paper,
  Collapse,
  useTheme,
  alpha,
  Stack,
  Divider,
  CircularProgress,
  TextField,
  InputBase,
  Autocomplete,
  Chip,
  FormHelperText,
  createFilterOptions,
} from "@mui/material";
import type {
  AutocompleteChangeDetails,
  AutocompleteChangeReason,
  SelectChangeEvent,
  SxProps,
  Theme,
} from "@mui/material";
import {
  useQuery,
  useMutation,
  useQueryClient,
  useInfiniteQuery,
  keepPreviousData,
} from "@tanstack/react-query";
import CloseIcon from "@mui/icons-material/Close";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import DownloadIcon from "@mui/icons-material/Download";
import SvgComponent from "../../components/SvgComponent";
import {
  startPcapCapture,
  stopPcapCapture,
  getPcapCaptureStatus,
  downloadPcapFile,
  getPcapSubscribers,
  getLastPcap,
} from "./pcapService";
import type {
  PcapCaptureResponse,
  PcapSubscriberPayload,
  PcapSubscribers,
  PcapSubscribersResponse,
} from "./pcapInterface";
import { Main } from "../../components/buttons/drawer/InnerDrawer";
import { useInView } from "react-intersection-observer";
import HeaderBtn from "../../components/header/HeaderBtn";
import CustomOutlinedInput from "../../components/OutlinedInput";
import { Pattern } from "../../utils/patternEnum";
import { Form } from "react-router-dom";
import FormSelect from "../../components/formSelect/FormSelect";
import { debounce } from "lodash";
import SomethingWentWrong from "../../components/SomethingWentWrong";
import { useToast } from "../../components/snackBar/SnackBarComponent";
const CHUNK_SIZE = 10;

function useSubscribers(
  searchparams: string,
  subscriberName: boolean,
  ipAddress: boolean,
  subscriberId: boolean
) {
  return useInfiniteQuery<PcapSubscribersResponse, Error>({
    queryKey: ["subscribers", searchparams, subscriberName, ipAddress],
    queryFn: ({ pageParam = 1 }) =>
      getPcapSubscribers(
        CHUNK_SIZE,
        Number(pageParam),
        searchparams,
        subscriberName,
        ipAddress,
        subscriberId
      ),
    initialPageParam: 0,
    retry: false,
    getNextPageParam: (lastPage, allPages) => {
      const totalFetched = allPages.reduce(
        (sum, page) => sum + page.data.length,
        0
      );
      return totalFetched < lastPage.length ? allPages.length + 1 : null;
    },
  });
}

const textDebounced = debounce(
  async (name: string, checkFn: (name: string) => void) => {
    checkFn(name);
  },
  500
);

const PcaketCapture: React.FC = () => {
  const queryClient = useQueryClient();
  const theme = useTheme();
  const { showToast } = useToast();
  // State variables
  const [packetSize, setPacketSize] = useState<number | string>(100);
  const [packetSizeError, setPacketSizeError] = useState<string>("");
  const [subscriberIP, setSubscriberIP] = useState<string | null>(null);
  const [isCapturing, setIsCapturing] = useState<boolean>(false);
  const [configExpanded, setConfigExpanded] = useState<boolean>(true);
  const [showConfirmDialog, setShowConfirmDialog] = useState<boolean>(false);
  const [captureCompleted, setCaptureCompleted] = useState<boolean>(false);
  const [name, setName] = useState<string>("");
  const [nameError, setNameError] = useState<string>("");
  const [initialLoad, setInitialLoad] = useState<boolean>(true);
  const { ref: loadMoreRef, inView } = useInView({
    threshold: 0.1,
  });
  const [searchSubscriber, setSearchSubscriber] = useState<string>("");
  const [searchIpAddress, setSearchIpAddress] = useState<string>("");
  const filter = createFilterOptions<PcapSubscribers>();
  const filterIps = createFilterOptions<string>();
  const [value, setValue] = React.useState<PcapSubscribers | null>(null);
  const [subscriberIpError, setSubscriberIpError] = useState<string>("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [firstAnchorEl, setFirstAnchorEl] = useState<null | HTMLElement>(null);
  const [dropdown, setDropdown] = useState<string[]>([
    "Subscribers",
    "IP Address",
  ]);
  const [apiFailed, setApiFailed] = useState<boolean>(false);
  const [pcapId, setPcapId] = useState<number>();
  const fileNameRef = useRef<HTMLInputElement | null>(null);
  const [isAllSub, setIsAllSub] = useState<boolean>(false);

  // Flatten all IPs from all pages and all subscribers
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    status,
    isError,
    isLoading,
    refetch,
  } = useSubscribers(
    selectedIndex === 0 ? searchSubscriber : searchIpAddress,
    selectedIndex === 0 ? true : false,
    selectedIndex === 1 ? true : false,
    false
  );

  useEffect(() => {
    if (initialLoad) {
      setInitialLoad(false);
      return;
    }
    if (inView && hasNextPage) {
      fetchNextPage();
    }
  }, [fetchNextPage, inView, initialLoad, hasNextPage]);

  const allIps =
    data?.pages.flatMap((page) =>
      page.data.flatMap((sub) =>
        sub.subscriberIps.flatMap((item) => item.ipaddress)
      )
    ) || [];

  const allSubscribers: PcapSubscribers[] = useMemo(() => {
    return (
      data?.pages
        .flatMap((page) => page.data)
        .map((sub) => ({
          id: sub.subscriberId,
          ips: sub.subscriberIps.map((ips) => ips.ipaddress),
          name: sub.name,
        })) || []
    );
  }, [data]);

  // Packet size options
  const packetSizeOptions = [10, 50, 100, 200, 500, 1000];

  const isNameValid = (newName: string) => {
    const nameRegex = new RegExp(Pattern.NAME);
    const isValid = nameRegex.test(newName);
    if (isValid) {
      if (newName.length < 4) {
        setNameError("minimum 4 characters required");
      } else {
        setNameError("");
      }
    } else {
      setNameError("Special characters not allowed except '_' , '-'");
    }
  };

  const handleNameChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (captureCompleted) {
      handleGenerateNew();
    } else {
      const newName = event.target.value;
      setName(newName);
      isNameValid(newName);
    }
  };

  // Query for capture status
  const {
    data: lastPcap,
    isLoading: lastPcapIsLoading,
    refetch: refetchLastPcap,
    isError: isLastPcapError,
  } = useQuery({
    queryKey: ["lastPcap"],
    queryFn: getLastPcap,
    retry: false,
  });
  useEffect(() => {
    if (lastPcap && Object.keys(lastPcap).length > 0) {
      const fileName = lastPcap.fileName.split(".pcap")[0];
      const subscriber =
        (lastPcap.name !== "" &&
          allSubscribers.find((item) => item.name === lastPcap.name)) ||
        null;
      const nonSubscriber: PcapSubscribers = {
        id: Math.random().toString(),
        name: `${lastPcap.nonSubscribersIpAddress[0]}`,
        ips: [lastPcap.nonSubscribersIpAddress[0]],
      };
      const sub =
        lastPcap.name !== ""
          ? subscriber
          : lastPcap.nonSubscribersIpAddress.length > 0
          ? nonSubscriber
          : null;
      setName(fileName);
      setPcapId(lastPcap.pcapId);
      setPacketSize(lastPcap.packetSize);
      setValue(sub);
      setSubscriberIP(
        lastPcap.nonSubscribersIpAddress.length
          ? lastPcap.nonSubscribersIpAddress[0]
          : lastPcap.ipaddress
      );
      setCaptureCompleted(true);
      // if (lastPcap.capturedSize >= lastPcap.packetSize) {
      // }
    }
  }, [lastPcap]);
  const {
    data: captureStatus,
    isLoading: isLoadingStatus,
    refetch: refetchStatus,
  } = useQuery<PcapCaptureResponse>({
    queryKey: ["pcapCaptureStatus", isCapturing === true],
    queryFn: () => getPcapCaptureStatus(pcapId),
    enabled: !!pcapId && isCapturing,
    refetchInterval: isCapturing ? 1000 : false,
    placeholderData: keepPreviousData,
  });
  // Start capture mutation
  const { mutate: startCapture, isPending: isStarting } = useMutation({
    mutationFn: (payload: PcapSubscriberPayload) => startPcapCapture(payload),
    onSuccess: (data) => {
      setPcapId(data.pcapId);
      setIsCapturing(true);
      setCaptureCompleted(false);
      queryClient.invalidateQueries({ queryKey: ["pcapCaptureStatus"] });
    },
    onError: (err) => {
      const error: any = err;
      showToast(error.response.data.message || "SOmething went wrong", "error");
    },
  });

  // Stop capture mutation
  const { mutate: stopCapture, isPending: isStopping } = useMutation({
    mutationFn: () => stopPcapCapture(pcapId),
    onSuccess: () => {
      setIsCapturing(false);
      setCaptureCompleted(true);
      // queryClient.invalidateQueries({ queryKey: ["pcapCaptureStatus"] });
    },
  });

  // Download file mutation
  const { mutate: downloadCapture, isPending: isDownloading } = useMutation({
    mutationKey: ["downloadPcapFile"],
    mutationFn: ({
      id,
      fileName,
    }: {
      id: number | undefined;
      fileName: string;
    }) => downloadPcapFile(id, fileName),
    onSuccess: ({ data, filename }) => {
      const blob = new Blob([data], { type: "application/octet-stream" });
      const downloadUrl = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = downloadUrl;
      a.download = filename; // ✅ use original filename
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(downloadUrl);
    },
    onError: (error) => {
      showToast(error?.message || "Something went wrong", "error");
    },
  });

  // Check if capture is completed
  useEffect(() => {
    if (
      captureStatus &&
      captureStatus.capturedSize >= captureStatus.packetSize
    ) {
      setIsCapturing(false);
      setCaptureCompleted(true);
    }
  }, [captureStatus]);

  // Handle packet size change
  const handlePacketSizeChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    if (captureCompleted) {
      handleGenerateNew();
    } else {
      const value = event.target.value;

      if (value === "") {
        setPacketSize("");
        setPacketSizeError("Packet size is required");
        return;
      }

      const size = Number(value);
      setPacketSize(size);

      if (size < 1) {
        setPacketSizeError("Minimum packet size is 1");
      } else {
        setPacketSizeError("");
      }
    }
  };

  const handleClickListItem = (event: React.MouseEvent<HTMLElement>) => {
    setFirstAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setFirstAnchorEl(null);
  };
  const handleMenuItemClick = (
    event: React.MouseEvent<HTMLElement>,
    index: number
  ) => {
    setSelectedIndex(index);
    setSubscriberIpError("");
    setFirstAnchorEl(null);
  };

  // Handle subscriber IP change
  const handleSubscriberIPChange = (event: SelectChangeEvent<string>) => {
    setSubscriberIP(event.target.value);
  };

  // Handle start button click
  const getPayload = useCallback(() => {
    let payload: PcapSubscriberPayload;
    const pSize = Number(packetSize);
    payload = {
      fileName: name + ".pcap",
      packetSize:pSize,
    };
    switch (selectedIndex) {
      case 0:
        const isIp = value?.name.includes("New IP Address");
        if (isIp) {
          const ips = value?.ips?.[0];
          if (ips) {
            payload["ipAddress"] = ips;
          }
        } else {
          payload["subscriberId"] = value?.id;
        }
        break;
      case 1:
        if (subscriberIP) {
          payload["ipAddress"] = subscriberIP;
        }
    }
    return payload;
  }, [selectedIndex, value, subscriberIP, name, packetSize]);
  const handleStartClick = () => {
    const payload = getPayload();
    startCapture(payload);
    // if (captureCompleted) {
    //   setShowConfirmDialog(true);
    // } else {
    //   startCapture();
    // }
  };

  // Handle stop button click
  const handleStopClick = () => {
    stopCapture();
  };

  // Handle download button click
  const handleDownloadClick = () => {
    downloadCapture({ id: pcapId, fileName: name });
  };

  // Handle proceed with new capture
  const handleProceed = () => {
    setShowConfirmDialog(false);
    setIsCapturing(false);
    setCaptureCompleted(false);
    queryClient.removeQueries({ queryKey: ["pcapCaptureStatus"] });
    setValue(null);
    setSubscriberIP(null);
    setPacketSize(100);
    setName("");
    if (fileNameRef.current) {
      setTimeout(() => {
        fileNameRef.current?.focus();
      }, 0); // or 100ms if needed
    }
  };

  // Handle download and cancel
  const handleDownloadAndCancel = () => {
    downloadCapture({ id: pcapId, fileName: name });
    setShowConfirmDialog(false);
  };

  const handleGenerateNew = () => {
    setShowConfirmDialog(true);
  };

  // Toggle config section
  const toggleConfig = () => {
    setConfigExpanded(!configExpanded);
  };

  // Calculate progress percentage
  const calculateProgress = () => {
    if (!captureStatus) return 0;
    return (captureStatus.capturedSize / captureStatus.packetSize) * 100;
  };
  const startDisable =
    !!nameError ||
    !!packetSizeError ||
    !!subscriberIpError ||
    !name ||
    !packetSize ||
    !(value || subscriberIP);
  const selectedTagStles: SxProps<Theme> = {
    backgroundColor: alpha(theme.palette.primary.main, 0.1),
    color: theme.palette.primary.main,
    fontWeight: 600,
    borderRadius: "4px",
    border: `1px solid ${alpha(theme.palette.primary.main, 0.3)}`,
    padding: "2px 6px",
  };
  const handleRetry = useCallback(async () => {
    setApiFailed(true);
    await refetch();
    await refetchLastPcap();
  }, []);
  useEffect(() => {
    if (apiFailed && !isError && !isLastPcapError) {
      setApiFailed(true);
    }
  }, [isError]);
  return false ? (
    <SomethingWentWrong onRetry={handleRetry} isLoading={isLoading} />
  ) : (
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
          // border: `5px solid ${theme.palette.background.paper}`,
          overflowX: "auto",
          overflowY: "hidden",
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
                <SvgComponent
                  icon="download_2"
                  style={{ fill: "currentcolor" }}
                />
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
                Packet Capture (PCAP)
              </Typography>
            </Box>
          </Box>
        </Paper>
        <Box
          sx={{
            padding: "10px",
          }}
        >
          <Paper
            sx={{
              display: "flex",
              flexDirection: "column",
              width: "100%",
              borderRadius: "8px",
              boxShadow: theme.customShadows.md,
              paddingBottom: "16px",
            }}
          >
            <Stack
              direction={"row"}
              alignItems={"center"}
              gap={1.5}
              padding={"8px 16px"}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 18 18"
                fill="none"
              >
                <path
                  d="M10.5 1.70215V4.80005C10.5 5.22009 10.5 5.43011 10.5817 5.59055C10.6537 5.73167 10.7684 5.8464 10.9095 5.91831C11.0699 6.00005 11.28 6.00005 11.7 6.00005H14.7979M6 11.25V13.5M12 9.75V13.5M9 7.875V13.5M15 7.49117V12.9C15 14.1601 15 14.7902 14.7548 15.2715C14.539 15.6948 14.1948 16.039 13.7715 16.2548C13.2902 16.5 12.6601 16.5 11.4 16.5H6.6C5.33988 16.5 4.70982 16.5 4.22852 16.2548C3.80516 16.039 3.46095 15.6948 3.24524 15.2715C3 14.7902 3 14.1601 3 12.9V5.1C3 3.83988 3 3.20982 3.24524 2.72852C3.46095 2.30516 3.80516 1.96095 4.22852 1.74524C4.70982 1.5 5.33988 1.5 6.6 1.5H9.00883C9.55916 1.5 9.83432 1.5 10.0933 1.56217C10.3229 1.61729 10.5423 1.7082 10.7436 1.83156C10.9707 1.9707 11.1653 2.16527 11.5544 2.55442L13.9456 4.94558C14.3347 5.33473 14.5293 5.5293 14.6684 5.75636C14.7918 5.95767 14.8827 6.17715 14.9378 6.40673C15 6.66568 15 6.94084 15 7.49117Z"
                  stroke={theme.palette.primary.main}
                  // stroke-width="1.6"
                  // stroke-linecap="round"
                  // stroke-linejoin="round"
                />
              </svg>
              <FormControl error={!!nameError} sx={{ flex: 1 }}>
                <InputBase
                  autoFocus={true}
                  placeholder="Enter File Name"
                  sx={{ flex: 1 }}
                  value={name}
                  onChange={handleNameChange}
                  inputRef={fileNameRef}
                />
                <FormHelperText
                  error={!!nameError}
                  sx={{
                    fontSize: "12px",
                    color: nameError
                      ? theme.palette.error.main
                      : "text.secondary",
                  }}
                >
                  {nameError}
                </FormHelperText>
              </FormControl>
            </Stack>
            <Divider sx={{ width: "100%" }} />
            <Stack
              direction={"row"}
              alignItems={"end"}
              gap={2}
              sx={{ marginTop: "8px", paddingX: "16px" }}
            >
              <Stack gap={"6px"} flex={1.4}>
                <Typography
                  sx={{
                    fontSize: "14px",
                    fontWeight: 500,
                    lineHeight: "20px",
                  }}
                >
                  Subscriber Name / IP
                </Typography>
                <Stack gap={1} flex={1} direction={"row"} alignItems={"center"}>
                  <FormSelect
                    selectedIndex={selectedIndex}
                    handleClickListItem={handleClickListItem}
                    menuItems={dropdown}
                    anchorEl={firstAnchorEl}
                    handleClose={handleClose}
                    handleMenuItemClick={handleMenuItemClick}
                    defaultText="Filter by"
                  />
                  {selectedIndex === 0 ? (
                    <Autocomplete
                      size="small"
                      options={allSubscribers}
                      getOptionLabel={(option) =>
                        selectedIndex === 0
                          ? option.name
                          : value?.ips
                          ? value?.ips?.[0].toString()
                          : ""
                      }
                      renderOption={(props, option) => {
                        // Check if this option is the currently selected one
                        const isSelected = value && option.name === value.name;
                        return (
                          <Box
                            component="li"
                            {...props}
                            key={option.name}
                            sx={{
                              backgroundColor: isSelected
                                ? alpha(theme.palette.primary.main, 0.1)
                                : "inherit",
                              "&:hover": {
                                backgroundColor: isSelected
                                  ? alpha(theme.palette.primary.main, 0.15)
                                  : alpha(theme.palette.action.hover, 0.1),
                              },
                            }}
                          >
                            <Typography
                              variant="body2"
                              sx={{
                                color: isSelected
                                  ? theme.palette.primary.main
                                  : "inherit",
                                fontWeight: isSelected ? 600 : 400,
                              }}
                            >
                              {option.name}
                            </Typography>
                            <Box ref={loadMoreRef} sx={{ height: "1px" }} />
                          </Box>
                        );
                      }}
                      value={value}
                      loading={isLoading}
                      onChange={(event, newValue) => {
                        if (captureCompleted) {
                          handleGenerateNew();
                        } else {
                          setValue(newValue);
                          setSubscriberIpError("");
                        }
                      }}
                      onInputChange={(event, inputValue) => {
                        const ipRegex = new RegExp(Pattern.SCTPIP);
                        const isValid = ipRegex.test(inputValue);
                        textDebounced(inputValue, setSearchSubscriber);
                        if (!isValid) {
                          setSubscriberIpError("Enter a valid IP address");
                        } else {
                          setSubscriberIpError("");
                        }
                      }}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          placeholder="Search by name or IP"
                          // helperText={subscriberIpError}
                        /> // Display error message/>
                      )}
                      aria-errormessage={subscriberIpError}
                      filterOptions={(options, params) => {
                        const filtered = filter(options, params);
                        const { inputValue } = params;
                        const ipRegex = new RegExp(Pattern.SCTPIP);
                        const isValid = ipRegex.test(inputValue);
                        if (isValid) {
                          const isExisting = options.some((option) =>
                            option.ips.some((ip) => ip === inputValue)
                          );
                          if (inputValue !== "" && !isExisting) {
                            filtered.push({
                              id: Math.random().toString(),
                              name: `Add New IP Address ${inputValue}`,
                              ips: [inputValue],
                            });
                          }
                        }
                        return filtered;
                      }}
                      slotProps={{
                        paper: {
                          sx: {
                            maxHeight: 250,
                            overflowY: "auto",
                            "& ul": {
                              maxHeight: 250,
                              overflowY: "auto",
                            },
                          },
                        },
                      }}
                      sx={{
                        flexGrow: 1,
                        "& .MuiOutlinedInput-root": {
                          borderRadius: "8px",
                          fontSize: "14px",
                          boxShadow: "0px 1px 2px 0px rgba(16, 24, 40, 0.05)",
                          paddingY: "10px",
                          "& .MuiAutocomplete-input": {
                            height: "1.645em",
                          },
                        },
                        "& .MuiAutocomplete-tag": {
                          ...selectedTagStles,
                        },
                      }}
                    />
                  ) : (
                    <Autocomplete
                      options={allIps}
                      size="small"
                      loading={isLoading}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          placeholder="Search by ip address"
                          helperText={subscriberIpError}
                        /> // Display error message/>
                      )}
                      onInputChange={(event, inputValue) => {
                        const ipRegex = new RegExp(Pattern.SCTPIP);
                        const isValid = ipRegex.test(inputValue);
                        if (!isValid) {
                          // setSubscriberIpError("Enter a valid IP address");
                        } else {
                          textDebounced(inputValue, setSearchIpAddress);
                          setSubscriberIpError("");
                        }
                      }}
                      renderOption={(props, option) => {
                        // Check if this option is the currently selected one
                        const isSelected =
                          subscriberIP && option === subscriberIP;
                        return (
                          <Box
                            component="li"
                            {...props}
                            key={option}
                            sx={{
                              backgroundColor: isSelected
                                ? alpha(theme.palette.primary.main, 0.1)
                                : "inherit",
                              "&:hover": {
                                backgroundColor: isSelected
                                  ? alpha(theme.palette.primary.main, 0.15)
                                  : alpha(theme.palette.action.hover, 0.1),
                              },
                            }}
                          >
                            <Typography
                              variant="body2"
                              sx={{
                                color: isSelected
                                  ? theme.palette.primary.main
                                  : "inherit",
                                fontWeight: isSelected ? 600 : 400,
                              }}
                            >
                              {option}
                            </Typography>
                            <Box ref={loadMoreRef} sx={{ height: "1px" }} />
                          </Box>
                        );
                      }}
                      value={subscriberIP}
                      onChange={(event, newValue) => {
                        if (captureCompleted) {
                          handleGenerateNew();
                        } else {
                          setSubscriberIP(newValue);
                          setSubscriberIpError("");
                        }
                      }}
                      aria-errormessage={subscriberIpError}
                      filterOptions={(options, params) => {
                        const filtered = filterIps(options, params);
                        const { inputValue } = params;
                        const ipRegex = new RegExp(Pattern.SCTPIP);
                        const isValid = ipRegex.test(inputValue);
                        if (isValid) {
                          const isExisting = options.some(
                            (option) => option === inputValue
                          );

                          if (inputValue !== "" && !isExisting) {
                            filtered.push(inputValue);
                          }
                        }
                        return filtered;
                      }}
                      slotProps={{
                        paper: {
                          sx: {
                            maxHeight: 250,
                            overflowY: "auto",
                            "& ul": {
                              maxHeight: 250,
                              overflowY: "auto",
                            },
                          },
                        },
                      }}
                      sx={{
                        flexGrow: 1,
                        "& .MuiOutlinedInput-root": {
                          borderRadius: "8px",
                          fontSize: "14px",
                          boxShadow: "0px 1px 2px 0px rgba(16, 24, 40, 0.05)",
                          paddingY: "10px",
                          "& .MuiAutocomplete-input": {
                            height: "1.645em",
                          },
                        },
                        "& .MuiAutocomplete-tag": {
                          ...selectedTagStles,
                        },
                      }}
                    />
                  )}
                </Stack>
              </Stack>
              <Stack gap={"6px"} flex={1}>
                <Typography
                  sx={{
                    fontSize: "14px",
                    fontWeight: 500,
                    lineHeight: "20px",
                  }}
                >
                  Packet Count
                </Typography>
                <FormControl error={!!packetSizeError}>
                  <CustomOutlinedInput
                    placeholder="Packet Size"
                    type="number"
                    error={!!packetSizeError}
                    value={packetSize}
                    onChange={handlePacketSizeChange}
                  />
                  <FormHelperText
                    error={!!packetSizeError}
                    sx={{
                      fontSize: "12px",
                      color: packetSizeError
                        ? theme.palette.error.main
                        : "text.secondary",
                      marginTop: "0px",
                    }}
                  >
                    {packetSizeError}
                  </FormHelperText>
                </FormControl>
              </Stack>
              <HeaderBtn
                title="Start"
                icon="playArrow"
                handleOnclick={handleStartClick}
                disabled={
                  startDisable ||
                  isCapturing ||
                  isStarting ||
                  (captureCompleted && lastPcap && lastPcap?.capturedSize > 0)
                }
                sx={{
                  backgroundColor: "#FFA15A",
                }}
              />
            </Stack>
            {isCapturing && captureStatus && (
              <Stack
                direction={"row"}
                gap={2}
                alignItems={"center"}
                sx={{
                  padding: "8px 16px",
                }}
              >
                <Stack
                  sx={{
                    flex: 1,
                    padding: 2,
                    border: "1px solid",
                    borderColor: theme.palette.divider,
                    borderRadius: "8px",
                  }}
                >
                  <Typography
                    variant="subtitle1"
                    sx={{
                      fontSize: "14px",
                      fontWeight: 500,
                      lineHeight: "20px",
                    }}
                  >
                    Capturing
                  </Typography>
                  <Stack
                    direction={"row"}
                    alignItems={"center"}
                    flex={1}
                    gap={2}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        width: "100%",
                        gap: "8px",
                      }}
                    >
                      <LinearProgress
                        variant="determinate"
                        value={calculateProgress()}
                        sx={{
                          flex: 1,
                          height: 10,
                          borderRadius: 5,
                          bgcolor: "#E0E0E0",
                          "& .MuiLinearProgress-bar": {
                            bgcolor: "#9C27B0",
                          },
                        }}
                      />
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{
                          fontWeight: "600",
                          fontSize: "16px",
                        }}
                      >
                        {captureStatus.capturedSize}{" "}
                        <Typography
                          component={"span"}
                          color="text.secondary"
                          sx={{
                            fontSize: "14px",
                            fontWeight: 500,
                          }}
                        >
                          out of
                        </Typography>{" "}
                        {captureStatus.packetSize} packets
                      </Typography>
                    </Box>
                  </Stack>
                </Stack>
                <HeaderBtn
                  title={"STOP"}
                  color="error"
                  icon="stop"
                  handleOnclick={handleStopClick}
                  disabled={isStopping}
                  apiLoading={isStopping}
                />
              </Stack>
            )}
            {/* Capture Completed */}
            {captureCompleted && (
              <Stack
                direction={"row"}
                gap={2}
                alignItems={"center"}
                sx={{
                  padding: "8px 16px",
                }}
              >
                <Stack
                  sx={{
                    flex: 1,
                    padding: 2,
                    border: "1px solid",
                    borderColor: theme.palette.divider,
                    borderRadius: "8px",
                  }}
                >
                  <Typography
                    variant="subtitle1"
                    color="text.secondary"
                    sx={{ fontSize: "16px", fontWeight: 500 }}
                  >
                    Capture Completed:{" "}
                    <Typography
                      color="success.main"
                      sx={{ fontSize: "16px", fontWeight: 600 }}
                      component={"span"}
                    >
                      {captureStatus
                        ? captureStatus.capturedSize
                        : lastPcap?.capturedSize}{" "}
                      of{" "}
                      {captureStatus
                        ? captureStatus.packetSize
                        : lastPcap?.packetSize}{" "}
                      <Typography
                        sx={{ fontSize: "14px", fontWeight: "600" }}
                        component={"span"}
                      >
                        Packets Saved
                      </Typography>
                    </Typography>
                  </Typography>
                </Stack>
                <Stack direction={"row"} alignItems={"center"} gap={"6px"}>
                  <HeaderBtn
                    color="primary"
                    icon={"download_2"}
                    handleOnclick={handleDownloadClick}
                    disabled={isDownloading || lastPcap?.capturedSize === 0}
                    title="Download"
                    // sx={{
                    //   bgcolor: "#00687A",
                    //   "&:hover": { bgcolor: "#005A6E" },
                    // }}
                  />
                  <HeaderBtn
                    title="Capture New"
                    handleOnclick={handleGenerateNew}
                    sx={{
                      height: "100%",
                    }}
                    buttonProps={{
                      sx: {
                        backgroundColor: "#FFA15A",
                        paddingY: "7px",
                      },
                    }}
                  />
                </Stack>
              </Stack>
            )}
          </Paper>
        </Box>
        {/* <Stack
          sx={{
            overflowY: "auto",
            height: "300px",
          }}
        >
          <Box maxWidth={600} mx="auto" mt={4}>

            {status === "pending" && (
              <Box display="flex" justifyContent="center" py={2}>
                <CircularProgress />
              </Box>
            )}

            {status === "error" && (
              <Typography color="error">Something went wrong.</Typography>
            )}

            {data?.pages.map((page, i) => (
              <Stack key={i}>
                {page.subscribers.map((sub, idx) => (
                  <Fragment key={`${sub.name}-${idx}`}>
                    <Paper variant="outlined" sx={{ mb: 2, p: 2 }}>
                      <Typography variant="subtitle1">{sub.name}</Typography>
                      <Typography variant="body2">
                        IPs: {sub.ips.join(", ")}
                      </Typography>
                    </Paper>
                  </Fragment>
                ))}
                <Box ref={loadMoreRef} sx={{ height: "1px" }} />
              </Stack>
            ))}

            {isFetchingNextPage && (
              <Box display="flex" justifyContent="center" py={2}>
                <CircularProgress size={24} />
              </Box>
            )}
          </Box>
        </Stack> */}
      </Main>

      {/* Confirmation Dialog */}
      <Dialog
        open={showConfirmDialog}
        onClose={() => setShowConfirmDialog(false)}
        aria-labelledby="alert-dialog-title"
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle id="alert-dialog-title">
          Start New PCAP Capture?
          <IconButton
            aria-label="close"
            onClick={() => setShowConfirmDialog(false)}
            sx={{ position: "absolute", right: 8, top: 8 }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <Typography variant="body1">
            Starting a new capture will delete the existing file. Please
            download it now if needed before proceeding.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button
            variant="outlined"
            onClick={() => setShowConfirmDialog(false)}
            sx={{ mr: 1 }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleProceed}
            sx={{ bgcolor: "#00687A", "&:hover": { bgcolor: "#005A6E" } }}
          >
            Proceed
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default PcaketCapture;

{
  /* <Stack
          sx={{
            flex: 1,
            padding: "3px 6px",
            height: "100%",
            overflowY: "auto",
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
          <Box 
          onClick={toggleConfig} 
          sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            cursor: 'pointer',
            mb: 2
          }}
        >
          <ExpandMoreIcon 
            sx={{ 
              mr: 1, 
              transform: configExpanded ? 'rotate(0deg)' : 'rotate(-90deg)',
              transition: 'transform 0.3s'
            }} 
          />
          <Typography variant="h6" fontWeight="500">Config</Typography>
        </Box>
       
        <Divider></Divider>
        {/* Config Section Content */
}
// <Collapse in={configExpanded}>
//   <Box display="flex" alignItems="center" mb={3} gap={2}>
//     <FormControl sx={{ minWidth: 200 }}>
//       <InputLabel id="packet-size-label">Packet Size</InputLabel>
//       <Select
//         labelId="packet-size-label"
//         value={packetSize}
//         label="Packet Size"
//         onChange={handlePacketSizeChange}
//         disabled={isCapturing}
//       >
//         {packetSizeOptions.map((size) => (
//           <MenuItem key={size} value={size}>{size}</MenuItem>
//         ))}
//       </Select>
//     </FormControl>

//     <FormControl sx={{ minWidth: 200 }}>
//       <InputLabel id="subscriber-ip-label">Subscriber IP (Optional)</InputLabel>
//       <Select
//         labelId="subscriber-ip-label"
//         value={subscriberIP}
//         label="Subscriber IP (Optional)"
//         onChange={handleSubscriberIPChange}
//         disabled={isCapturing}
//       >
//         {subscriberIPs.map((ip) => (
//           <MenuItem key={ip} value={ip}>{ip}</MenuItem>
//         ))}
//       </Select>
//     </FormControl>

//     <Button
//       variant="contained"
//       onClick={handleStartClick}
//       disabled={isCapturing || isStarting}
//       sx={{
//         bgcolor: '#FF8A65',
//         '&:hover': { bgcolor: '#FF7043' },
//         ml: 'auto'
//       }}
//     >
//       START
//     </Button>
//   </Box>
// </Collapse>

// {/* Capture Status */}
// {isCapturing && captureStatus && (
//   <Box mt={3}>
//     <Typography variant="subtitle1" mb={1}>
//       Capturing
//     </Typography>
//     <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
//       <Box sx={{ width: '100%', mr: 1 }}>
//         <LinearProgress
//           variant="determinate"
//           value={calculateProgress()}
//           sx={{
//             height: 10,
//             borderRadius: 5,
//             bgcolor: '#E0E0E0',
//             '& .MuiLinearProgress-bar': {
//               bgcolor: '#9C27B0'
//             }
//           }}
//         />
//       </Box>
//       <Typography variant="body2" color="text.secondary">
//         {captureStatus.capturedSize} out of {captureStatus.packetSize} packets
//       </Typography>
//     </Box>
//     <Box display="flex" justifyContent="flex-end">
//       <Button
//         variant="contained"
//         color="error"
//         onClick={handleStopClick}
//         disabled={isStopping}
//       >
//         STOP
//       </Button>
//     </Box>
//   </Box>
// )}

// {/* Capture Completed */}
// {captureCompleted && captureStatus && (
//   <Box mt={3}>
//     <Typography variant="subtitle1" color="success.main" mb={2}>
//       Capture Completed: {captureStatus.capturedSize} of {captureStatus.packetSize} Packets Saved
//     </Typography>
//     <Box display="flex" justifyContent="flex-end">
//       <Button
//         variant="contained"
//         color="primary"
//         startIcon={<DownloadIcon />}
//         onClick={handleDownloadClick}
//         disabled={isDownloading}
//         sx={{
//           bgcolor: '#00687A',
//           '&:hover': { bgcolor: '#005A6E' }
//         }}
//       >
//         DOWNLOAD
//       </Button>
//     </Box>
//   </Box>
// )}
//   </Paper>

// </Stack> */}
