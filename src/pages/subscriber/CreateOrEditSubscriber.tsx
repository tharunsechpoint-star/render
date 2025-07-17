import {
  Autocomplete,
  Box,
  Button,
  Drawer,
  IconButton,
  Modal,
  TextField,
  Tooltip,
  Typography,
  useTheme,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import CloseIcon from "@mui/icons-material/Close";
import { useState, useEffect } from "react";
import { useToast } from "../../components/snackBar/SnackBarComponent";
import SvgComponent from "../../components/SvgComponent";
import ConfirmModal from "../../components/ConfirmModal";
import {
  createSubscriber,
  updateSubscriber,
  checkSubscriberExists,
} from "./subscriberService";
import type {
  SubscriberCreatePayload,
  SubscriberUpdatePayload,
} from "./subscriberInterfaces";
import { countriesOptions } from "../../utils/countries";
import { useMutation } from "@tanstack/react-query";
import HeaderBtn from "../../components/header/HeaderBtn";

interface SubscriberData {
  name: string;
  country: string;
  subscriberId: string;
  subscriberIps: { ipaddress: string[]; ipType: "ipv4" | "ipv6" }[];
  tempIpValue?: { ipv4: string; ipv6: string };
}
interface CreateOrEditSubscriberProps {
  isDrawerOpen: boolean;
  drawerTitle: string;
  changeDrawerStatus: (status: boolean) => void;
  existingSubscriber?: SubscriberData | null;
  isEditMode?: boolean;
  onSuccess?: () => void;
}

// Initial empty form state
const initialFormData: SubscriberData = {
  name: "",
  country: "",
  subscriberId: "",
  subscriberIps: [
    { ipaddress: [], ipType: "ipv4" },
    { ipaddress: [], ipType: "ipv6" },
  ],
  tempIpValue: { ipv4: "", ipv6: "" },
};
const CreateOrEditSubscriber = ({
  isDrawerOpen,
  drawerTitle,
  changeDrawerStatus,
  existingSubscriber,
  isEditMode,
  onSuccess,
}: CreateOrEditSubscriberProps) => {
  const theme = useTheme();
  const { showToast } = useToast();

  const [formData, setFormData] = useState<SubscriberData>(initialFormData);
  // Track if IP addresses have been manually edited by the user
  const [ipsEdited, setIpsEdited] = useState<boolean>(false);
  const [country, setCountry] = useState<{
    value: string;
    viewValue: string;
  } | null>(null);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [confirmModalMessage, setConfirmModalMessage] = useState("");

  // Subscriber ID validation state
  const [subscriberIdExists, setSubscriberIdExists] = useState(false);
  const [isCheckingSubscriberId, setIsCheckingSubscriberId] = useState(false);
  const [checkSubscriberTimeout, setCheckSubscriberTimeout] = useState<
    number | null
  >(null);

  const handleConfirmModalClose = () => {
    setIsConfirmModalOpen(false);
  };

  // Effect to reset form when drawer opens/closes
  useEffect(() => {
    if (!isDrawerOpen) {
      // Reset form when drawer closes
      setFormData({
        name: "",
        country: "",
        subscriberId: "",
        subscriberIps: [
          { ipaddress: [], ipType: "ipv4" },
          { ipaddress: [], ipType: "ipv6" },
        ],
        tempIpValue: { ipv4: "", ipv6: "" },
      });
      setCountry(null);
      setIpsEdited(false);
    }
  }, [isDrawerOpen]);

  useEffect(() => {
    // Reset the IP edited flag when loading an existing subscriber
    setIpsEdited(false);

    if (existingSubscriber) {
      // Find the country object that matches the existingSubscriber.country string
      const matchingCountry = countriesOptions.find(
        (option) => option.viewValue === existingSubscriber.country
      );

      if (matchingCountry) {
        setCountry(matchingCountry);
      }

      // Extract IP addresses by type
      const ipv4Addresses = existingSubscriber.subscriberIps
        .filter((ip) => ip.ipType === "ipv4")
        .flatMap((ip) => ip.ipaddress);

      const ipv6Addresses = existingSubscriber.subscriberIps
        .filter((ip) => ip.ipType === "ipv6")
        .flatMap((ip) => ip.ipaddress);

      // Populate form when editing
      setFormData({
        name: existingSubscriber.name,
        country: existingSubscriber.country,
        subscriberId: existingSubscriber.subscriberId,
        subscriberIps: [
          { ipaddress: ipv4Addresses, ipType: "ipv4" },
          { ipaddress: ipv6Addresses, ipType: "ipv6" },
        ],
        tempIpValue: { ipv4: "", ipv6: "" },
      });
    }
  }, [existingSubscriber]);

  const createMutation = useMutation({
    mutationFn: createSubscriber,
    onSuccess: () => {
      showToast("Subscriber created successfully!", "success", 3000);
      // Create a fresh copy of the initial form data to ensure complete reset
      setFormData({
        name: "",
        country: "",
        subscriberId: "",
        subscriberIps: [
          { ipaddress: [], ipType: "ipv4" },
          { ipaddress: [], ipType: "ipv6" },
        ],
        tempIpValue: { ipv4: "", ipv6: "" },
      });
      // Call the parent's onSuccess callback and close the drawer
      onSuccess?.();
      handleClose();
    },
    onError: (error) => {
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

  const updateMutation = useMutation({
    mutationFn: updateSubscriber,
    onSuccess: () => {
      showToast("Subscriber updated successfully!", "success", 3000);
      // Call the parent's onSuccess callback and close the drawer
      onSuccess?.();
      handleClose();
    },
    onError: (error) => {
      console.error("Error updating subscriber:", error);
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
          showToast("Failed to update subscriber", "error", 3000);
        }
      } catch (e) {
        showToast("Failed to update subscriber", "error", 3000);
      }
    },
  });

  // Handle form field changes
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });

    // If subscriber ID changed, check if it already exists
    if (name === "subscriberId" && value.trim() !== "") {
      // Clear any existing timeout
      if (checkSubscriberTimeout) {
        clearTimeout(checkSubscriberTimeout);
      }

      // Set a new timeout for debouncing
      setIsCheckingSubscriberId(true);
      const timeout = setTimeout(async () => {
        try {
          const response = await checkSubscriberExists(value.trim());
          setSubscriberIdExists(response.data?.isExists || false);
        } catch (error) {
          console.error("Error checking subscriber ID:", error);
          setSubscriberIdExists(false);
        } finally {
          setIsCheckingSubscriberId(false);
        }
      }, 500);

      setCheckSubscriberTimeout(timeout);
    }
  };

  // Validate IP address format, including subnet notation (CIDR)
  const isValidIPv4 = (ip: string): boolean => {
    if (ip.trim() === "") return true; // Allow empty string

    // Split to check if it has CIDR notation
    const parts = ip.trim().split("/");

    // Regular IP address without subnet
    if (parts.length === 1) {
      const ipv4Regex = /^(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
      return ipv4Regex.test(parts[0]);
    }

    // IP with CIDR notation (e.g., 192.168.1.0/24)
    if (parts.length === 2) {
      const ipv4Regex = /^(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
      const subnet = parseInt(parts[1], 10);

      // Valid subnet mask is between 0 and 32 for IPv4
      return (
        ipv4Regex.test(parts[0]) &&
        !isNaN(subnet) &&
        subnet >= 0 &&
        subnet <= 32
      );
    }

    return false; // More than one slash is invalid
  };

  const isValidIPv6 = (ip: string): boolean => {
    if (ip.trim() === "") return true; // Allow empty string

    // Split to check if it has CIDR notation
    const parts = ip.trim().split("/");

    // More permissive IPv6 regex to handle abbreviated forms
    const ipv6Regex = /^(([0-9a-fA-F]{1,4}:){7}([0-9a-fA-F]{1,4}|:))|(([0-9a-fA-F]{1,4}:){6}(:[0-9a-fA-F]{1,4}|((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3})|:))|(([0-9a-fA-F]{1,4}:){5}(((:[0-9a-fA-F]{1,4}){1,2})|:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3})|:))|(([0-9a-fA-F]{1,4}:){4}(((:[0-9a-fA-F]{1,4}){1,3})|((:[0-9a-fA-F]{1,4})?:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))|(([0-9a-fA-F]{1,4}:){3}(((:[0-9a-fA-F]{1,4}){1,4})|((:[0-9a-fA-F]{1,4}){0,2}:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))|(([0-9a-fA-F]{1,4}:){2}(((:[0-9a-fA-F]{1,4}){1,5})|((:[0-9a-fA-F]{1,4}){0,3}:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))|(([0-9a-fA-F]{1,4}:){1}(((:[0-9a-fA-F]{1,4}){1,6})|((:[0-9a-fA-F]{1,4}){0,4}:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))|(:(((:[0-9a-fA-F]{1,4}){1,7})|((:[0-9a-fA-F]{1,4}){0,5}:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))$/;

    // Regular IPv6 address without subnet
    if (parts.length === 1) {
      return ipv6Regex.test(parts[0]);
    }

    // IPv6 with CIDR notation (e.g., 2001:db8::/32)
    if (parts.length === 2) {
      const subnet = parseInt(parts[1], 10);

      // Valid subnet mask is between 0 and 128 for IPv6
      return (
        ipv6Regex.test(parts[0]) &&
        !isNaN(subnet) &&
        subnet >= 0 &&
        subnet <= 128
      );
    }

    return false; // More than one slash is invalid
  };

  // Function to validate all IPs in a comma-separated string
  const validateAllIPs = (ips: string[], type: "ipv4" | "ipv6"): boolean => {
    if (ips.length === 1 && ips[0] === "") return true; // Allow empty field
    return ips.every((ip) =>
      type === "ipv4" ? isValidIPv4(ip) : isValidIPv6(ip)
    );
  };

  // Function to validate IP input that may have a trailing comma
  const validateIPInput = (input: string, type: "ipv4" | "ipv6"): boolean => {
    if (!input || input.trim() === "") return true; // Allow empty input

    // Handle input with trailing comma
    const hasTrailingComma = input.trim().endsWith(",");
    const inputWithoutTrailingComma = hasTrailingComma
      ? input.trim().slice(0, -1)
      : input;

    // If there's only a comma or empty, it's valid
    if (inputWithoutTrailingComma.trim() === "") return true;

    // Split by comma and check each part
    const parts = inputWithoutTrailingComma
      .split(",")
      .map((part) => part.trim())
      .filter((part) => part !== "");

    // All parts must be valid
    return parts.every((part) =>
      type === "ipv4" ? isValidIPv4(part) : isValidIPv6(part)
    );
  };

  const isValidIP = (ip: string, type: "ipv4" | "ipv6"): boolean => {
    return type === "ipv4" ? isValidIPv4(ip) : isValidIPv6(ip);
  };

  // Handle IP input change
  const handleIpInputChange = (type: "ipv4" | "ipv6", value: string) => {
    setFormData((prev) => ({
      ...prev,
      tempIpValue: {
        ...prev.tempIpValue!,
        [type]: value,
      },
    }));
  };

  // Add IP address to the list
  const handleAddIp = (
    type: "ipv4" | "ipv6",
    event: React.KeyboardEvent<HTMLDivElement | HTMLInputElement>
  ) => {
    if (event.key === "Enter") {
      event.preventDefault();
      const value = formData.tempIpValue![type].trim();

      if (!value) return;

      // Validate IP format
      const isValid = type === "ipv4" ? isValidIPv4(value) : isValidIPv6(value);

      if (isValid) {
        // Mark that IPs have been edited by the user
        setIpsEdited(true);

        // Add the IP to the appropriate list
        setFormData((prev) => {
          const index = type === "ipv4" ? 0 : 1;
          const updatedIps = [...prev.subscriberIps];
          // Add the new IP to the array
          updatedIps[index].ipaddress = [...updatedIps[index].ipaddress, value];

          return {
            ...prev,
            subscriberIps: updatedIps,
            tempIpValue: {
              ...prev.tempIpValue!,
              [type]: "",
            },
          };
        });
      }
    }
  };

  // Remove IP address from the list
  const handleRemoveIp = (type: "ipv4" | "ipv6", ipToRemove: string) => {
    setIpsEdited(true);
    setFormData((prev) => {
      const index = type === "ipv4" ? 0 : 1;
      const updatedIps = [...prev.subscriberIps];
      updatedIps[index].ipaddress = updatedIps[index].ipaddress.filter(
        (ip) => ip !== ipToRemove
      );
      return { ...prev, subscriberIps: updatedIps };
    });
  };

  // Process any valid IPs in the input fields that haven't been added to the list yet
  const processIpAddresses = () => {
    let ipv4Added = false;
    let ipv6Added = false;

    // Check if there's any value in the temp inputs and add them if valid
    if (formData.tempIpValue?.ipv4) {
      const value = formData.tempIpValue.ipv4.trim();
      if (value && isValidIPv4(value)) {
        setFormData((prev) => {
          const updatedIps = [...prev.subscriberIps];
          updatedIps[0].ipaddress = [...updatedIps[0].ipaddress, value];
          return {
            ...prev,
            subscriberIps: updatedIps,
            tempIpValue: { ...prev.tempIpValue!, ipv4: "" },
          };
        });
        ipv4Added = true;
      }
    }

    if (formData.tempIpValue?.ipv6) {
      const value = formData.tempIpValue.ipv6.trim();
      if (value && isValidIPv6(value)) {
        setFormData((prev) => {
          const updatedIps = [...prev.subscriberIps];
          updatedIps[1].ipaddress = [...updatedIps[1].ipaddress, value];
          return {
            ...prev,
            subscriberIps: updatedIps,
            tempIpValue: { ...prev.tempIpValue!, ipv6: "" },
          };
        });
        ipv6Added = true;
      }
    }

    // If any valid IPs were added, mark that IPs have been edited
    if (ipv4Added || ipv6Added) {
      setIpsEdited(true);
    }

    return { ipv4Added, ipv6Added };
  };

  // IP address field initialization is now handled in initialFormData and useEffect
  // We won't need dynamic add/remove of IP fields

  // Validate and transform form data
  const transformDataForApi = ():
    | SubscriberUpdatePayload
    | SubscriberCreatePayload
    | null => {
    // Basic validation
    if (!formData.name || !formData.subscriberId) {
      setConfirmModalMessage("Name and Subscriber ID are required!");
      setIsConfirmModalOpen(true);
      return null;
    }

    // Check if subscriber ID already exists (for new subscribers)
    if (!isEditMode && subscriberIdExists) {
      setConfirmModalMessage("A subscriber with this ID already exists!");
      setIsConfirmModalOpen(true);
      return null;
    }

    // IP address validation
    const hasInvalidIPv4 = !validateAllIPs(
      formData.subscriberIps[0].ipaddress,
      "ipv4"
    );
    const hasInvalidIPv6 = !validateAllIPs(
      formData.subscriberIps[1].ipaddress,
      "ipv6"
    );

    if (hasInvalidIPv4) {
      setConfirmModalMessage(
        "One or more IPv4 addresses are invalid. Please check and try again."
      );
      setIsConfirmModalOpen(true);
      return null;
    }

    if (hasInvalidIPv6) {
      setConfirmModalMessage(
        "One or more IPv6 addresses are invalid. Please check and try again."
      );
      setIsConfirmModalOpen(true);
      return null;
    }

    // Check if at least one valid IP is provided
    const hasAnyIP = formData.subscriberIps.some((ipGroup) =>
      ipGroup.ipaddress.some((ip) => ip.trim() !== "")
    );

    if (!hasAnyIP) {
      setConfirmModalMessage("At least one IP (IPv4 or IPv6) is required!");
      setIsConfirmModalOpen(true);
      return null;
    }

    if (!country) {
      setConfirmModalMessage("Country is required!");
      setIsConfirmModalOpen(true);
      return null;
    }

    // Process the IP addresses to group them by type
    const ipv4Addresses = formData.subscriberIps[0].ipaddress
      .filter((ip) => ip.trim() !== "")
      .map((ip) => ip.trim());

    const ipv6Addresses = formData.subscriberIps[1].ipaddress
      .filter((ip) => ip.trim() !== "")
      .map((ip) => ip.trim());

    // Build subscriber IPs array with one entry per IP type
    const subscriberIps: {
      ipaddress: string[];
      ipType: "ipv4" | "ipv6";
    }[] = [];

    if (ipv4Addresses.length > 0) {
      subscriberIps.push({
        ipaddress: ipv4Addresses, // Array of strings
        ipType: "ipv4" as const,
      });
    }

    if (ipv6Addresses.length > 0) {
      subscriberIps.push({
        ipaddress: ipv6Addresses, // Array of strings
        ipType: "ipv6" as const,
      });
    }

    if (isEditMode && existingSubscriber) {
      // For update, only include modified fields
      // We need to include subscriberId for the API to know which record to update
      const modifiedPayload: Partial<SubscriberUpdatePayload> & {
        subscriberId: string;
      } = {
        subscriberId: formData.subscriberId,
      };

      // Check if name has been modified
      if (formData.name !== existingSubscriber.name) {
        modifiedPayload.name = formData.name;
      }

      // Check if country has been modified
      if (country.viewValue !== existingSubscriber.country) {
        modifiedPayload.country = country.viewValue;
      }

      // Always include current IPs in edit mode, regardless of whether ipsEdited flag is set
      // This ensures that any valid IPs in the input fields are included
      const addedIps: { ipaddress: string[]; ipType: "ipv4" | "ipv6" }[] = [];
      const removedIps: { ipaddress: string[]; ipType: "ipv4" | "ipv6" }[] = [];

      if (existingSubscriber) {
        // Compare current and existing IPv4 addresses
        const currentIPv4 = new Set(ipv4Addresses);
        console.log("existing", existingSubscriber.subscriberIps);
        const existingIPv4 = new Set(
          existingSubscriber.subscriberIps
            .filter((ip) => ip.ipType === "ipv4")
            .flatMap((ip) => ip.ipaddress)
        );

        ipv4Addresses.forEach((ip) => {
          if (!existingIPv4.has(ip)) {
            addedIps.push({ ipaddress: [ip], ipType: "ipv4" });
          }
        });
        console.log("chec", currentIPv4, existingIPv4);
        existingIPv4.forEach((ip) => {
          if (!currentIPv4.has(ip)) {
            removedIps.push({ ipaddress: [ip], ipType: "ipv4" });
          }
        });
        console.log("ipv4", addedIps, removedIps);

        // Compare current and existing IPv6 addresses
        const currentIPv6 = new Set(ipv6Addresses);
        const existingIPv6 = new Set(
          existingSubscriber.subscriberIps
            .filter((ip) => ip.ipType === "ipv6")
            .flatMap((ip) => ip.ipaddress)
        );

        ipv6Addresses.forEach((ip) => {
          if (!existingIPv6.has(ip)) {
            addedIps.push({ ipaddress: [ip], ipType: "ipv6" });
          }
        });

        existingIPv6.forEach((ip) => {
          if (!currentIPv6.has(ip)) {
            removedIps.push({ ipaddress: [ip], ipType: "ipv6" });
          }
        });
      }

      // Include added and removed IPs in the payload
      if (addedIps.length > 0) {
        modifiedPayload.addSubscriberIps = addedIps;
      }

      if (removedIps.length > 0) {
        modifiedPayload.removeSubscriberIps = removedIps;
      }

      console.log("check", modifiedPayload);
      return modifiedPayload as SubscriberUpdatePayload;
    } else {
      // For create, include all fields
      const createPayload: SubscriberCreatePayload = {
        name: formData.name,
        country: country.viewValue,
        subscriberId: formData.subscriberId,
        subscriberIps: subscriberIps,
      };

      return createPayload;
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { ipv4Added, ipv6Added } = processIpAddresses();

      if (isEditMode && (ipv4Added || ipv6Added)) {
        setIpsEdited(true);
      }

      setTimeout(() => {
        const requestData = transformDataForApi();
        if (!requestData) return;

        if (existingSubscriber) {
          updateMutation.mutate(requestData as SubscriberUpdatePayload);
        } else {
          createMutation.mutate(requestData as SubscriberCreatePayload);
        }
      }, 0);
    } catch (error) {
      console.error("Error submitting form:", error);
      showToast(
        `Failed to ${isEditMode ? "update" : "create"} subscriber`,
        "error",
        3000
      );
    }
  };

  const handleChangeCountry = (
    event: React.SyntheticEvent,
    value: {
      value: string;
      viewValue: string;
    } | null
  ) => {
    setCountry(value);
    if (value) {
      setFormData((prev) => ({
        ...prev,
        country: value.viewValue,
      }));
    }
  };

  // BLOCKED**************************************************

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleClose = () => {
    // Create a fresh copy of the initial form data to ensure complete reset
    setFormData({
      name: "",
      country: "",
      subscriberId: "",
      subscriberIps: [
        { ipaddress: [], ipType: "ipv4" },
        { ipaddress: [], ipType: "ipv6" },
      ],
      tempIpValue: { ipv4: "", ipv6: "" },
    });
    setCountry(null);
    setIpsEdited(false);
    changeDrawerStatus(false);
  };

  return (
    <Box>
      <ConfirmModal
        open={isConfirmModalOpen}
        handleModalClose={handleConfirmModalClose}
        handleOperation={handleConfirmModalClose}
        btnTitle="OK"
        btnColor="error"
        color="red"
        outlineColor="red"
        headerTitle="Error"
        headerSubText={confirmModalMessage}
      />
      <Drawer
        open={isDrawerOpen}
        anchor="right"
        onClose={handleClose}
        sx={{
          "& .MuiDrawer-paper": {
            borderRadius: 0,
            backgroundColor: "#FFFFFF",
            boxShadow: "0px 4px 12px rgba(0, 0, 0, 0.1)",
            borderTopLeftRadius: "16px",
          },
        }}
      >
        <Box
          sx={{
            width: "400px",
            overflow: "hidden",
            padding: "16px 0px 24px 0px",
            display: "flex",
            flexDirection: "column",
            backgroundColor: "#FFFFFF",
          }}
        >
          <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
            <Tooltip title="close">
              <IconButton
                sx={{
                  color: "#000000",
                }}
                onClick={handleClose}
              >
                <CloseIcon />
              </IconButton>
            </Tooltip>
            <Typography
              sx={{
                fontFamily: "Roboto, sans-serif",
                fontWeight: "600",
                fontSize: "20px",
                color: "#000000",
              }}
            >
              {drawerTitle}
            </Typography>
          </Box>
          <Box
            component="div"
            sx={{
              borderBottom: "1px solid #BDBDBD",
              width: "100%",
              mb: 2,
              pt: 1,
              boxShadow: "0 2px 4px -2px rgba(0,0,0,0.2)",
            }}
          />

          <Box
            sx={{
              padding: "0px 16px 16px 16px",
            }}
          >
            {/* SubscriberId */}

            <Box>
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "8px",
                  padding: 0,
                  mb: 2,
                }}
              >
                {/* netflow id */}
                <Typography
                  sx={{
                    fontSize: "16px",
                    fontWeight: 500,
                    fontFamily: "Roboto, sans-serif",
                    color: "#333333",
                    mb: 0.5,
                  }}
                >
                  Subscriber ID
                </Typography>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    width: "100%",
                  }}
                >
                  <TextField
                    sx={{
                      width: "100%",
                      "& input::placeholder": {
                        fontWeight: 400,
                        fontSize: "16px",
                        color: "#757575",
                      },
                      "& .MuiOutlinedInput-root": {
                        height: "40px",
                        "& fieldset": {
                          borderColor: "#E0E0E0",
                          borderRadius: "4px",
                        },
                        "&:hover fieldset": {
                          borderColor: "#BDBDBD",
                        },
                        "&.Mui-focused fieldset": {
                          borderColor: "#2e7d32",
                        },
                        boxShadow: "0px 2px 4px rgba(0, 0, 0, 0.1)",
                      },
                      "& .MuiInputBase-input": {
                        backgroundColor: "#FFFFFF",
                        padding: "8px 12px",
                      },
                    }}
                    hiddenLabel={true}
                    size="small"
                    variant="outlined"
                    autoComplete="off"
                    placeholder="Enter subscriber ID"
                    name="subscriberId"
                    onChange={handleChange}
                    value={formData.subscriberId}
                    disabled={isEditMode}
                    required
                    error={!isEditMode && subscriberIdExists}
                    helperText={
                      !isEditMode && subscriberIdExists
                        ? "This subscriber ID already exists"
                        : ""
                    }
                  />
                </Box>
              </Box>
            </Box>

            {/* subscriber name */}
            <Box>
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "8px",
                  padding: 0,
                  mb: 2,
                }}
              >
                {/* netflow id */}
                <Typography
                  sx={{
                    fontSize: "16px",
                    fontWeight: 500,
                    fontFamily: "Roboto, sans-serif",
                    color: "#333333",
                    mb: 0.5,
                  }}
                >
                  Subscriber Name
                </Typography>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    width: "100%",
                  }}
                >
                  <TextField
                    sx={{
                      width: "100%",
                      "& input::placeholder": {
                        fontWeight: 400,
                        fontSize: "16px",
                        color: "#757575",
                      },
                      "& .MuiOutlinedInput-root": {
                        height: "40px",
                        "& fieldset": {
                          borderColor: "#E0E0E0",
                          borderRadius: "4px",
                        },
                        "&:hover fieldset": {
                          borderColor: "#BDBDBD",
                        },
                        "&.Mui-focused fieldset": {
                          borderColor: "#2e7d32",
                        },
                        boxShadow: "0px 2px 4px rgba(0, 0, 0, 0.1)",
                      },
                      "& .MuiInputBase-input": {
                        backgroundColor: "#FFFFFF",
                        padding: "8px 12px",
                      },
                    }}
                    hiddenLabel={true}
                    size="small"
                    variant="outlined"
                    autoComplete="off"
                    placeholder="Enter subscriber name"
                    name="name"
                    onChange={handleChange}
                    value={formData.name}
                    required
                    error={false}
                    helperText={""}
                    disabled={isEditMode}
                  />
                </Box>
              </Box>
            </Box>

            {/* IPv4 Address */}
            <Box>
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "8px",
                  padding: 0,
                  mb: 2,
                }}
              >
                <Typography
                  sx={{
                    fontSize: "16px",
                    fontWeight: 500,
                    fontFamily: "Roboto, sans-serif",
                    color: "#333333",
                    mb: 0.5,
                  }}
                >
                  IPv4 Address
                </Typography>
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    width: "100%",
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      width: "100%",
                    }}
                  >
                    <TextField
                      sx={{
                        width: "100%",
                        "& input::placeholder": {
                          fontWeight: 400,
                          fontSize: "16px",
                          color: "#757575",
                        },
                        "& .MuiOutlinedInput-root": {
                          height: "40px",
                          "& fieldset": {
                            borderColor: "#E0E0E0",
                            borderRadius: "4px",
                          },
                          "&:hover fieldset": {
                            borderColor: "#BDBDBD",
                          },
                          "&.Mui-focused fieldset": {
                            borderColor: "#2e7d32",
                          },
                          boxShadow: "0px 2px 4px rgba(0, 0, 0, 0.1)",
                        },
                        "& .MuiInputBase-input": {
                          backgroundColor: "#FFFFFF",
                          padding: "8px 12px",
                        },
                      }}
                      hiddenLabel={true}
                      size="small"
                      variant="outlined"
                      autoComplete="off"
                      placeholder="e.g., 192.168.1.1/24"
                      value={formData.tempIpValue?.ipv4 || ""}
                      onChange={(e) =>
                        handleIpInputChange("ipv4", e.target.value)
                      }
                      onKeyDown={(e) => handleAddIp("ipv4", e)}
                      error={
                        Boolean(formData.tempIpValue?.ipv4) &&
                        !isValidIPv4(formData.tempIpValue?.ipv4 || "")
                      }
                      helperText={
                        Boolean(formData.tempIpValue?.ipv4) &&
                        !isValidIPv4(formData.tempIpValue?.ipv4 || "")
                          ? "Invalid IPv4 address format"
                          : ""
                      }
                    />
                  </Box>

                  {/* Display IPv4 address tags */}
                  <Box
                    sx={{ display: "flex", flexWrap: "wrap", gap: 1, mt: 1 }}
                  >
                    {formData.subscriberIps[0].ipaddress.map((ip, idx) => (
                      <Box
                        key={`ipv4-${idx}`}
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          backgroundColor: "#e8f5e9", // Light green color
                          borderRadius: "4px",
                          padding: "4px 8px",
                          border: "1px solid #c8e6c9",
                          gap: 1,
                        }}
                      >
                        <Typography
                          variant="body2"
                          sx={{ color: "#2e7d32", fontSize: "14px" }}
                        >
                          {ip}
                        </Typography>
                        <IconButton
                          size="small"
                          onClick={() => handleRemoveIp("ipv4", ip)}
                          sx={{ padding: 0, color: "#2e7d32" }}
                        >
                          <CloseIcon sx={{ fontSize: 16 }} />
                        </IconButton>
                      </Box>
                    ))}
                  </Box>
                </Box>
              </Box>
            </Box>

            {/* IPv6 Address */}

            <Box>
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "8px",
                  padding: 0,
                  mb: 2,
                }}
              >
                <Typography
                  sx={{
                    fontSize: "16px",
                    fontWeight: 500,
                    fontFamily: "Roboto, sans-serif",
                    color: "#333333",
                    mb: 0.5,
                  }}
                >
                  IPv6 Address
                </Typography>
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    width: "100%",
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      width: "100%",
                    }}
                  >
                    <TextField
                      sx={{
                        width: "100%",
                        "& input::placeholder": {
                          fontWeight: 400,
                          fontSize: "16px",
                          color: "#757575",
                        },
                        "& .MuiOutlinedInput-root": {
                          height: "40px",
                          "& fieldset": {
                            borderColor: "#E0E0E0",
                            borderRadius: "4px",
                          },
                          "&:hover fieldset": {
                            borderColor: "#BDBDBD",
                          },
                          "&.Mui-focused fieldset": {
                            borderColor: "#2e7d32",
                          },
                          boxShadow: "0px 2px 4px rgba(0, 0, 0, 0.1)",
                        },
                        "& .MuiInputBase-input": {
                          backgroundColor: "#FFFFFF",
                          padding: "8px 12px",
                        },
                      }}
                      hiddenLabel={true}
                      size="small"
                      variant="outlined"
                      autoComplete="off"
                      placeholder="e.g., 2001:db8::/32"
                      value={formData.tempIpValue?.ipv6 || ""}
                      onChange={(e) =>
                        handleIpInputChange("ipv6", e.target.value)
                      }
                      onKeyDown={(e) => handleAddIp("ipv6", e)}
                      error={
                        Boolean(formData.tempIpValue?.ipv6) &&
                        !isValidIPv6(formData.tempIpValue?.ipv6 || "")
                      }
                      helperText={
                        Boolean(formData.tempIpValue?.ipv6) &&
                        !isValidIPv6(formData.tempIpValue?.ipv6 || "")
                          ? "Invalid IPv6 address format"
                          : ""
                      }
                    />
                  </Box>

                  {/* Display IPv6 address tags */}
                  <Box
                    sx={{ display: "flex", flexWrap: "wrap", gap: 1, mt: 1 }}
                  >
                    {formData.subscriberIps[1].ipaddress.map((ip, idx) => (
                      <Box
                        key={`ipv6-${idx}`}
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          backgroundColor: "#e8f5e9", // Light green color
                          borderRadius: "4px",
                          padding: "4px 8px",
                          border: "1px solid #c8e6c9",
                          gap: 1,
                        }}
                      >
                        <Typography
                          variant="body2"
                          sx={{ color: "#2e7d32", fontSize: "14px" }}
                        >
                          {ip}
                        </Typography>
                        <IconButton
                          size="small"
                          onClick={() => handleRemoveIp("ipv6", ip)}
                          sx={{ padding: 0, color: "#2e7d32" }}
                        >
                          <CloseIcon sx={{ fontSize: 16 }} />
                        </IconButton>
                      </Box>
                    ))}
                  </Box>
                </Box>
              </Box>
            </Box>

            {/* Country */}

            <Box>
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "8px",
                  padding: 0,
                  mb: 2,
                }}
              >
                <Typography
                  sx={{
                    fontSize: "16px",
                    fontWeight: 500,
                    fontFamily: "Roboto, sans-serif",
                    color: "#333333",
                    mb: 0.5,
                  }}
                >
                  Country
                </Typography>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    width: "100%",
                  }}
                >
                  <Autocomplete
                    sx={{
                      flex: 1,
                      width: "100%",
                      backgroundColor: "#FFFFFF",
                      "& .MuiOutlinedInput-root": {
                        height: "40px",
                        "& fieldset": {
                          borderColor: "#E0E0E0",
                          borderRadius: "4px",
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
                </Box>
              </Box>
            </Box>
          </Box>

          {/* Submit Button */}
          <Box
            sx={{
              padding: "24px 12px",
              display: "flex",
              justifyContent: "flex-end",
              gap: 2,
            }}
          >
            <Button variant="outlined" onClick={handleClose}>
              Cancel
            </Button>
            <HeaderBtn
              handleOnclick={handleSubmit}
              disabled={
                !formData.subscriberId ||
                !formData.name ||
                !country ||
                // Disable button if there are invalid IPs in the input fields
                (Boolean(formData.tempIpValue?.ipv4) &&
                  !isValidIPv4(formData.tempIpValue?.ipv4 || "")) ||
                (Boolean(formData.tempIpValue?.ipv6) &&
                  !isValidIPv6(formData.tempIpValue?.ipv6 || "")) ||
                updateMutation.isPending ||
                createMutation.isPending
              }
              apiLoading={updateMutation.isPending || createMutation.isPending}
              title={isEditMode ? "Update" : "Create"}
            />
          </Box>
        </Box>
      </Drawer>
    </Box>
  );
};

export default CreateOrEditSubscriber;
