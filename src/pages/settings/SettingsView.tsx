import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import type { JSX } from "react";
import { useNavigate } from "react-router-dom";
import { Main } from "../../components/buttons/drawer/InnerDrawer";
import CloseIcon from "@mui/icons-material/Close";
import {
  Box,
  Button,
  Chip,
  Divider,
  FormControl,
  FormHelperText,
  IconButton,
  InputLabel,
  Link,
  MenuItem,
  Paper,
  Select,
  Skeleton,
  Tooltip,
  Typography,
  useTheme,
} from "@mui/material";
import DeleteConfirmModal from "../../components/DeleteConfirmModal";
import type { IconButtonProps } from "@mui/material";
import SvgComponent from "../../components/SvgComponent";
import type { IconName } from "../../utils/types";
import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import {
  deleteSystemConfig,
  registerSystemConfig,
  updateHostName,
} from "./settingsService";
import SomethingWentWrong from "../../components/SomethingWentWrong";
import CommonModal from "../../components/modal/CommonModal";
import CustomOutlinedInput from "../../components/OutlinedInput";
import { useToast } from "../../components/snackBar/SnackBarComponent";
import { Pattern } from "../../utils/patternEnum";
import { CcsStatusEnum, type configPayload } from "./settingsInterface";
import ConfirmModal from "../../components/ConfirmModal";
import { useCcsConfig } from "../../hooks/useCcsConfig";
import ConnectServer from "./ConnectServer";
import type {
  Interface,
  InterfaceListResponse,
} from "../interfaces/physical/interfaceInterfaces";
import { getInterfaces } from "../interfaces/physical/physicalInterfaceService";
import SystemConfigNoGms from "./SystemConfigNoGms";
import { GridSaveAltIcon } from "@mui/x-data-grid";
import { FileCopyOutlined } from "@mui/icons-material";
import { useZustandStore } from "../../context/zustandStore";

interface TypoProps {
  title: string;
  value: string | undefined;
  showEdit?: boolean;
  handleEdit?: () => void;
  content?: JSX.Element;
  isLoading?: boolean;
}

export const TypoField = ({
  title,
  value,
  showEdit = false,
  handleEdit,
  content,
  isLoading,
}: TypoProps) => {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: "8px",
        flex: 1,
      }}
    >
      <Typography
        sx={{
          lineHeight: "20px",
          fontSize: "14px",
          fontWeight: "500",
          color: "text.secondary",
        }}
      >
        {title}
      </Typography>
      {content}
      <Box
        sx={{
          padding: "10px 14px",
          border: "1px solid #D0D5DD",
          boxShadow: "0px 1px 2px 0px rgba(16, 24, 40, 0.05)",
          borderRadius: "8px",
          display: "flex",
          alignItems: "center",
          position: "relative",
          minHeight: "46px",
        }}
      >
        {isLoading ? (
          <Skeleton variant="text" sx={{ fontSize: "1rem", width: "100%" }} />
        ) : (
          <Fragment>
            <Typography
              sx={{
                fontSize: "16px",
                fontWeight: 400,
                lineHeight: "24px",
                color:
                  value?.toLowerCase() === "none"
                    ? "text.secondary"
                    : "default",
                opacity: value?.toLowerCase() === "none" ? 0.8 : 1,
              }}
            >
              {value}
            </Typography>
            {showEdit && (
              <IconButton
                onClick={handleEdit}
                sx={{
                  // padding:'8px',
                  position: "absolute",
                  right: "14px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "text.secondary",
                  opacity: "0.7",
                }}
              >
                <SvgComponent
                  icon={"edit"}
                  style={{
                    fill: "currentcolor",
                    width: "20px",
                    height: "20px",
                  }}
                />
              </IconButton>
            )}
          </Fragment>
        )}
      </Box>
    </Box>
  );
};

interface ParentBoxComponentProps {
  headerIcon?: IconName;
  headerTitle: string;
  showEdit?: boolean;
  showActive?: boolean | null;
  showDelete?: boolean | null;
  childComponent: JSX.Element;
  handleEdit?: () => void;
  handleDelete?: () => void;
  isCcsConnected?: boolean | null;
  editButtonProps?: IconButtonProps;
  editTooltipTitle?: string;
}

