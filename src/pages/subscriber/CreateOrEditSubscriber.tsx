import {
  Autocomplete,
  Box,
  Chip,
  Divider,
  FormControl,
  FormHelperText,
  FormLabel,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useTheme } from "@mui/material";
import { alpha, styled } from "@mui/material/styles";
import { useCallback, useEffect, useMemo, useState } from "react";
import HeaderBtn from "../../components/header/HeaderBtn";
import { countriesOptions } from "../../utils/countries";
import type { Subscriber } from "./subscriberInterfaces";
import CustomOutlinedInput from "../../components/OutlinedInput";
import { debouncedState } from "../../common/helper/helper";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  checkSubscriberExists,
  createSubscriber,
  getSubscriberDetails,
} from "./subscriberService";
import type { SubscriberCreatePayload } from "./subscriberInterfaces";
import { useToast } from "../../components/snackBar/SnackBarComponent";
import { Pattern } from "../../utils/patternEnum";

type Props = {
  existingSubscriber: Subscriber | null;
  isEditMode?: boolean;
  onSuccess?: () => void;
  handleCloseDrawer?: () => void;
};

// Styled components
const StyledPaper = styled(Box)(({ theme }) => ({
  boxShadow: "none",
  display: "flex",
  flexDirection: "column",
  width: "100%",
  padding: "8px",
}));

const ChipContainer = styled(Box)(({ theme }) => ({
  display: "flex",
  flexWrap: "wrap",
  gap: theme.spacing(1),
  marginTop: theme.spacing(1),
}));

