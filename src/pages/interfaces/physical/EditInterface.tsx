import {
  Box,
  Button,
  FormControl,
  FormHelperText,
  Grid,
  OutlinedInput,
  Radio,
  Select,
  Stack,
  Switch,
  Tooltip,
  Typography,
  useTheme,
} from "@mui/material";
import React, { Fragment, useEffect, useMemo, useRef, useState } from "react";
import AccordianTab from "../../../components/AccordiaonTab";
import PanelItem from "../../../components/PanelItem";

import { Pattern } from "../../../utils/patternEnum";

import { useToast } from "../../../components/snackBar/SnackBarComponent";
import dayjs, { Dayjs } from "dayjs";

import HeaderBtn from "../../../components/header/HeaderBtn";
import { useNavigate } from "react-router-dom";
import SubscriberList from "../../dpiPolicy/create/SubscriberList";
import type {
  AppGroup,
  DpiPolicy,
  DpiPolicyCreateRequest,
  DpiPolicyProfile,
  DpiPolicyResponse,
  DpiPolicySubscriber,
  DpiPolicyUpdatePayload,
  Plan,
} from "../../dpiPolicy/dpiPolicyInterfaces";
import Profile from "../../dpiPolicy/create/Profile";

import {
  checkDpiPolicyExists,
  createDpiPolicy,
  updateDpiPolicy,
} from "../../dpiPolicy/dpiPolicyService";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { Interface, PayloadInterface } from "./interfaceInterfaces";
import { updateInterface, updateInterfaceIPv6Enable } from "./physicalInterfaceService";
import ConfirmModal from "../../../components/ConfirmModal";

type EditInterfaceProps = {
  isEditMode?: boolean;
  selectedInterface?: Interface | null;
  handleSuccess: () => void;
};