const ParentBoxComponent = ({
  headerTitle,
  headerIcon,
  showActive,
  showDelete,
  showEdit,
  childComponent,
  handleDelete,
  handleEdit,
  isCcsConnected = false,
  editButtonProps,
  editTooltipTitle,
}: ParentBoxComponentProps) => {
  const theme = useTheme();

  return (
    <Box
      sx={{
        backgroundColor: "bacground.paper",
        boxShadow: theme.customShadows.md,
        borderRadius: "8px",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Box
        sx={{
          display: "flex",
          width: "100%",
          justifyContent: "space-between",
          alignItems: "center",
          paddingRight: "16px",
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            padding: "8px 16px",
          }}
        >
          <SvgComponent
            icon={headerIcon || "tableRows"}
            style={{ fill: "currentcolor" }}
          />
          <Typography
            variant="h1"
            sx={{
              fontSize: "16px",
              fontWeight: 600,
              lineHeight: "30px",
            }}
          >
            {headerTitle}
          </Typography>
        </Box>
        {showActive && (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            {isCcsConnected && (
              <Box
                sx={{
                  width: "18px",
                  height: "18px",
                  borderRadius: "50%",
                  backgroundColor: theme.palette.success.main,
                  marginRight: "4px",
                }}
              />
            )}
            <Tooltip title={editTooltipTitle}>
              <span>
                <IconButton
                  onClick={handleEdit}
                  sx={{
                    padding: "0px",
                    color: "text.secondary",
                    opacity: "0.7",
                  }}
                  {...editButtonProps}
                >
                  <SvgComponent
                    icon={"edit"}
                    style={{
                      fill: "currentcolor",
                      width: "20px",
                      height: "20px",
                    }}
                  />
                </IconButton>
              </span>
            </Tooltip>
            {showDelete && (
              <IconButton
                onClick={handleDelete}
                sx={{
                  padding: "0px",
                  color: "text.secondary",
                  opacity: "0.7",
                }}
              >
                <SvgComponent
                  icon={"delete"}
                  style={{
                    fill: "currentcolor",
                    width: "20px",
                    height: "20px",
                  }}
                />
              </IconButton>
            )}
          </Box>
        )}
        {showEdit && (
          <IconButton
            onClick={handleEdit}
            sx={{
              padding: "0px",
              color: "text.secondary",
              opacity: "0.7",
            }}
          >
            <SvgComponent
              icon={"edit"}
              style={{ fill: "currentcolor", width: "20px", height: "20px" }}
            />
          </IconButton>
        )}
      </Box>
      <Divider />
      {childComponent}
    </Box>
  );
};

type Props = {};

const SettingsView = (props: Props) => {
  const theme = useTheme();
  const { showToast } = useToast();
  const [globalInterfaces, setGlobalInterfaces] = useState<Interface[]>([]);
  const [openConfiguration, setOpenConfiguration] = useState<boolean>(false);
  const [apiFailed, setApiFailed] = useState(false);
  const [openHostName, setOpenHostName] = useState<boolean>(false);
  const [openConfirmDelete, setOpenConfirmDelete] = useState(false);
  const [deviceIdInput, setDeviceIdInput] = useState("");
  const [isDeviceIdValid, setIsDeviceIdValid] = useState(false);

  const [hostName, setHostName] = useState<string>("");
  const [location, setLocation] = useState<string>("");
  const [primaryIp, setPrimaryIp] = useState<string>("");
  const [mgmtIpFirst, setMgmtIpFirst] = useState<string>("");
  const [mgmtIpFirstError, setMgmtIpFirstError] = useState<string>("");
  const [primaryIpError, setPrimaryIpError] = useState<string>("");
  const [primaryMetadataIp, setPrimaryMetadataIp] = useState<string>("");
  const [ipAddresses, setIpAddresses] = useState<string[]>([]);
  const [primaryMetadataIpError, setPrimaryMetadataIpError] = useState<string>(
    ""
  );
  const [secondaryIp, setSecondaryIp] = useState<string>("");
  const [secondaryIpError, setSecondaryIpError] = useState<string>("");
  const [isSecondaryIPEdited, setIsSecondaryIPEdited] =
    useState<boolean>(false);
  const [secondaryMetadataIp, setSecondaryMetadataIp] = useState<string>("");
  const [secondaryMetadataIpError, setSecondaryMetadataIpError] = useState<
    string
  >("");
  const [isSecondaryMetaDataIPEdited, setIsSecondaryMetaDataIPEdited] = useState(false);
  const [showSaveButton, setShowSaveButton] = useState<boolean>(false)
  const [mang1, setMang1] = useState<string>("");
  const [mang1Error, setMang1Error] = useState<string>("");
  const [isMang1Edited, setIsMang1Edited] = useState<boolean>(false);
  const [meta1, setMeta1] = useState<string>("");
  const [meta1Error1, setMeta1Error] = useState<string>("");
  const [meta2, setMeta2] = useState<string>("");
  const [meta2Error, setMeta2Error] = useState<string>("");
  const [isMeta2Edited, setIsMeta2Edited] = useState<boolean>(false);
  const [lowPort, setLowPort] = useState<number>(12000);
  const [lowPortError, setLowPortError] = useState<string>("");
  const [highPort, setHighPort] = useState<number>(13000);
  const [highPortError, setHighPortError] = useState<string>("");
  const { isCCsConnected, setIsCCsConnected } = useZustandStore();

  const {
    data: interfaces = [],
    isLoading: interfcaeLoading,
    error: interfaceError,
    isError: isInterfaceError,
    refetch: refetchInterface,
  } = useQuery<InterfaceListResponse, Error, Interface[]>({
    queryKey: ["interfaces"],
    queryFn: getInterfaces,
    select: (response) => {
      return response.data;
    },
    retry: false,
    refetchInterval: 10000,
    placeholderData: keepPreviousData,
  });

  useEffect(() => {
    if (interfaces.length > 0) {
      setGlobalInterfaces(interfaces);

      const combinedIPs = interfaces.flatMap((intf) => {
        const addresses: string[] = [];
        if (intf.ipv4Address) addresses.push(intf.ipv4Address);
        if (intf.ipv6Address) addresses.push(intf.ipv6Address);
        return addresses;
      });
      console.log(combinedIPs)
      setIpAddresses(combinedIPs);
    }
  }, [interfaces]);
  const isFirstRender = useRef(true);

  const getAvailableIPs = () => {

    return ipAddresses.filter((ip) => ![mang1, meta1, meta2].includes(ip));
  };
  const {
    data: ccsConfig,
    isLoading,
    isError,
    error,
    refetch,
  } = useCcsConfig();
  console.log(ccsConfig)

  const initialConfigRef = useRef<any>(null);

  useEffect(() => {
    if (ccsConfig) {
      initialConfigRef.current = {
        hostname: ccsConfig.hostname || '',
        location: ccsConfig.location || '',
        mgmtIpFirst: ccsConfig.mgmtIpFirst || '',
        primaryIp: ccsConfig.primaryCcsMgmtIp || '',
        primaryMetadataIp: ccsConfig.primaryCcsMetadataIp || '',
        secondaryIp: ccsConfig.secondaryCcsMetadataIp || '',
        secondaryMetadataIp: ccsConfig.secondaryCcsMgmtIp || '',
        lowPort: parseInt(ccsConfig.ipdrLowPort || '12000', 10),
        highPort: parseInt(ccsConfig.ipdrHighPort || '13000', 10),
        mang1: ccsConfig.mgmtIpSecond || '',
        meta1: ccsConfig.metadataIpFirst || '',
        meta2: ccsConfig.metadataIpSecond || '',
      };

      setHostName(initialConfigRef.current.hostname);
      setLocation(initialConfigRef.current.location);
      setMgmtIpFirst(initialConfigRef.current.mgmtIpFirst);
      setPrimaryIp(initialConfigRef.current.primaryIp);
      setPrimaryMetadataIp(initialConfigRef.current.primaryMetadataIp);
      setSecondaryIp(initialConfigRef.current.secondaryIp);
      setSecondaryMetadataIp(initialConfigRef.current.secondaryMetadataIp);
      setLowPort(initialConfigRef.current.lowPort);
      setHighPort(initialConfigRef.current.highPort);
      setMang1(initialConfigRef.current.mang1);
      setMeta1(initialConfigRef.current.meta1);
      setMeta2(initialConfigRef.current.meta2);

      setShowSaveButton(false);
      setHostName(ccsConfig.hostname as string);
      setLocation(ccsConfig.location as string);
      setMgmtIpFirst(ccsConfig.mgmtIpFirst as string);
      setMang1(ccsConfig.mgmtIpFirst as string);
      if (
        ccsConfig?.ccsStatus === "REGISTRATION_ACCEPTED" ||
        ccsConfig?.ccsStatus === "DEREGISTRATION_PENDING"
      ) {
        setIsCCsConnected(true);
      } else {
        setIsCCsConnected(false);
      }
    }
  }, [ccsConfig]);

  useEffect(() => {
    const initial = initialConfigRef.current;
    if (!initial) return;

    const isModified =
      hostName !== initial.hostname ||
      location !== initial.location ||
      mgmtIpFirst !== initial.mgmtIpFirst ||
      primaryIp !== initial.primaryIp ||
      primaryMetadataIp !== initial.primaryMetadataIp ||
      secondaryIp !== initial.secondaryIp ||
      secondaryMetadataIp !== initial.secondaryMetadataIp ||
      lowPort !== initial.lowPort ||
      highPort !== initial.highPort ||
      mang1 !== initial.mang1 ||
      meta1 !== initial.meta1 ||
      meta2 !== initial.meta2;

    setShowSaveButton(isModified);
  }, [
    hostName,
    location,
    mgmtIpFirst,
    primaryIp,
    primaryMetadataIp,
    secondaryIp,
    secondaryMetadataIp,
    lowPort,
    highPort,
    mang1,
    meta1,
    meta2
  ]);
  useEffect(() => {
    if (apiFailed && !isError && !isInterfaceError) {
      setApiFailed(false);
    }
  }, [isError, isInterfaceError]);

  useEffect(() => {
    setIsDeviceIdValid(deviceIdInput === ccsConfig?.aigId);
  }, [deviceIdInput, ccsConfig?.aigId]);

  const handleRetryCcs = useCallback(async () => {
    setApiFailed(true); // ✅ Reset state before retrying
    await refetch();
    await refetchInterface();
  }, [isError, isInterfaceError]);

  const handleEditHostName = () => {
    setOpenHostName(true);
  };
  const handleOpenDeleteConfig = () => {
    setOpenConfirmDelete(true);
  };
  const handleOpenConfiguration = () => {
    setOpenConfiguration(true);
  };
  const handleChangeHostName = (e: any) => {
    const _hostName = e.target.value;
    setHostName(_hostName);
  };
  const handleChangeLocation = (e: any) => {
    const _location = e.target.value;
    setLocation(_location);
  };

  const validateIp = (ip: string, type?: "interfaceIPv4" | "interfaceIPv6"): string => {
    const parts = ip.split('/');
    const ipPart = parts[0];
    const subnetPart = parts[1];

    const ipv4Regex = new RegExp(Pattern.SCTPIP);
    const ipv6Regex = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:)|fe80:(:[0-9a-fA-F]{0,4}){0,4}%[0-9a-zA-Z]+|::(ffff(:0{1,4})?:)?((25[0-5]|(2[0-4]|1?[0-9])?[0-9])\.){3}(25[0-5]|(2[0-4]|1?[0-9])?[0-9])|([0-9a-fA-F]{1,4}:){1,4}:((25[0-5]|(2[0-4]|1?[0-9])?[0-9])\.){3}(25[0-5]|(2[0-4]|1?[0-9])?[0-9]))$/;
    const isValidIPv4 = ipv4Regex.test(ipPart);
    const isValidIPv6 = ipv6Regex.test(ipPart);

    if (!isValidIPv4 && !isValidIPv6) {
      return "Please enter a valid IPv4 or IPv6 address (with or without subnet)";
    }

    // Validate subnet if present
    if (subnetPart !== undefined) {
      const subnet = parseInt(subnetPart, 10);

      if (isValidIPv4) {
        // IPv4 subnet should be 0-32
        if (isNaN(subnet) || subnet < 0 || subnet > 32) {
          return "IPv4 subnet mask should be between 0 and 32";
        }
      } else if (isValidIPv6) {
        // IPv6 subnet should be 0-128
        if (isNaN(subnet) || subnet < 0 || subnet > 128) {
          return "IPv6 subnet mask should be between 0 and 128";
        }
      }
    }

    // Handle interface validation for IPv4
    if (type === "interfaceIPv4" && isValidIPv4) {
      const validPrefixes = globalInterfaces
        .map((intf) => intf.ipv4Address)
        .filter(Boolean)
        .map((ip) => ip!.split(".").slice(0, 3).join("."));

      if (!validPrefixes.some((prefix) => ipPart.startsWith(prefix + "."))) {
        return `IP should start with one of: ${[...new Set(validPrefixes)].join(
          ", "
        )}.xxx`;
      }
    }

    if (type === "interfaceIPv6" && isValidIPv6) {
      const validPrefixes = globalInterfaces
        .map((intf) => intf.ipv6Address)
        .filter(Boolean)
        .map(ip => {
          const groups = ip!.split(":");
          return groups.slice(0, 4).join(":");
        });

      if (!validPrefixes.some((prefix) => ipPart.startsWith(prefix + ":"))) {
        return `IPv6 should start with one of: ${[
          ...new Set(validPrefixes),
        ].join(", ")}:xxxx:xxxx:xxxx:xxxx`;
      }
    }

    return "";
  };

  const handleAutoCopyMasterChange = (
    e: any,
    setMasterValue: React.Dispatch<React.SetStateAction<string>>,
    setMasterErr: React.Dispatch<React.SetStateAction<string>>,
    isSlaveEdited: boolean,
    setSlaveValue?: React.Dispatch<React.SetStateAction<string>>
  ) => {
    const value = e.target.value;
    console.log("checkBalu", value);
    setMasterValue(value);

    const err = validateIp(value);
    setMasterErr(err);

    if (!isSlaveEdited && setSlaveValue) {
      setSlaveValue(value)
    }
  };

  const handleAutoCopySlaveChange = (
    e: any,
    setSlaveValue: React.Dispatch<React.SetStateAction<string>>,
    setIsSlaveEdited: React.Dispatch<React.SetStateAction<boolean>>,
    setSlaveErr: React.Dispatch<React.SetStateAction<string>>
  ) => {
    const value = e.target.value;
    setSlaveValue(value);
    setIsSlaveEdited(true);

    setSlaveErr(validateIp(value));
  };

  const handleChangePort = (e: any, type: "low" | "high") => {
    const portValue = Number(e.target.value);

    if (isNaN(portValue) || portValue < 0) {
      const errMsg = "Must be a positive number";
      type === "low" ? setLowPortError(errMsg) : setHighPortError(errMsg);
      return;
    }

    if (portValue === 0) {
      const errMsg = "Must be more than 0";
      type === "low" ? setLowPortError(errMsg) : setHighPortError(errMsg);
      return;
    }

    if (portValue > 65535) {
      const errMsg = "The maximum port number is 65535";
      type === "low" ? setLowPortError(errMsg) : setHighPortError(errMsg);
      return;
    }

    if (type === "low") {
      if (portValue > highPort!) {
        setLowPortError("Low port must be less than high port");
        return;
      }

      setLowPort(portValue);
      setLowPortError("");
      setHighPortError("");
    } else {
      if (portValue < lowPort!) {
        setHighPortError("High port must be greater than low port");
        return;
      }

      setHighPort(portValue);
      setHighPortError("");
      setLowPortError("");
    }
  };

  const { mutate, isPending } = useMutation({
    mutationKey: ["updateHostName"],
    mutationFn: ({
      hostName,
      location,
    }: {
      hostName: string;
      location: string;
    }) => updateHostName(hostName, location),
    onSuccess: async (response: any) => {
      showToast(response.msg, "success");
      setOpenHostName(false);
      await refetch();
    },
    onError: (error: any) => {
      showToast("something went wrong", "error");
    },
  });
  const handleSaveDeviceSettings = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    mutate({ hostName, location });
  };
  const { mutate: registerConfig, isPending: requesting } = useMutation({
    mutationKey: ["registerConfig"],
    mutationFn: (payload: configPayload) => registerSystemConfig(payload),
    onSuccess: async (response) => {
      // showToast("Request sent successfully", "success");
      setOpenConfiguration(false);
      resetConfigStates();
      await refetch();
    },
    onError: (error: any) => {
      console.log(error);
      let errorMsg = "";
      if (error.status !== 500) {
        errorMsg = error.response.data.message;
      } else {
        errorMsg = "Internal server error";
      }
      showToast(errorMsg, "error");
    },
  });
  const handleSaveConfiguration = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    const payload: configPayload = {
      mgmtIpFirst,
      primaryCcsMgmtIp: primaryIp,
      primaryCcsMetadataIp: primaryMetadataIp,
      secondaryCcsMgmtIp: secondaryIp,
      secondaryCcsMetadataIp: secondaryMetadataIp,
      mgmtIpSecond: mang1,
      metadataIpFirst: meta1,
      metadataIpSecond: meta2,
      ipdrLowPort: lowPort?.toString() as string,
      ipdrHighPort: highPort?.toString() as string,
    };
    registerConfig(payload);
  };


  const resetConfigStates = () => {
    setPrimaryIp("");
    setPrimaryMetadataIp("");
    setSecondaryMetadataIp("");
    setSecondaryIp("");
    setMang1("");
    setMeta1("");
    setMeta2("");
    setLowPort(0);
    setHighPort(0);
    setMgmtIpFirstError("");
    setPrimaryIpError("");
    setPrimaryMetadataIpError("");
    setSecondaryMetadataIpError("");
    setSecondaryIpError("");
    setMang1Error("");
    setMeta1Error("");
    setMeta2Error("");
    setLowPortError("");
    setHighPortError("");
  };

  const { mutate: deleteConfig, isPending: deviceRemoving } = useMutation({
    mutationKey: ["deleteDeviceConfig"],
    mutationFn: deleteSystemConfig,
    onSuccess: async (response) => {
      showToast("Device Configuration deleted successfully", "success");
      setOpenConfirmDelete(false);
      await refetch();
    },
    onError: (error: any) => {
      showToast(error.response.data.message || "something went wrong", "error");
    },
  });

  const handleDeleteConfiguration = () => {
    deleteConfig();
  };

  const disableSaveConfig =
    mgmtIpFirstError !== "" ||
    primaryIpError !== "" ||
    primaryMetadataIpError !== "" ||
    secondaryMetadataIpError !== "" ||
    secondaryIpError !== "" ||
    mang1Error !== "" ||
    meta1Error1 !== "" ||
    meta2Error !== "" ||
    lowPortError !== "" ||
    highPortError !== "";

  const dailogMaxWidth = "420px";

  const isIpv4Available = globalInterfaces.some(
    (item) => item.ipv4Address !== null && item.ipv4Address !== ""
  );
  // Helper function to get the appropriate IP address with IPv4 precedence
  const getDisplayIP = (iface: any) => {
    if (iface.ipv4Address) {
      return iface.ipv4Address;
    }
    if (iface.ipv6Address) {
      return iface.ipv6Address;
    }
    return null;
  };



  return apiFailed || isError || isInterfaceError ? (
    <SomethingWentWrong onRetry={handleRetryCcs} isLoading={isLoading} />
  ) : (
    <Main open={true}>
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          height: "100%",
        }}
      >
        <Paper
          elevation={0}
          sx={{
            padding: "10px 6px",
            display: "flex",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "6px",
              background: "rgba(0, 104, 122, 0.16)",
              color: "primary.main",
              width: "fit-content",
              padding: "5.5px",
              borderRadius: "50%",
            }}
          >
            <SvgComponent icon={"settings"} style={{ fill: "currentcolor" }} />
          </Box>
          <Typography
            variant="h1"
            sx={{
              fontSize: "18px",
              fontWeight: 600,
              lineHeight: "30px",
            }}
          >
            Settings
          </Typography>
        </Paper>
        <Box
          sx={{
            flex: 1,
            padding: "8px",
            overflowY: "auto",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <Box
            sx={{
              flex: 1,
              backgroundColor: "background.paper",
              borderRadius: "8px",
              padding: "12px",
              display: "flex",
              flexDirection: "column",
              gap: "12px",
            }}
          >
            <ParentBoxComponent
              headerTitle="Device Settings"
              showEdit={true}
              handleEdit={handleEditHostName}
              childComponent={
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "12px",
                    padding: "8px 16px 16px 16px",
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      gap: "24px",
                    }}
                  >
                    <TypoField
                      title="Device ID"
                      value={ccsConfig?.aigId ?? "None"}
                      isLoading={isLoading}
                    />
                    <TypoField
                      title="Host Name"
                      value={ccsConfig?.hostname ?? "None"}
                      isLoading={isLoading}
                      handleEdit={handleEditHostName}
                    />
                  </Box>
                  <Box
                    sx={{
                      display: "flex",
                      gap: "24px",
                    }}
                  >
                    <TypoField
                      title="Location"
                      value={ccsConfig?.location ?? "None"}
                      isLoading={isLoading}
                    />
                    <Box sx={{ flex: 1 }} />
                  </Box>
                </Box>
              }
            />
            {!isIpv4Available ? (
              <SystemConfigNoGms ccsConfig={ccsConfig} />
            ) : (
              <>

                <ParentBoxComponent
                  editButtonProps={{
                    disabled:
                      ccsConfig?.hostname !== null &&
                        ccsConfig?.location !== null &&
                        ccsConfig?.location !== "" &&
                        ccsConfig?.primaryCcsMgmtIp === null &&
                        isIpv4Available
                        ? false
                        : true,
                  }}
                  editTooltipTitle={
                    ccsConfig?.hostname === null && ccsConfig?.location === null
                      ? "Please Enter hostname and location"
                      : isIpv4Available
                        ? ""
                        : "Please add an IP to ur interface"
                  }
                  handleEdit={() => {
                    const isValid = Boolean(
                      ccsConfig?.hostname !== null &&
                      ccsConfig?.location !== null &&
                      ccsConfig?.primaryCcsMgmtIp === null
                    );
                    if (isValid) {
                      handleOpenConfiguration();
                    } else {
                      return;
                    }
                  }}
                  headerTitle="System Configuration"
                  showActive
                  // showDelete={!!ccsConfig?.primaryCcsMgmtIp}
                  showDelete={false}
                  handleDelete={handleOpenDeleteConfig}
                  isCcsConnected={ccsConfig?.ccsStatus === CcsStatusEnum.REGISTRATION_ACCEPTED}
                  childComponent={
                    <Box
                      sx={{
                        display: "flex",
                        padding: "0px 12px",
                      }}
                    >
                      <Box
                        sx={{
                          flex: 1,
                          display: "flex",
                          flexDirection: "column",
                          padding: "0px 12px 12px 12px",
                          gap: "6px",
                        }}
                      >
                        <Box
                          sx={{
                            padding: "8px 16px",
                            display: "flex",
                            alignItems: "center",
                            gap: "12px",
                            borderBottom: "1px solid #EAECF0",
                            color: "text.secondary",
                          }}
                        >
                          <SvgComponent
                            icon={"manufacturing"}
                            style={{ fill: "currentcolor" }}
                          />
                          <Typography
                            sx={{
                              fontSize: "16px",
                              fontWeight: 600,
                              lineHeight: "30px",
                              color: "#464646",
                            }}
                          >
                            CCS Configuration
                          </Typography>
                          <Box sx={{ marginLeft: "auto" }}>
                            {ccsConfig && (
                              <ConnectServer
                                deviceInfo={ccsConfig}
                                getApiData={refetch}
                              />
                            )}
                          </Box>
                        </Box>
                        <Box
                          sx={{
                            width: "100%",
                            display: "flex",
                          }}
                        >
                          <Box
                            sx={{
                              width: "100%",
                              display: "flex",
                              flexDirection: "column",
                              gap: "24px",
                            }}
                          >
                            <Box
                              sx={{
                                flex: 1,
                                padding: "8px 16px",
                                display: "flex",
                                alignItems: "center",
                                gap: "12px",
                                borderBottom: "1px solid #EAECF0",
                                color: "text.secondary",
                              }}
                            >
                              <Typography
                                sx={{
                                  fontSize: "16px",
                                  fontWeight: 600,
                                  lineHeight: "30px",
                                  color: "text.secondary",
                                }}
                              >
                                Primary CCS
                              </Typography>
                            </Box>
                            <Box
                              sx={{
                                display: "flex",
                                flexDirection: "column",
                                gap: "12px",
                              }}
                            >
                              <FormControl
                                sx={{ width: "100%", gap: "6px", flex: 1 }}
                                error={!!primaryIpError}>
                                <CustomOutlinedInput
                                  value={primaryIp || ""}
                                  isCustom={false}
                                  // onChange={(e) =>
                                  //   handleChangeIp(
                                  //     e,
                                  //     undefined,
                                  //     setPrimaryIp,
                                  //     setPrimaryIpError
                                  //   )
                                  // }
                                  onChange={(e) => {
                                    handleAutoCopyMasterChange(
                                      e,
                                      setPrimaryIp,
                                      setPrimaryIpError,
                                      isSecondaryIPEdited,
                                      setSecondaryIp
                                    )
                                  }
                                  }
                                  label="Primary CCS Server IP"
                                  placeholder="Primary CCS Server IP"
                                  required
                                  autoFocus
                                />
                                <FormHelperText id="outlined-name-helper-text">
                                  {primaryIpError}
                                </FormHelperText>
                              </FormControl>
                              <FormControl
                                sx={{ width: "100%", gap: "6px", flex: 1 }}
                                error={!!primaryMetadataIpError}
                              >
                                <CustomOutlinedInput
                                  value={primaryMetadataIp || ""}
                                  isCustom={false}
                                  placeholder="Metadata IP"
                                  // onChange={(e) =>
                                  //   handleChangeIp(
                                  //     e,
                                  //     undefined,
                                  //     setPrimaryMetadataIp,
                                  //     setPrimaryMetadataIpError
                                  //   )
                                  // }
                                  onChange={
                                    (e) => {
                                      handleAutoCopyMasterChange(
                                        e,
                                        setPrimaryMetadataIp,
                                        setPrimaryMetadataIpError,
                                        isSecondaryMetaDataIPEdited,
                                        setSecondaryMetadataIp
                                      )
                                    }
                                  }
                                  label={"Metadata IP"}
                                  required
                                />
                                <FormHelperText id="outlined-name-helper-text">
                                  {primaryMetadataIpError}
                                </FormHelperText>
                              </FormControl>
                            </Box>
                          </Box>
                          <Divider
                            sx={{
                              height: "100%",
                              backgroundColor: theme.palette.divider,
                              width: "1.5px",
                              marginX: "16px",
                            }}
                          />
                          <Box
                            sx={{
                              width: "100%",
                              display: "flex",
                              flexDirection: "column",
                              gap: "24px",
                            }}
                          >
                            <Box
                              sx={{
                                flex: 1,
                                padding: "8px 16px",
                                display: "flex",
                                alignItems: "center",
                                gap: "12px",
                                borderBottom: "1px solid #EAECF0",
                                color: "text.secondary",
                              }}
                            >
                              <Typography
                                sx={{
                                  fontSize: "16px",
                                  fontWeight: 600,
                                  lineHeight: "30px",
                                  color: "text.secondary",
                                }}
                              >
                                Secondary CCS
                              </Typography>
                            </Box>
                            <Box
                              sx={{
                                display: "flex",
                                flexDirection: "column",
                                gap: "12px",
                              }}
                            >
                              <FormControl
                                sx={{ width: "100%", gap: "6px", flex: 1 }}
                                error={!!secondaryIpError}
                              >
                                <CustomOutlinedInput
                                  value={secondaryIp}
                                  isCustom={false}
                                  placeholder="Secondary CCS Server IP"
                                  // onChange={(e) =>
                                  //   handleChangeIp(
                                  //     e,
                                  //     undefined,
                                  //     setSecondaryIp,
                                  //     setSecondaryIpError
                                  //   )
                                  // }
                                  onChange={(e) => {
                                    handleAutoCopySlaveChange(
                                      e,
                                      setSecondaryIp,
                                      setIsSecondaryIPEdited,
                                      setSecondaryIpError
                                    )
                                  }}
                                  label={"Secondary CCS Server IP"}
                                />
                                <FormHelperText id="outlined-name-helper-text">
                                  {secondaryIpError}
                                </FormHelperText>
                              </FormControl>
                              <FormControl
                                sx={{ width: "100%", gap: "6px", flex: 1 }}
                                error={!!secondaryMetadataIpError}
                              >
                                <CustomOutlinedInput
                                  value={secondaryMetadataIp}
                                  isCustom={false}
                                  placeholder="Metadata IP"
                                  // onChange={(e) =>
                                  //   handleChangeIp(
                                  //     e,
                                  //     undefined,
                                  //     setSecondaryMetadataIp,
                                  //     setSecondaryMetadataIpError
                                  //   )
                                  // }
                                  onChange={(e) => {
                                    handleAutoCopySlaveChange(
                                      e,
                                      setSecondaryMetadataIp,
                                      setIsSecondaryMetaDataIPEdited,
                                      setSecondaryMetadataIpError
                                    )
                                  }}
                                  label={"Metadata IP"}
                                />
                                <FormHelperText id="outlined-name-helper-text">
                                  {secondaryMetadataIpError}
                                </FormHelperText>
                              </FormControl>
                            </Box>
                          </Box>
                        </Box>
                      </Box>
                      <Divider
                        sx={{
                          height: "100%",
                          width: "1px",
                          backgroundColor: "#EAECF0",
                        }}
                        variant="middle"
                      />
                      <Box
                        sx={{
                          flex: 1,
                          display: "flex",
                          flexDirection: "column",
                          padding: "0px 12px 12px 12px",
                          gap: "6px",
                        }}
                      >
                        <Box
                          sx={{
                            padding: "8px 16px",
                            display: "flex",
                            alignItems: "center",
                            gap: "12px",
                            borderBottom: "1px solid #EAECF0",
                            color: "text.secondary",
                          }}
                        >
                          <SvgComponent
                            icon={"manufacturing"}
                            style={{ fill: "currentcolor" }}
                          />
                          <Typography
                            sx={{
                              fontSize: "16px",
                              fontWeight: 600,
                              lineHeight: "30px",
                              color: "#464646",
                            }}
                          >
                            AIG Configuration
                          </Typography>
                        </Box>
                        <Box
                          sx={{
                            display: "flex",
                            flexDirection: "column",
                            gap: "12px",
                          }}
                        >
                          <Box
                            sx={{
                              display: "flex",
                              gap: "12px",
                              alignItems: "center",
                            }}
                          >
                            <FormControl
                              sx={{ width: "100%", gap: "6px", flex: 1 }}
                              error={!!mgmtIpFirstError}
                            >
                              <CustomOutlinedInput
                                value={mgmtIpFirst || ""}
                                isCustom={false}
                                placeholder="Mangement IP-1"
                                onChange={(e) =>
                                  // handleChangeIp(
                                  //   e,
                                  //   undefined,
                                  //   setMgmtIpFirst,
                                  //   setMgmtIpFirstError
                                  // )
                                  handleAutoCopyMasterChange(
                                    e,
                                    setMgmtIpFirst,
                                    setMgmtIpFirstError,
                                    isMang1Edited,
                                  )

                                }
                                label={"Mangement IP-1"}
                                required
                              />
                              <FormHelperText id="outlined-name-helper-text">
                                {mgmtIpFirstError}
                              </FormHelperText>
                            </FormControl>

                            <FormControl sx={{ width: "100%", gap: "6px", flex: 1 }} error={!!mang1Error}>
                              <InputLabel id="metadata-ip-mang1-label">Mangement IP-2 *</InputLabel>
                              <Select
                                labelId="metadata-ip-mang1-label"
                                id="metadata-ip-mang1"
                                value={mang1 || ""}
                                label="Metadata IP-1"
                                onChange={(e) =>
                                  handleAutoCopyMasterChange(
                                    { target: { value: e.target.value } } as React.ChangeEvent<HTMLInputElement>,
                                    setMang1,
                                    setMang1Error,
                                    isMeta2Edited,
                                    // setMeta2
                                  )
                                }
                                required
                                renderValue={(selected) => selected || "Select an interface"}
                                MenuProps={{
                                  PaperProps: {
                                    onMouseDown: (e: React.MouseEvent<HTMLDivElement>) => e.stopPropagation(),
                                  },
                                }}
                              >
                                <MenuItem value="">
                                  <em>None</em>
                                </MenuItem>
                                {getAvailableIPs().map((ip) => (
                                  <MenuItem
                                    key={ip}
                                    value={ip}
                                    sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", pr: 1 }}
                                  >
                                    <Box sx={{ display: "flex", flexDirection: "column", alignItems: "flex-start", flex: 1 }}>
                                      <Box sx={{ fontWeight: 500 }}>{ip}</Box>
                                    </Box>

                                  </MenuItem>
                                ))}
                              </Select>
                              <FormHelperText>{mang1Error}</FormHelperText>
                            </FormControl>


                          </Box>
                          <Box
                            sx={{
                              display: "flex",
                              gap: "12px",
                              alignItems: "center",
                            }}
                          >
                            <FormControl sx={{ width: "100%", gap: "6px", flex: 1 }} error={!!meta1Error1}>
                              <InputLabel id="metadata-ip-meta1-label">Metadata IP-1 *</InputLabel>
                              <Select
                                labelId="metadata-ip-meta1-label"
                                id="metadata-ip-meta1"
                                value={meta1 || ""}
                                label="Metadata IP-1"
                                onChange={(e) =>
                                  handleAutoCopyMasterChange(
                                    { target: { value: e.target.value } } as React.ChangeEvent<HTMLInputElement>,
                                    setMeta1,
                                    setMeta1Error,
                                    isMeta2Edited,
                                  )
                                }
                                required
                                renderValue={(selected) => selected || "Select an interface"}
                                MenuProps={{
                                  PaperProps: {
                                    onMouseDown: (e: React.MouseEvent<HTMLDivElement>) => e.stopPropagation(),
                                  },
                                }}
                              >
                                <MenuItem value="">
                                  <em>None</em>
                                </MenuItem>
                                {getAvailableIPs().map((ip) => (
                                  <MenuItem
                                    key={ip}
                                    value={ip}
                                    sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", pr: 1 }}
                                  >
                                    <Box sx={{ display: "flex", flexDirection: "column", alignItems: "flex-start", flex: 1 }}>
                                      <Box sx={{ fontWeight: 500 }}>{ip}</Box>
                                    </Box>
                                    {meta1 === ip && (
                                      <IconButton
                                        size="small"
                                        onMouseDown={(e) => {
                                          e.preventDefault();
                                          e.stopPropagation();
                                        }}
                                        onClick={(e) => {
                                          e.preventDefault();
                                          e.stopPropagation();
                                          handleAutoCopyMasterChange(
                                            { target: { value: "" } } as React.ChangeEvent<HTMLInputElement>,
                                            setMeta1,
                                            setMeta1Error,
                                            isMeta2Edited,
                                            // setMeta2
                                          );
                                        }}
                                        sx={{ ml: 1, "&:hover": { backgroundColor: "action.hover" } }}
                                      >
                                        <CloseIcon fontSize="small" />
                                      </IconButton>
                                    )}
                                  </MenuItem>
                                ))}
                              </Select>
                              <FormHelperText>{meta1Error1}</FormHelperText>
                            </FormControl>

                            <FormControl sx={{ width: "100%", gap: "6px", flex: 1 }} error={!!meta2Error}>
                              <InputLabel id="metadata-ip-2-label">Metadata IP-2</InputLabel>
                              <Select
                                labelId="metadata-ip-2-label"
                                id="metadata-ip-2"
                                value={meta2 || ""}
                                label="Metadata IP-2"
                                onChange={(e) =>
                                  handleAutoCopySlaveChange(
                                    { target: { value: e.target.value } } as React.ChangeEvent<HTMLInputElement>,
                                    setMeta2,
                                    setIsMeta2Edited,
                                    setMeta2Error
                                  )
                                }
                                renderValue={(selected) => selected || "Select an interface"}
                                MenuProps={{
                                  PaperProps: {
                                    onMouseDown: (e: React.MouseEvent<HTMLDivElement>) => e.stopPropagation(),
                                  },
                                }}
                              >
                                <MenuItem value="">
                                  <em>None</em>
                                </MenuItem>
                                {getAvailableIPs().map((ip) => (
                                  <MenuItem
                                    key={ip}
                                    value={ip}
                                    sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", pr: 1 }}
                                  >
                                    <Box sx={{ display: "flex", flexDirection: "column", alignItems: "flex-start", flex: 1 }}>
                                      <Box sx={{ fontWeight: 500 }}>{ip}</Box>
                                    </Box>
                                    {meta2 === ip && (
                                      <IconButton
                                        size="small"
                                        onMouseDown={(e) => {
                                          e.preventDefault();
                                          e.stopPropagation();
                                        }}
                                        onClick={(e) => {
                                          e.preventDefault();
                                          e.stopPropagation();
                                          handleAutoCopySlaveChange(
                                            { target: { value: "" } } as React.ChangeEvent<HTMLInputElement>,
                                            setMeta2,
                                            setIsMeta2Edited,
                                            setMeta2Error
                                          );
                                        }}
                                        sx={{ ml: 1, "&:hover": { backgroundColor: "action.hover" } }}
                                      >
                                        <CloseIcon fontSize="small" />
                                      </IconButton>
                                    )}
                                  </MenuItem>
                                ))}
                              </Select>
                              <FormHelperText>{meta2Error}</FormHelperText>
                            </FormControl>

                          </Box>
                          <Box
                            sx={{
                              display: "flex",
                              gap: "12px",
                              alignItems: "center",
                            }}
                          >
                            <FormControl
                              sx={{ width: "100%", gap: "6px", flex: 1 }}
                              error={!!highPortError}
                            >
                              <CustomOutlinedInput
                                value={highPort ?? ""}
                                type={"number"}
                                isCustom={false}
                                placeholder="HighPort"
                                label={"High port"}
                                required
                                onChange={(e) => handleChangePort(e, "high")}
                              />
                              <FormHelperText
                                id="demo-helper-text-aligned"
                                sx={{
                                  fontSize: "12px",
                                  minHeight: "18px",
                                }}
                              >
                                {highPortError}
                              </FormHelperText>
                            </FormControl>
                            <FormControl
                              sx={{ width: "100%", gap: "6px", flex: 1 }}
                              error={!!lowPortError}
                            >
                              <CustomOutlinedInput
                                value={lowPort ?? ""}
                                type="number"
                                isCustom={false}
                                placeholder="Low port"
                                label={"Low port"}
                                onChange={(e) => handleChangePort(e, "low")}
                                required
                              />
                              <FormHelperText
                                id="demo-helper-text-aligned"
                                sx={{
                                  fontSize: "12px",
                                  minHeight: "18px",
                                }}
                              >
                                {lowPortError}
                              </FormHelperText>
                            </FormControl>
                          </Box>
                        </Box>
                        {showSaveButton && <Box display="flex" justifyContent="flex-end" gap={2} mt={1}>
                          <Button
                            variant="outlined"
                            color="inherit"
                            onClick={() => setShowSaveButton(false)}
                            startIcon={<CloseIcon />}
                          >
                            Cancel
                          </Button>
                          <Button
                            variant="contained"
                            color="primary"
                            onClick={handleSaveConfiguration}
                            startIcon={<FileCopyOutlined />}
                          >
                            Save
                          </Button>
                        </Box>}


                      </Box>
                    </Box>
                  }
                />
              </>


            )}
            {ccsConfig?.ccsStatus === CcsStatusEnum.REGISTRATION_PENDING &&
              <Box
                sx={{
                  backgroundColor: '#f5f5f5',
                  padding: 2,
                  borderRadius: 1,
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <Typography variant="body1" sx={{ mr: 1 }}>
                  Registration request sent. Status:
                </Typography>
                <Typography variant="body1" sx={{ color: 'orange' }}>
                  Waiting for approval...
                </Typography>
              </Box>}
            {ccsConfig?.ccsStatus === CcsStatusEnum.REGISTRATION_ACCEPTED && (
              <Box
                sx={{
                  backgroundColor: "background.paper",
                  boxShadow: theme.customShadows.md,
                  borderRadius: "8px",
                  marginBottom: 2,
                  padding: 2,
                  minWidth: 500,
                }}
              >
                <Button
                  variant="contained"
                  onClick={handleOpenDeleteConfig}
                  startIcon={
                    <SvgComponent
                      icon="delete"
                      style={{
                        fill: "#fff",
                        width: "16px",
                        height: "16px",
                      }}
                    />
                  }
                  sx={{
                    color: "#fff",
                    borderColor: "#D92D20",
                    textTransform: "none",
                    fontSize: "14px",
                    fontWeight: 600,
                    lineHeight: "20px",
                    padding: "10px 16px",
                    borderRadius: "8px",
                  }}
                >
                  Deregister
                </Button>
              </Box>
            )}
            {ccsConfig?.ccsStatus === CcsStatusEnum.DEREGISTRATION_PENDING &&
              <Box
                sx={{
                  backgroundColor: '#f5f5f5',
                  padding: 2,
                  borderRadius: 1,
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <Typography variant="body1" sx={{ mr: 1 }}>
                  Registration request sent. Status:
                </Typography>
                <Typography variant="body1" sx={{ color: 'orange' }}>
                  Waiting for approval...
                </Typography>
              </Box>}

          </Box>
        </Box>
      </Box>
      <CommonModal
        open={openHostName}
        handleClose={() => {
          setOpenHostName(false);
          setHostName("");
        }}
        apiLoading={isPending}
        dilogMaxWidth={dailogMaxWidth}
        btnProps={{
          sx: {
            backgroundColor: "#ffa154",
          },
        }}
        btnType="submit"
        slotProps={{
          paper: {
            component: "form",
            onSubmit: handleSaveDeviceSettings,
          },
        }}
        btntitle="save"
      >
        <Box
          sx={{
            padding: "18px 24px 24px 24px",
            display: "flex",
            flexDirection: "column",
            gap: "12px",
          }}
        >
          <Typography
            variant="h1"
            sx={{
              lineHeight: "28px",
              fontSize: "18px",
              fontWeight: 600,
            }}
          >
            Device Settings
          </Typography>
          <CustomOutlinedInput
            value={hostName || ""}
            isCustom={false}
            placeholder="Name"
            onChange={handleChangeHostName}
            label="Host Name"
            autoFocus={true}
          />
          <CustomOutlinedInput
            value={location || ""}
            isCustom={false}
            placeholder="Bangalore"
            onChange={handleChangeLocation}
            label="Location"
          />
        </Box>
      </CommonModal>

      <DeleteConfirmModal
        open={openConfirmDelete}
        onClose={() => {
          setOpenConfirmDelete(false);
          setDeviceIdInput("");
        }}
        onConfirm={handleDeleteConfiguration}
        itemToDelete={ccsConfig?.aigId || ""}
        itemName={ccsConfig?.aigId || ""}
        loading={deviceRemoving}
        title="Request Deregistration"
        confirmButtonText="Delete"
        confirmText="This request will be sent to CCS for admin approval. The device will remain active until the request is accepted."
        description="Please type"
      />

    </Main>
  );
};

export default SettingsView;
