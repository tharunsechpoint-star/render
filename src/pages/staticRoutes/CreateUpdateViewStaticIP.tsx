import {
  Box,
  Button,
  FormControl,
  InputLabel,
  Select,
  Typography,
  useTheme,
  MenuItem,
  Tooltip,
  FormHelperText,
} from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";
import { headerBoxStyle } from "../../utils/commonStyle";
import SvgComponent from "../../components/SvgComponent";
import InputComponent from "./commonComponents/InputComponent";
import { useEffect, useState } from "react";
import SectionHeader from "./commonComponents/SectionHeader";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useToast } from "../../components/snackBar/SnackBarComponent";
import { createStaticRoutes, deleteStaticRoutes, isStaticRouteExists } from "./staticRoutesServices";
import type { StaticRouteItem, StaticRouteReq } from "./staticRoutesInterface";
import { getInterfaces } from "../interfaces/physical/physicalInterfaceService";
import type { InterfaceListResponse } from "../interfaces/physical/interfaceInterfaces";
import ConfirmModal from "../../components/ConfirmModal";
import type { AxiosError } from "axios";

const CreateUpdateViewStaticIP = ({ ipVersion }: { ipVersion: string }) => {
  const theme = useTheme();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const location = useLocation();
  const {
    row: staticRouteEditData,
    view = false,
  }: { row: StaticRouteItem; view: boolean } = location.state || {};

  // States related to creating the static routes.
  const [destAddressValue, setDestAddressValue] = useState(ipVersion === "IPv4" ? "0.0.0.0/0" : "::/0");
  const [metricValue, setMetricValue] = useState("1");
  const [nextHopIPValue, setNextHopIPValue] = useState("");
  const [interfaceValue, setInterfaceValue] = useState({
    label: "",
    value: 0,
  });
  const [destErrMsg, setDestErrMsg] = useState("");
  const [staticExistErr, setStaticExistErrMsg] = useState("");
  const [nextHopErrMsg, setNextHopErrMsg] = useState("");
  const [metricErrMsg, setMetricErrMsg] = useState("");
  const [disableSave, setDisableSave] = useState(true);
  const [interfaceSelectErr, setInterfaceSelectErr] = useState("");
  const [interfaceSelectTouched, setInterfaceSelectTouched] = useState(false);
  const isEdit =
    staticRouteEditData && Object.keys(staticRouteEditData).length > 0;
  const mode = view ? "View" : isEdit ? "Update" : "Create";

  // Get Interfaces.
  const { data: interfacesResponse } = useQuery<InterfaceListResponse, Error>({
    queryKey: ["interfaces"],
    queryFn: getInterfaces,
  });

  // useEffect(() => {
  //   if (interfacesResponse?.data[0]) {
  //     setInterfaceValue({
  //       label: interfacesResponse?.data[0].displayName,
  //       value: interfacesResponse?.data[0].interfaceIndex,
  //     });
  //   }
  // }, [interfacesResponse]);

  // Populating data for editing.
  useEffect(() => {
    if (staticRouteEditData && Object.keys(staticRouteEditData).length > 0) {
      setDestAddressValue(staticRouteEditData.destination);
      setMetricValue(staticRouteEditData.metric.toString());
      setNextHopIPValue(staticRouteEditData.nextHop);
      setInterfaceValue({
        label: staticRouteEditData.interfaceLink.displayName,
        value: staticRouteEditData.interfaceLink.interfaceIndex,
      });
    }
  }, [staticRouteEditData]);

  const isFormChanged = () => {
    if (!staticRouteEditData) return false;

    return (
      destAddressValue !== staticRouteEditData.destination ||
      metricValue !== staticRouteEditData.metric.toString() ||
      nextHopIPValue !== staticRouteEditData.nextHop ||
      interfaceValue.label !== staticRouteEditData.interfaceLink.displayName
    );
  };

  useEffect(() => {
    if (isEdit) {
      // If editing, check if the form has changed.
      setDisableSave(!isFormChanged());
    } else {
      // If creating a new route, enable the button only if all fields are valid.
      const isFormValid =
        destAddressValue &&
        nextHopIPValue &&
        metricValue &&
        !destErrMsg &&
        !nextHopErrMsg &&
        !metricErrMsg &&
        !staticExistErr && !interfaceSelectErr

      setDisableSave(!isFormValid);
    }
  }, [
    destAddressValue,
    metricValue,
    nextHopIPValue,
    interfaceValue,
    isEdit,
    destErrMsg,
    nextHopErrMsg,
    metricErrMsg,
    staticRouteEditData,
    staticExistErr,
    interfaceSelectErr,
  ]);


  // Validation for the Dest Address.
  useEffect(() => {
    if (!destAddressValue) {
      setDestErrMsg("Destination Address is required.");
      return;
    }

    const ipv4WithCidrRegex =
      /^(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])(\/(3[0-2]|[12]?[0-9]))?$/;

    const ipv6WithCidrRegex =
      /^(([0-9a-fA-F]{1,4}:){7,7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:)|fe80:(:[0-9a-fA-F]{0,4}){0,4}%[0-9a-zA-Z]{1,}|::(ffff(:0{1,4}){0,1}:){0,1}((25[0-5]|(2[0-4]|1{0,1}[0-9])?[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9])?[0-9])|([0-9a-fA-F]{1,4}:){1,4}:((25[0-5]|(2[0-4]|1{0,1}[0-9])?[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9])?[0-9]))(\/(12[0-8]|1[01][0-9]|[1-9]?[0-9]))?$/;

    const matchRegex = ipVersion === "IPv4" ? ipv4WithCidrRegex : ipv6WithCidrRegex;

    // Check if IP format is valid
    const hasValidFormat = matchRegex.test(destAddressValue);

    // Check if CIDR is present
    const hasCidr = destAddressValue.includes("/");

    if (!hasValidFormat) {
      setDestErrMsg(hasCidr ? "Invalid IP address." : "Invalid Destination Address.");
    } else if (!hasCidr) {
      setDestErrMsg("Subnet mask is missing.");
    } else {
      setDestErrMsg(""); // No error
    }
  }, [destAddressValue, ipVersion]);


  // Next Hop IP validation.
  useEffect(() => {
    if (nextHopIPValue) {
      const ipv4Regex =
        /^(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])$/;

      const ipv6Regex =
        /^(([0-9a-fA-F]{1,4}:){7,7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:)|fe80:(:[0-9a-fA-F]{0,4}){0,4}%[0-9a-zA-Z]{1,}|::(ffff(:0{1,4}){0,1}:){0,1}((25[0-5]|(2[0-4]|1{0,1}[0-9])?[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9])?[0-9])|([0-9a-fA-F]{1,4}:){1,4}:((25[0-5]|(2[0-4]|1{0,1}[0-9])?[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9])?[0-9]))$/;

      const matchRegex = ipVersion === "IPv4" ? ipv4Regex : ipv6Regex;

      setNextHopErrMsg(
        !matchRegex.test(nextHopIPValue) ? "Invalid Next Hop IP Address." : ""
      );
    } else {
      setNextHopErrMsg("Next Hop IP Address Required.");
    }
  }, [nextHopIPValue]);

  // Metric validation.
  useEffect(() => {
    if (metricValue) {
      const matchRegex =
        /^(?:[1-9]|[1-9][0-9]|1[0-9][0-9]|2[0-4][0-9]|25[0-4])$/;

      setMetricErrMsg(
        !matchRegex.test(metricValue)
          ? "Metric should be a number between 1 and 254."
          : ""
      );
    } else {
      setMetricErrMsg("Metric is Required.");
    }
  }, [metricValue]);

  // Interface validation.
  useEffect(() => {
    if (!interfaceValue.label || !interfaceValue.value) {
      setInterfaceSelectErr("Interface is Required.");
    } else {
      setInterfaceSelectErr("");
    }
  }, [interfaceValue]);



  useEffect(() => {
    const checkExistingRoute = async () => {
      if (!isEdit && destAddressValue && metricValue && !destErrMsg && !metricErrMsg) {
        const { existsStatus } = await checkStaticRouteMutation.mutateAsync({
          destination: destAddressValue,
          metric: parseInt(metricValue),
        });

        if (existsStatus) {
          setStaticExistErrMsg("Static route already exists.");
        } else {
          setStaticExistErrMsg("");
        }
      }
    }
    checkExistingRoute();

  }, [destAddressValue, metricValue, destErrMsg, metricErrMsg]);


  // Mutation API call for creating the static route.
  const createStaticRouteMutation = useMutation({
    mutationFn: createStaticRoutes,
    onSuccess: () => {
      showToast(
        `Static route ${mode === "Create" ? "created" : "updated"
        } successfully`,
        "success"
      );
      queryClient.invalidateQueries({ queryKey: ["staticRoutes"] });
    },
    onError: (error: AxiosError) => {
      const errorMessage = (error.response?.data as any)?.data || 'Failed to create static route';
      showToast(errorMessage, "error");
    },
  });

  // Mutation API call for deleting the static route.
  const deleteStaticRouteMutation = useMutation({
    mutationFn: deleteStaticRoutes,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["staticRoutes"] });
    },
    onError: (error: Error) => { },
  });

  // Mutation API call for existing static route.
  const checkStaticRouteMutation = useMutation({
    mutationFn: isStaticRouteExists,
  })

  // Handle save static route.
  const handleSave = async () => {
    const payload: StaticRouteReq = {
      destination: destAddressValue,
      interfaceIndex: interfaceValue.value,
      metric: parseInt(metricValue),
      nextHop: nextHopIPValue,
      ipType: ipVersion === "IPv4" ? "ipv4" : "ipv6",
    };
    if (isEdit) {
      await deleteStaticRouteMutation.mutateAsync({
        destination: staticRouteEditData.destination,
        nextHop: staticRouteEditData.nextHop,
        metric: staticRouteEditData.metric,
        interfaceIndex: staticRouteEditData.interfaceLink.interfaceIndex,
        ipType: staticRouteEditData.ip_type,
      });
    }
    await createStaticRouteMutation.mutateAsync(payload);

    navigate(-1);
  };

  return (
    <Box>
      {/* Top Bar */}
      <Box sx={headerBoxStyle(theme)}>
        <Box sx={{ display: "flex", alignItems: "center" }}>
          <Box onClick={() => navigate(`/static-routes/${ipVersion === "IPv4" ? "ipv4" : "ipv6"}`)}>
            <SvgComponent
              icon="close"
              style={{ fill: "currentcolor", cursor: "pointer" }}
              onMouseLeave={(e) =>
                (e.currentTarget.style.fill = "currentcolor")
              }
            />
          </Box>
          <Box>
            <Typography
              sx={{
                fontSize: "20px",
                fontWeight: 600,
                fontFamily: "Montserrat",
                lineHeight: "30px",
                letterSpacing: "0.1%",
                marginLeft: "16px",
                color: "#344054",
                padding: "10px",
                backgroundColor: "#F8F8F8",
                borderTopLeftRadius: "12px",
                borderTopRightRadius: "12px",
              }}
            >
              {mode} Static Route - {ipVersion}
            </Typography>
          </Box>
        </Box>
        {!view && (
          <Tooltip
            title={
              disableSave
                ? isEdit
                  ? "Update any of the fields to enable the Update button"
                  : "Please fill all the required fields"
                : ""
            }
            placement="top"
          >
            <Box sx={{ display: "flex", alignItems: "center" }}>
              <Button
                variant="contained"
                startIcon={
                  <SvgComponent icon="save" style={{ fill: "currentcolor" }} />
                }
                sx={{
                  marginRight: "16px",
                  fontWeight: "600",
                  letterSpacing: "0.4px",
                }}
                color="primary"
                disabled={disableSave}
                onClick={() => {
                  handleSave();
                }}
              >
                {isEdit ? "Update" : "Save"}
              </Button>
            </Box>
          </Tooltip>
        )}
      </Box>

      <Box
        sx={{
          padding: "10px",
          paddingBottom: 0,
        }}
      >
        <SectionHeader
          title="Static Route Details"
          subtitle="Select the available interfaces to make bridge"
        />
      </Box>

      <Box sx={{ padding: "10px", paddingBottom: 0 }}>
        <Box
          sx={{
            backgroundColor: "#fff",
            padding: "10px",
            paddingTop: 0,
            borderTopLeftRadius: "10px",
            borderTopRightRadius: "10px",
          }}
        >
          <Box
            sx={{
              display: "flex",
              gap: "10px",
              width: "70%",
            }}
          >
            <Box sx={{ width: "100%" }}>
              <InputComponent
                headerLabel="Enter Destination Address"
                labelColor="#344054"
                placeHolderLabler={
                  ipVersion === "IPv4"
                    ? "0.0.0.0/0"
                    : "0000:0000:0000:0000:0000:0000:0000:0000/0"
                }
                value={destAddressValue}
                updateValue={setDestAddressValue}
                errMsg={destErrMsg || staticExistErr}
                disable={view}
              />
            </Box>
            <Box sx={{ width: "100%" }}>
              <InputComponent
                headerLabel="Metric"
                labelColor="#344054"
                placeHolderLabler="1"
                value={metricValue}
                updateValue={setMetricValue}
                errMsg={metricErrMsg}
                disable={view}
              />
            </Box>
          </Box>
        </Box>
      </Box>

      <Box
        sx={{
          padding: "10px",
          paddingBottom: 0,
        }}
      >
        <SectionHeader
          title="Address"
          subtitle="Select the available interfaces to make bridge"
        />
      </Box>

      <Box sx={{ padding: "10px", paddingBottom: 0 }}>
        <Box
          sx={{
            backgroundColor: "#fff",
            padding: "10px",
            paddingTop: 0,
            borderTopLeftRadius: "10px",
            borderTopRightRadius: "10px",
          }}
        >
          <Box
            sx={{
              display: "flex",
              gap: "10px",
              width: "70%",
            }}
          >
            <Box sx={{ width: "100%" }}>
              <InputComponent
                headerLabel="Next Hop IP"
                labelColor="#344054"
                placeHolderLabler={
                  ipVersion === "IPv4"
                    ? "192.168.6.0"
                    : "2001:0db8:85a3:0000:8a2e:0370:7334"
                }
                value={nextHopIPValue}
                updateValue={setNextHopIPValue}
                errMsg={nextHopErrMsg}
                disable={view}
              />
            </Box>
            <Box sx={{ width: "100%", paddingTop: "15px" }}>
              <InputLabel
                sx={{ color: "#344054", paddingBottom: "4px", fontWeight: 500 }}
              >
                Interface
              </InputLabel>
              <FormControl fullWidth>
                <Select
                  displayEmpty
                  value={interfaceValue.label}
                  inputProps={{ "aria-label": "Without label" }}
                  sx={{ color: "#757575", borderRadius: "10px" }}
                  onChange={(e) => {
                    const selectedInteface = interfacesResponse?.data.find(
                      (iface) => iface.displayName === e.target.value
                    );

                    if (selectedInteface) {
                      setInterfaceValue({
                        label: selectedInteface.displayName,
                        value: selectedInteface.interfaceIndex,
                      });
                    }
                  }}
                  disabled={view}
                  onFocus={() => setInterfaceSelectTouched(true)}
                >
                  <MenuItem value="" disabled>
                    Select an Interface
                  </MenuItem>
                  {interfacesResponse?.data
                    ?.filter((iface: any) =>
                      ipVersion === 'IPv4' ? iface.ipv4Address : iface.ipv6Address
                    ).map((iface) => (
                      <MenuItem value={iface.displayName} key={iface.id}>
                        {iface.displayName}
                      </MenuItem>
                    ))}
                </Select>
                {interfaceSelectErr && interfaceSelectTouched && (
                  <FormHelperText sx={{ paddingLeft: "5px" }} error={true}>
                    {interfaceSelectErr}
                  </FormHelperText>
                )}
              </FormControl>
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default CreateUpdateViewStaticIP;