const EditInterface = ({
  isEditMode = false,
  selectedInterface,
  handleSuccess,
}: EditInterfaceProps) => {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [name, setName] = useState<string>(
    selectedInterface ? selectedInterface.name : ""
  );
  const [portMode, setPortMode] = useState<string>(
    selectedInterface?.portMode || "L2"
  );
  const [tempPortMode, setTempPortMode] = useState<string>("");

  const [mtu, setMtu] = useState<number>(selectedInterface?.mtu || 0)
  const [networkSpeed, setNetworkSpeed] = useState<number>(selectedInterface?.networkSpeed || 0)
  const [networkSpeedType, setNetworkSpeedType] = useState<string>(selectedInterface?.networkSpeedType || "Mbps")
  const [ipdrEnable, setIpdrEnable] = useState<boolean>(selectedInterface ? selectedInterface.ipdrEnable : false);
  const [datapathTag, setDatapathTag] = useState<string>(
    selectedInterface?.datapathTag || "none"
  );  // IP address states
  const [ipv4Address, setIpv4Address] = useState<string | null>(
    selectedInterface?.ipv4Address || null
  );
  const [ipv6Address, setIpv6Address] = useState<string | null>(
    selectedInterface?.ipv6Address || null
  );
  const [ipv6Enable, setIpv6Enable] = useState<boolean>(
    selectedInterface?.ipv6Enable || false
  );
  const [disablePortL3, setDisablePortL3] = useState<boolean>(selectedInterface?.bridge?.bridgeId ? true : false);
  const [disableButton, setDisableButton] = useState(false)
  // Validation error states
  const [ipv4Error, setIpv4Error] = useState<string>("");
  const [ipv6Error, setIpv6Error] = useState<string>("");

  const [openChangeModal, setOpenChangeModal] = useState<boolean>(false);

  const updateInterfaceMutation = useMutation({
    mutationFn: ({ interfaceIndex, payload }: { interfaceIndex: number; payload: PayloadInterface }) => updateInterface(interfaceIndex, payload),
    onSuccess: () => {
      console.log("Entered SUccess");
      queryClient.invalidateQueries({ queryKey: ["interfaces"] });
      showToast("Interface updated successfully", "success");
      navigate("/interfaces/physical");
      // Also call the handleSuccess callback if provided
      if (typeof handleSuccess === "function") {
        handleSuccess();
      }
    },
    onError: (error) => {
      // Show error in snackbar but stay on the current page
      let errorMessage = "Failed to update interface";

      // Handle different error formats that might come from the API
      if (error && (error as any).response) {
        const responseData = (error as any).response.data;

        // Check if response.data is an object with a message property
        if (responseData && typeof responseData === 'object') {
          if (typeof responseData.message === 'string') {
            errorMessage = responseData.message;
          } else if (responseData.error && typeof responseData.error === 'string') {
            errorMessage = responseData.error;
          } else {
            // If the error is a complex object, just use a generic message
            // to avoid passing objects to the snackbar
            errorMessage = 'Interface update failed. Please check the data and try again.';
          }
        } else if (typeof responseData === 'string') {
          errorMessage = responseData;
        }
      }

      // Always ensure we're passing a string to the snackbar
      showToast(errorMessage, "error");
      console.error("Error updating interface:", error);
    },
  });

  // Mutation API Call for updating ip v6 state
  const updateIpv6StateMutation = useMutation({
    mutationFn: ({ interfaceId, v6State }: { interfaceId: number; v6State: boolean }) => updateInterfaceIPv6Enable(interfaceId, v6State),
    onSuccess: () => {
      // queryClient.invalidateQueries({ queryKey: ["interfaces"] });
      showToast("Interface v6 updated")
    },
    onError: (error) => {
      console.error("Error updating ipv6 state:", error);
    }
  })

  const handlePortModeChange = () => {
    if (tempPortMode)
      setPortMode(tempPortMode);
    setOpenChangeModal(false)
  }

  const handleEditInterface = () => {
    const payload: PayloadInterface = {}

    if (!selectedInterface) return
    if (selectedInterface?.portMode !== portMode && portMode) payload.portMode = portMode;
    // if (selectedInterface?.linkSpeed?.match(/^\d+/)?.[0] !== portSpeed && portSpeed) payload.linkSpeed = `${portSpeed} ${portSpeedType}`;
    if (selectedInterface?.mtu !== mtu && mtu) payload.mtu = mtu;
    if (selectedInterface?.networkSpeed !== networkSpeed && networkSpeed && networkSpeedType) {
      payload.networkSpeed = networkSpeed;
      payload.networkSpeedType = networkSpeedType;
    }
    if (selectedInterface?.networkSpeedType !== networkSpeedType && networkSpeedType) payload.networkSpeedType = networkSpeedType;
    if (selectedInterface?.ipdrEnable !== ipdrEnable) {
      payload.ipdrEnable = ipdrEnable;
    }
    if (selectedInterface?.datapathTag !== datapathTag && datapathTag) payload.datapathTag = datapathTag;
    if (selectedInterface?.ipv4Address !== ipv4Address ) {

      payload.ipv4Address = ipv4Address?.trim();
      if(ipv4Address === ""){
        payload.ipv4Address = null
      }
      payload.portMode = portMode;
    }
    if (selectedInterface?.ipv6Address !== ipv6Address ) {
      payload.ipv6Address = ipv6Address?.trim()
      payload.ipv6Enable = ipv6Enable
      if(ipv6Address === ""){
        payload.ipv6Address = null
        payload.ipv6Enable = false
      }
      payload.portMode = portMode
    };
    if (selectedInterface?.ipv6Enable !== ipv6Enable) {
      payload.ipv6Enable = ipv6Enable
      payload.ipv6Address = ipv6Address?.trim()
      if(ipv6Address === ""){
        payload.ipv6Address = null
        payload.ipv6Enable = false
      }
      payload.portMode = portMode
    };

    updateInterfaceMutation.mutate({ interfaceIndex: selectedInterface.interfaceIndex, payload });
  };

  // useEffect(() => {
  //   if (selectedInterface?.id && selectedInterface.ipv6Enable !== ipv6Enable) {
  //     updateIpv6StateMutation.mutate({
  //       interfaceId: selectedInterface?.id,
  //       v6State: ipv6Enable
  //     })
  //   }
  // },
  //   [ipv6Enable])

  useEffect(() => {
    const speedLimits = {
      gbps: { "10G": 10, "100G": 100 },
      mbps: { "10G": 10000, "100G": 100000 }
    };

    const speedType = networkSpeedType.toLowerCase() as 'gbps' | 'mbps';
    const limit = speedLimits[speedType]?.[selectedInterface?.linkSpeed as keyof typeof speedLimits['gbps']];
    const disable = limit !== undefined && networkSpeed > limit;
    if (portMode === 'L3') {
      setDisableButton(
        disable ||
        (!ipv4Address && !ipv6Address) ||
        (ipv6Enable && !ipv6Address) ||
        ipv4Error !== "" ||
        ipv6Error !== ""
      );
    } else {
      setDisableButton(disable);
    }

    if (portMode === "L2") {
      setIpv6Enable(false)
    }
  }, [networkSpeed, networkSpeedType, selectedInterface, portMode, ipv4Address, ipv4Error, ipv6Address, ipv6Error, ipv6Enable]);


  return (
    <>
      <Box
        sx={{
          position: "absolute",
          top: 0,
          right: 0,
          display: "flex",
          padding: "10px 24px",
          gap: 1,
        }}
      >

        <HeaderBtn
          title="Update"
          icon="save"
          disabled={disableButton}
          apiLoading={updateInterfaceMutation.isPending}
          handleOnclick={handleEditInterface}
        />

      </Box>
      <Box
        sx={{
          p: "16px",
          display: "flex",
          flexDirection: "column",
          height: "100%",
          width: "100%",
          // overflowY: "auto",
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            flex: 1,
            height: "100%",
            gap: "6px",
          }}
        >
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              height: "100%",
              backgroundColor: "background.contentBgColor",
            }}
          >
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                height: "100%",
                padding: "8px",
                backgroundColor: "background.contentBgColor",
                gap: "8px",
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: "4px",
                  backgroundColor: "#fff",
                  padding: "16px",
                  borderTopLeftRadius: "10px",
                  borderTopRightRadius: "10px",
                }}
              >
                <Radio checked={true} />
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "4px",
                  }}
                >
                  <Typography
                    variant="h1"
                    sx={{
                      fontSize: "15px",
                      fontWeight: 600,
                      fontFamily: "Montserrat",
                      lineHeight: "100%",
                      color: "#000000",
                    }}
                  >
                    Interface details - {name}
                  </Typography>
                  <Typography
                    sx={{
                      fontFamily: "Inter",
                      fontSize: "12px",
                      fontWeight: 400,
                      lineHeight: "20px",
                      color: "475467",
                    }}
                  >
                    Select the available interfaces to make bridge.
                  </Typography>
                </Box>
              </Box>

              <Box
                sx={{
                  p: 4,
                  pt: 2,
                  backgroundColor: "#FFFFFF",
                  borderRadius: 2,
                  width: "100%",
                  maxHeight: "500px",
                  overflow: "auto",
                  scrollbarWidth: "none" /* Firefox */,
                  msOverflowStyle: "none" /* IE and Edge */,
                  "&::-webkit-scrollbar": {
                    display: "none" /* Chrome, Safari and Opera */,
                  },
                  boxShadow:
                    "0px 1px 3px rgba(16, 24, 40, 0.1), 0px 1px 2px rgba(16, 24, 40, 0.06)",
                }}
              >
                {/* Row 1: Port Mode */}
                <Box>
                  <Typography
                    variant="subtitle2"
                    sx={{ mb: 1.5, fontWeight: 500, color: "#344054" }}
                  >
                    Port Mode
                  </Typography>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      p: 1,
                      border: "1px solid #EAECF0",
                      borderRadius: "8px",
                      boxShadow:
                        "0px 1px 3px rgba(16, 24, 40, 0.1), 0px 1px 2px rgba(16, 24, 40, 0.06)",
                      width: "fit-content",
                    }}
                  >
                    <Radio
                      checked={portMode === "L2"}
                      onChange={() => {
                        setOpenChangeModal(true)
                        setTempPortMode("L2")
                      }}
                      value="L2"
                      name="port-mode-radio"
                      id="port-mode-l2"
                      sx={{
                        p: 0.7,
                        color: "#D0D5DD",
                        "&.Mui-checked": {
                          color: "#1570EF",
                        },
                      }}
                    />
                    <Typography
                      sx={{
                        ml: 0.5,
                        mr: 2.5,
                        fontSize: "14px",
                        color: "#344054",
                      }}
                    >
                      L2
                    </Typography>

                    <Tooltip title={disablePortL3 ? "This Inferface has connected bridge, delete the bridge to change Port Mode" : ""}>
                      <span>
                        <Radio
                          checked={portMode === "L3"}
                          onChange={() => {
                            // if (selectedInterface?.portMode === "L2") {
                            //   setPortMode("L3");
                            // } else {
                            //   setOpenChangeModal(true);
                            //   setTempPortMode("L3");
                            // }
                            setPortMode('L3')
                          }}
                          value="L3"
                          name="port-mode-radio"
                          id="port-mode-l3"
                          sx={{
                            p: 0.7,
                            color: "#D0D5DD",
                            "&.Mui-checked": {
                              color: "#1570EF",
                            },
                          }}
                          disabled={disablePortL3}
                        />
                      </span>
                    </Tooltip>
                    <Typography
                      sx={{ ml: 0.5, fontSize: "14px", color: "#344054" }}
                    >
                      L3
                    </Typography>
                  </Box>
                </Box>

                {/* Row 2: Port Speed */}
                {/* <Box sx={{ mt: 2 }}>
                      <Typography
                        variant="subtitle2"
                        sx={{ mb: 1.5, fontWeight: 500, color: "#344054" }}
                      >
                        Port Speed
                      </Typography>
                      <Box
                        sx={{
                          display: "flex",
                          width: "100%",
                          maxWidth: "360px",
                        }}
                      >
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            height: "44px",
                            borderRadius: "8px",
                            border: "1px solid #D0D5DD",
                            overflow: "hidden",
                            "&:hover": {
                              borderColor: "#98A2B3",
                            },
                            "&:focus-within": {
                              borderColor: "#1570EF",
                            },
                          }}
                        >
                          <OutlinedInput
                            placeholder="0000"
                            value={portSpeed}
                            onChange={(e) => setPortSpeed(e.target.value)}
                            sx={{
                              flex: 1,
                              height: "44px",
                              border: "none",
                              borderRadius: 0,
                              "& .MuiOutlinedInput-input": {
                                pt: 1.3,
                                pb: 1.3,
                                fontSize: "16px",
                              },
                              "& .MuiOutlinedInput-notchedOutline": {
                                border: "none",
                              },
                            }}
                            disabled
                          />
                          <Box
                            sx={{
                              height: "100%",
                              width: "1px",
                              backgroundColor: "#D0D5DD",
                              mx: 0.5,
                            }}
                          />
                          <Select
                            native
                            value={portSpeedType}
                            onChange={(e) => setPortSpeedType(e.target.value)}
                            input={
                              <OutlinedInput
                                sx={{
                                  width: 70,
                                  height: "44px",
                                  borderRadius: 0,
                                  "& .MuiOutlinedInput-input": {
                                    pt: 1.3,
                                    pb: 1.3,
                                    fontSize: "16px",
                                  },
                                  "& .MuiOutlinedInput-notchedOutline": {
                                    border: "none",
                                  },
                                }}
                              />
                            }
                            disabled
                          >
                            <option value="MB">MB</option>
                            <option value="GB">GB</option>
                          </Select>
                        </Box>
                      </Box>
                    </Box> */}

                <Grid container spacing={3} sx={{ mt: 0.5 }}>
                  <Grid item xs={12} md={4}>
                    <Typography
                      variant="subtitle2"
                      sx={{ mb: 1.5, fontWeight: 500, color: "#344054" }}
                    >
                      Enter IPv4 Address
                    </Typography>
                    <OutlinedInput
                      placeholder="0000"
                      fullWidth
                      value={ipv4Address}
                      onChange={(e) => {
                        setIpv4Address(e.target.value);
                        // Validate IPv4 address with CIDR notation
                        const ipv4Regex =
                          /^(([0-9]|[1-9][0-9]|1[0-9]{2}|2[0-4][0-9]|25[0-5])\.){3}([0-9]|[1-9][0-9]|1[0-9]{2}|2[0-4][0-9]|25[0-5])(\/([0-9]|[1-2][0-9]|3[0-2]))?$/;
                        if (
                          e.target.value &&
                          !ipv4Regex.test(e.target.value)
                        ) {
                          setIpv4Error(
                            "Invalid IPv4 address. Format: xxx.xxx.xxx.xxx or xxx.xxx.xxx.xxx/xx (0-32)"
                          );
                        } else {
                          setIpv4Error("");
                        }
                      }}
                      error={!!ipv4Error}
                      sx={{
                        height: "44px",
                        borderRadius: "8px",
                        maxWidth: "360px",
                        "& .MuiOutlinedInput-input": {
                          pt: 1.3,
                          pb: 1.3,
                          fontSize: "16px",
                        },
                        "& .MuiOutlinedInput-notchedOutline": {
                          borderColor: ipv4Error ? "#F04438" : "#D0D5DD",
                        },
                        "&:hover .MuiOutlinedInput-notchedOutline": {
                          borderColor: ipv4Error ? "#F04438" : "#98A2B3",
                        },
                        "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                          borderColor: ipv4Error ? "#F04438" : "#1570EF",
                        },
                      }}
                      disabled={portMode === "none" || portMode === "L2"}
                    />
                    {ipv4Error && (
                      <FormHelperText error>{ipv4Error}</FormHelperText>
                    )}
                  </Grid>

                  <Grid item xs={12} md={8}>
                    <Typography
                      variant="subtitle2"
                      sx={{ mb: 1.5, fontWeight: 500, color: "#344054" }}
                    >
                      Enter IPv6 Address
                    </Typography>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        border: "1px solid #D0D5DD",
                        borderRadius: "8px",
                        maxWidth: "360px",
                        overflow: "hidden",
                        "&:hover": {
                          borderColor: "#98A2B3",
                        },
                        "&:focus-within": {
                          borderColor: "#1570EF",
                        },
                      }}
                    >
                      <OutlinedInput
                        placeholder="0000"
                        fullWidth
                        value={ipv6Address}
                        onChange={(e) => {
                          setIpv6Address(e.target.value);
                          // Simple IPv6 validation with CIDR notation
                          if (e.target.value) {
                            const parts = e.target.value.split("/");
                            const address = parts[0];
                            const prefix = parts[1];

                            // Check if the IPv6 address has valid format
                            const ipv6Valid =
                              /^[0-9a-fA-F:]+$/.test(address) &&
                              address.includes(":");

                            // Check if CIDR prefix is valid (0-128)
                            const prefixValid =
                              !prefix ||
                              (parseInt(prefix, 10) >= 0 &&
                                parseInt(prefix, 10) <= 128);

                            if (!ipv6Valid || !prefixValid) {
                              setIpv6Error(
                                "Invalid IPv6 address. Format should be valid IPv6 with optional /0-128 prefix"
                              );
                            } else {
                              setIpv6Error("");
                            }
                          } else {
                            setIpv6Error("");
                          }
                        }}
                        error={!!ipv6Error}
                        sx={{
                          flex: 1,
                          height: "44px",
                          border: "none",
                          borderRadius: 0,
                          "& .MuiOutlinedInput-input": {

                            fontSize: "16px",
                          },
                          "& .MuiOutlinedInput-notchedOutline": {
                            border: "none",
                          },
                        }}
                        disabled={portMode === "none" || portMode === "L2" || (portMode === "L3" && !ipv6Enable)}
                      />
                      <Box
                        sx={{
                          height: "44px",
                          width: "1px",
                          backgroundColor: "#D0D5DD",
                          mx: 0.5,
                          border: "0.5px solid #D0D5DD"
                        }}
                      />
                      <Box sx={{ display: 'flex', alignItems: 'center', ml: 2.5, mr: 2 }}>

                        <Switch
                          checked={ipv6Enable}
                          onChange={(e) => setIpv6Enable(e.target.checked)}
                          disabled={portMode === "none" || portMode === "L2"}
                          sx={{
                            '& .MuiSwitch-switchBase': {
                              '&.Mui-checked': {
                                color: '#1570EF',
                                '& + .MuiSwitch-track': {
                                  backgroundColor: '#1570EF',
                                },
                              },
                              '&.Mui-disabled': {
                                '& + .MuiSwitch-track': {
                                  opacity: 0.3,
                                },
                              },
                            },
                            '& .MuiSwitch-track': {
                              opacity: 0.5,
                            },
                          }}
                        />
                      </Box>
                    </Box>
                    {ipv6Error && (
                      <FormHelperText error>{ipv6Error}</FormHelperText>
                    )}
                  </Grid>
                </Grid>

                {/* Row 3: MTU and Network Speed */}
                <Grid container spacing={3} sx={{ mt: 0.5 }}>
                  <Grid item xs={12} md={4}>
                    <Typography
                      variant="subtitle2"
                      sx={{ mb: 1.5, fontWeight: 500, color: "#344054" }}
                    >
                      MTU
                    </Typography>
                    <OutlinedInput
                      placeholder="0000"
                      fullWidth
                      defaultValue={mtu}
                      onChange={(e) => setMtu(Number(e.target.value))}
                      sx={{
                        height: "44px",
                        borderRadius: "8px",
                        maxWidth: "360px",
                        border: "1px solid #D0D5DD",
                        "& .MuiOutlinedInput-input": {
                          pt: 1.3,
                          pb: 1.3,
                          fontSize: "16px",
                        },
                        "& .MuiOutlinedInput-notchedOutline": {
                          borderColor: "#D0D5DD",
                        },
                        "&:hover .MuiOutlinedInput-notchedOutline": {
                          borderColor: "#98A2B3",
                        },
                        "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                          borderColor: "#1570EF",
                        },
                      }}
                    />
                  </Grid>

                  <Grid item xs={12} md={8}>
                    <Typography
                      variant="subtitle2"
                      sx={{ mb: 1.5, fontWeight: 500, color: "#344054" }}
                    >
                      Network Speed
                    </Typography>
                    <Box sx={{ display: "flex", width: "100%" }}>
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          height: "44px",
                          borderRadius: "8px",
                          border: "1px solid #D0D5DD",
                          overflow: "hidden",
                          width: "100%",
                          maxWidth: "360px",
                          "&:hover": {
                            borderColor: "#98A2B3",
                          },
                          "&:focus-within": {
                            borderColor: "#1570EF",
                          },
                        }}
                      >
                        <OutlinedInput
                          placeholder="500"
                          value={networkSpeed}
                          onChange={(e) => setNetworkSpeed(Number(e.target.value))}
                          sx={{
                            flex: 1,
                            height: "44px",
                            border: "none",
                            borderRadius: 0,
                            "& .MuiOutlinedInput-input": {
                              pt: 1.3,
                              pb: 1.3,
                              fontSize: "16px",
                            },
                            "& .MuiOutlinedInput-notchedOutline": {
                              border: "none",
                            },
                          }}
                        />
                        <Box
                          sx={{
                            height: "100%",
                            width: "1px",
                            backgroundColor: "#D0D5DD",
                            mx: 0.5,
                          }}
                        />
                        <Select
                          native
                          defaultValue={
                            networkSpeedType
                          }
                          onChange={(e) => setNetworkSpeedType(e.target.value)}
                          input={
                            <OutlinedInput
                              sx={{
                                width: 100,
                                height: "44px",
                                borderRadius: 0,
                                "& .MuiOutlinedInput-input": {
                                  pt: 1.3,
                                  pb: 1.3,
                                  fontSize: "16px",
                                },
                                "& .MuiOutlinedInput-notchedOutline": {
                                  border: "none",
                                },
                              }}
                            />
                          }
                        >
                          <option value="Mbps">Mbps</option>
                          <option value="Gbps">Gbps</option>
                        </Select>
                      </Box>
                    </Box>
                  </Grid>
                </Grid>

                {/* Row 4: IPDR Enable and Datapath Tags */}
                <Grid container spacing={3} sx={{ mt: 0.5 }}>
                  <Grid item xs={12} md={4}>
                    <Typography
                      variant="subtitle2"
                      sx={{ mb: 1.5, fontWeight: 500, color: "#344054" }}
                    >
                      IPDR Enable
                    </Typography>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        p: 1,
                        border: "1px solid #EAECF0",
                        borderRadius: "8px",
                        boxShadow:
                          "0px 1px 3px rgba(16, 24, 40, 0.1), 0px 1px 2px rgba(16, 24, 40, 0.06)",
                        width: "fit-content",
                      }}
                    >
                      <Radio
                        checked={ipdrEnable}
                        onChange={() => setIpdrEnable(true)}
                        value="enabled"
                        name="ipdr-enable-radio"
                        sx={{
                          p: 0.7,
                          color: "#D0D5DD",
                          "&.Mui-checked": {
                            color: "#1570EF",
                          },
                        }}
                      />
                      <Typography
                        sx={{ ml: 0.5, fontSize: "14px", color: "#344054" }}
                      >
                        Enabled
                      </Typography>

                      <Radio
                        checked={!ipdrEnable}
                        onChange={() => setIpdrEnable(false)}
                        value="disabled"
                        name="ipdr-enable-radio"
                        sx={{
                          p: 0.7,
                          color: "#D0D5DD",
                          "&.Mui-checked": {
                            color: "#1570EF",
                          },
                        }}
                      />
                      <Typography
                        sx={{ ml: 0.5, fontSize: "14px", color: "#344054" }}
                      >
                        Disabled
                      </Typography>
                    </Box>
                  </Grid>

                  <Grid item xs={12} md={8}>
                    <Typography
                      variant="subtitle2"
                      sx={{ mb: 1.5, fontWeight: 500, color: "#344054" }}
                    >
                      Datapath Tag
                    </Typography>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        p: 1,
                        border: "1px solid #EAECF0",
                        borderRadius: "8px",
                        boxShadow:
                          "0px 1px 3px rgba(16, 24, 40, 0.1), 0px 1px 2px rgba(16, 24, 40, 0.06)",
                        width: "fit-content",
                      }}
                    >
                      <Radio
                        checked={datapathTag === "inbound"}
                        onChange={() => setDatapathTag("inbound")}
                        value="inbound"
                        name="datapath-tag-radio"
                        sx={{
                          p: 0.7,
                          color: "#D0D5DD",
                          "&.Mui-checked": {
                            color: "#1570EF",
                          },
                        }}
                      />
                      <Typography
                        sx={{ ml: 0.5, fontSize: "14px", color: "#344054" }}
                      >
                        Inbound
                      </Typography>

                      <Radio
                        checked={datapathTag === "outbound"}
                        onChange={() => setDatapathTag("outbound")}
                        value="outbound"
                        name="datapath-tag-radio"
                        sx={{
                          p: 0.7,
                          color: "#D0D5DD",
                          "&.Mui-checked": {
                            color: "#1570EF",
                          },
                        }}
                      />
                      <Typography
                        sx={{ ml: 0.5, fontSize: "14px", color: "#344054" }}
                      >
                        Outbound
                      </Typography>

                      <Radio
                        checked={datapathTag === "none"}
                        onChange={() => setDatapathTag("none")}
                        value="none"
                        name="datapath-tag-radio"
                        sx={{
                          p: 0.7,
                          color: "#D0D5DD",
                          "&.Mui-checked": {
                            color: "#1570EF",
                          },
                        }}
                      />
                      <Typography
                        sx={{ ml: 0.5, fontSize: "14px", color: "#344054" }}
                      >
                        None
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>
              </Box>
            </Box>
          </Box>
        </Box>
        <ConfirmModal
          open={openChangeModal}
          handleModalClose={() => {
            setOpenChangeModal(false)
          }}
          handleOperation={() => {
            handlePortModeChange()
          }}
          btnTitle="Delete"
          btnColor="error"
          color="error"
          outlineColor="divider"
          headerTitle="Delete Notification"
          headerSubText={`Are you sure you want to Delete(Changing the configuration from ${portMode} to ${tempPortMode}) from the system?`}
          btnIcon="delete"
        />
      </Box>
    </>
  );
};

export default EditInterface;