const CreateOrEditSubscriber = ({
  existingSubscriber,
  isEditMode,
  onSuccess,
  handleCloseDrawer,
}: Props) => {
  const theme = useTheme();
  const { showToast } = useToast();
  const [subscriberId, setSubscriberId] = useState("");
  const [ipInput, setIpInput] = useState("");
  const [addIps, setAddIps] = useState<string[]>([]);
  const [originalIps, setOriginalIps] = useState<string[]>([]);
  const [downloadPercentage, setDownloadPercentage] = useState("");
  const [uploadPercentage, setUploadPercentage] = useState("");
  const [country, setCountry] = useState<{
    value: string;
    viewValue: string;
  } | null>(null);
  const [error, setError] = useState("");
  const [debounceId, setDebounceId] = useState<string>("");

  const { data: subscriberDetails } = useQuery({
    queryKey: ["getSubscriberDetails", existingSubscriber?.id],
    queryFn: () => getSubscriberDetails(Number(existingSubscriber?.id)),
    select: (data) => data.data,
    enabled: !!existingSubscriber?.id,
    retry: false,
  });

  useEffect(() => {
    if (subscriberDetails) {
      setSubscriberId(subscriberDetails.subscriberId);
      setAddIps(subscriberDetails.ips);
      setOriginalIps(subscriberDetails.ips);
      setDownloadPercentage(subscriberDetails.downloadPercentage.toString());
      setUploadPercentage(subscriberDetails.uploadPercentage.toString());
      const matchingCountry = countriesOptions.find(
        (option) => option.viewValue === existingSubscriber?.country
      );
      if (matchingCountry) {
        setCountry(matchingCountry);
      }
    }
  }, [subscriberDetails]);

  const handleIdChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;
    setSubscriberId(value);
    debouncedState(value, setDebounceId);
  };
  const { data, isLoading, isError } = useQuery({
    queryKey: ["checkSubscriberExists", debounceId],
    queryFn: () => checkSubscriberExists(debounceId),
    enabled: !!debounceId,
    retry: false,
  });
  const isSubscriberExists = useMemo(
    () => data?.data?.isExists || false,
    [data]
  );

  // Optimized IP validation using regex
  const validateIP = useCallback((ip: string) => {
    const trimmedIP = ip.trim();

    // IPv4 validation
    // const ipv4Regex = new RegExp(Pattern.ipv4WithSubnetRegex);
    const ipv4Regex =
      /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)(?:\/(3[0-2]|[1-2]?[0-9]))?$/;

    // IPv6 validation (simplified but comprehensive)
    const ipv6Regex =
      /^(([0-9a-fA-F]{1,4}:){7}([0-9a-fA-F]{1,4}|:))|(([0-9a-fA-F]{1,4}:){6}(:[0-9a-fA-F]{1,4}|((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3})|:))|(([0-9a-fA-F]{1,4}:){5}(((:[0-9a-fA-F]{1,4}){1,2})|:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3})|:))|(([0-9a-fA-F]{1,4}:){4}(((:[0-9a-fA-F]{1,4}){1,3})|((:[0-9a-fA-F]{1,4})?:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))|(([0-9a-fA-F]{1,4}:){3}(((:[0-9a-fA-F]{1,4}){1,4})|((:[0-9a-fA-F]{1,4}){0,2}:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))|(([0-9a-fA-F]{1,4}:){2}(((:[0-9a-fA-F]{1,4}){1,5})|((:[0-9a-fA-F]{1,4}){0,3}:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))|(([0-9a-fA-F]{1,4}:){1}(((:[0-9a-fA-F]{1,4}){1,6})|((:[0-9a-fA-F]{1,4}){0,4}:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))|(:(((:[0-9a-fA-F]{1,4}){1,7})|((:[0-9a-fA-F]{1,4}){0,5}:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))$|^(([0-9a-fA-F]{1,4}:){7}([0-9a-fA-F]{1,4}|:))|(([0-9a-fA-F]{1,4}:){6}(:[0-9a-fA-F]{1,4}|((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3})|:))|(([0-9a-fA-F]{1,4}:){5}(((:[0-9a-fA-F]{1,4}){1,2})|:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3})|:))|(([0-9a-fA-F]{1,4}:){4}(((:[0-9a-fA-F]{1,4}){1,3})|((:[0-9a-fA-F]{1,4})?:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))|(([0-9a-fA-F]{1,4}:){3}(((:[0-9a-fA-F]{1,4}){1,4})|((:[0-9a-fA-F]{1,4}){0,2}:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))|(([0-9a-fA-F]{1,4}:){2}(((:[0-9a-fA-F]{1,4}){1,5})|((:[0-9a-fA-F]{1,4}){0,3}:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))|(([0-9a-fA-F]{1,4}:){1}(((:[0-9a-fA-F]{1,4}){1,6})|((:[0-9a-fA-F]{1,4}){0,4}:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))|(:(((:[0-9a-fA-F]{1,4}){1,7})|((:[0-9a-fA-F]{1,4}){0,5}:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))\/(1[0-2][0-8]|[0-9][0-9]?|[0-9])$/;

    return ipv4Regex.test(trimmedIP) || ipv6Regex.test(trimmedIP);
  }, []);

  const handleAddIP = useCallback(
    (ipToAdd = ipInput) => {
      const trimmedIP = ipToAdd.trim();

      if (!trimmedIP) {
        setError("Please enter an IP address");
        return false;
      }

      if (!validateIP(trimmedIP)) {
        setError("Please enter a valid IPv4 or IPv6 address");
        return false;
      }

      if (addIps.includes(trimmedIP)) {
        setError("IP address already exists");
        return false;
      }

      setAddIps((prev) => [...prev, trimmedIP]);
      setIpInput("");
      setError("");
      return true;
    },
    [ipInput, addIps, validateIP]
  );

  const handleKeyPress = useCallback(
    (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key === "Enter") {
        event.preventDefault();
        handleAddIP();
      }
    },
    [handleAddIP]
  );

  const handleRemoveIP = useCallback((ipToRemove: string) => {
    setAddIps((prev) => prev.filter((ip) => ip !== ipToRemove));
  }, []);

  const handleInputChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setIpInput(event.target.value);
      if (error) setError(""); // Clear error when user starts typing
    },
    [error]
  );

  const handleChangeCountry = (
    event: React.SyntheticEvent,
    value: {
      value: string;
      viewValue: string;
    } | null
  ) => {
    setCountry(value);
  };

  const { mutate, isPending } = useMutation({
    mutationFn: createSubscriber,
    onSuccess: () => {
      showToast("Subscriber created successfully!", "success", 3000);
      // Call the parent's onSuccess callback and close the drawer
      onSuccess?.();
    },
    onError: (error: any) => {
      console.error("Error creating subscriber:", error);
      // Extract error message from API response
      try {
        const errorResponse = (error as any)?.response?.data;
        if (errorResponse?.message) {
          let errorMessage = errorResponse.message;

          // Check if there is additional data with affected IP addresses
          if (
            Array.isArray(errorResponse.data) &&
            errorResponse.data.length > 0
          ) {
            errorMessage += `: ${errorResponse.data.join(", ")}`;
          }

          showToast(errorMessage, "error", 5000);
        } else {
          showToast("Failed to create subscriber", "error", 3000);
        }
      } catch (e) {
        showToast("Failed to create subscriber", "error", 3000);
      }
    },
  });

  const handleSave = useCallback(() => {
    const formData: SubscriberCreatePayload = {
      subscriberId,
      addIps,
      downloadPercentage: +downloadPercentage,
      uploadPercentage: +uploadPercentage,
      location: country?.viewValue,
    };
    const removedIps = originalIps.filter((ip) => !addIps.includes(ip));
    formData.removeIps = removedIps;
    console.log("Form Data:", formData);
    mutate([formData]);
    // Add your save logic here
  }, [subscriberId, addIps, downloadPercentage, uploadPercentage, country]);

  const handleCancel = useCallback(() => {
    handleCloseDrawer?.();
  }, []);

  return (
    <StyledPaper>
      {/* Subscriber Name Section */}
      <FormControl fullWidth error={isSubscriberExists}>
        <FormLabel
          sx={{
            fontWeight: "normal",
            color: "text.primary",
            mb: 1,
            fontSize: "14px",
          }}
        >
          Subscriber ID
        </FormLabel>
        <CustomOutlinedInput
          value={subscriberId}
          onChange={handleIdChange}
          size="small"
          placeholder="Enter Subscriber ID"
          error={isSubscriberExists}
          sx={{}}
          autoFocus={true}
          disabled={!!existingSubscriber}
        />
        <FormHelperText sx={{ color: "error.main" }} error={isSubscriberExists}>
          {isSubscriberExists ? "Subscriber ID already exists" : ""}
        </FormHelperText>
      </FormControl>

      <Divider sx={{ my: 2 }} />

      {/* IPs Section */}

      <FormControl fullWidth>
        <FormLabel
          sx={{
            fontWeight: "normal",
            color: "text.primary",
            mb: 1,
            fontSize: "14px",
          }}
        >
          IPs
        </FormLabel>

        <TextField
          value={ipInput}
          onChange={handleInputChange}
          onKeyUp={handleKeyPress}
          placeholder="Enter IPs"
          variant="outlined"
          size="small"
          error={!!error}
          helperText={error || "Press Enter to add IP address"}
          sx={{
            "& .MuiInputBase-root": {
              borderRadius: "8px",
            },
          }}
        />

        {/* IP Chips Container */}
        <ChipContainer>
          {addIps.length > 0 &&
            addIps.map((ip, index) => (
              <Chip
                key={`${ip}-${index}`}
                label={ip}
                onDelete={() => handleRemoveIP(ip)}
                color="primary"
                variant="outlined"
                size="small"
                sx={{
                  borderRadius: "4px",
                  backgroundColor: alpha(theme.palette.success.light, 0.16),
                }}
              />
            ))}
        </ChipContainer>
      </FormControl>

      <Divider sx={{ my: 2 }} />

      <FormControl fullWidth>
        <FormLabel
          sx={{
            fontWeight: "normal",
            color: "text.primary",
            mb: 1,
            fontSize: "14px",
          }}
        >
          Bandwidth
        </FormLabel>

        <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
          <TextField
            value={downloadPercentage}
            onChange={(e) => {
              const value = +e.target.value;
              if (value >= 0 && value <= 100) {
                setDownloadPercentage(e.target.value);
              }
            }}
            placeholder="Download %"
            variant="outlined"
            size="small"
            type="number"
            sx={{
              flex: 1,
              "& .MuiInputBase-root": {
                borderRadius: "8px",
              },
            }}
            inputProps={{ min: 0, max: 100 }}
          />
          <TextField
            value={uploadPercentage}
            onChange={(e) => {
              const value = +e.target.value;
              if (value >= 0 && value <= 100) {
                setUploadPercentage(e.target.value);
              }
            }}
            placeholder="Upload %"
            variant="outlined"
            size="small"
            type="number"
            sx={{
              flex: 1,
              "& .MuiInputBase-root": {
                borderRadius: "8px",
              },
            }}
          />
        </Box>
      </FormControl>

      <Divider sx={{ my: 2 }} />

      {/* Location Section */}
      <FormControl fullWidth>
        <FormLabel
          sx={{
            fontWeight: "normal",
            color: "text.primary",
            mb: 1,
            fontSize: "14px",
          }}
        >
          Location (optional)
        </FormLabel>
        <Autocomplete
          sx={{
            flex: 1,
            width: "100%",
            "& .MuiOutlinedInput-root": {
              borderRadius: "8px",
              height: "40px",
              "& fieldset": {
                borderColor: "#E0E0E0",
                borderRadius: "8px",
              },
              "&:hover fieldset": {
                borderColor: "#BDBDBD",
              },
              "&.Mui-focused fieldset": {
                borderColor: "#2e7d32",
              },
              boxShadow: "0px 2px 4px rgba(0, 0, 0, 0.1)",
              "& .MuiAutocomplete-input": {
                padding: "8px 12px",
                fontSize: "16px",
              },
            },
          }}
          options={countriesOptions}
          getOptionLabel={(option) => option.viewValue}
          disabled={isEditMode}
          renderOption={(props, option) => (
            <li
              {...props}
              key={option.viewValue}
              style={{
                display: "flex",
                alignItems: "center",
              }}
            >
              <img
                src={option.value}
                alt={option.toString()}
                style={{
                  width: 20,
                  height: 20,
                  marginRight: 10,
                }}
              />
              {option.viewValue}
            </li>
          )}
          renderInput={(params) => (
            <TextField
              {...params}
              placeholder="Select Country"
              // label="Select Country"
              variant="outlined"
            />
          )}
          value={country}
          onChange={handleChangeCountry}
        />
      </FormControl>

      <Divider sx={{ my: 2 }} />

      {/* Action Buttons */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "flex-end",
          gap: 2,
        }}
      >
        <HeaderBtn
          buttonProps={{ variant: "outlined" }}
          title="Cancel"
          handleOnclick={handleCancel}
          icon="close"
          sx={{ borderColor: "#D0D5DD", color: "text.secondary" }}
          bgcolor={"#FFF"}
        />
        <HeaderBtn
          title="Save"
          btnType="submit"
          handleOnclick={handleSave}
          icon="save"
          apiLoading={isPending}
          color="success"
          disabled={
            !subscriberId ||
            isSubscriberExists ||
            (!existingSubscriber && addIps.length === 0) ||
            !downloadPercentage ||
            !uploadPercentage
          }
        />
      </Box>
    </StyledPaper>
  );
};

export default CreateOrEditSubscriber;
