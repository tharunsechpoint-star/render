import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  Checkbox,
  CircularProgress,
  FormControl,
  FormControlLabel,
  FormHelperText,
  IconButton,
  OutlinedInput,
  Paper,
  Radio,
  Stack,
  Typography,
  useTheme,
} from "@mui/material";
import type { AlertColor } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import SvgComponent from "../../../components/SvgComponent";
import type { Bridge, Interface as BridgeInterface } from "./bridgeInterfaces";
import type {
  Interface,
  InterfaceListResponse,
} from "../physical/interfaceInterfaces";
import { getInterfaces } from "../physical/physicalInterfaceService";
import { createBridge, updateBridge, isBridgeExists } from "./bridgeService";
import { useToast } from "../../../components/snackBar/SnackBarComponent";
import HeaderBtn from "../../../components/header/HeaderBtn";
import SearchInputs from "../../../components/SearchInputs";
import { inputWidth } from "../../../utils/constants";

interface CreateorEditBridgeProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  editBridge?: Bridge | null;
  lastBridgeId: number
}

const CreateorEditBridge: React.FC<CreateorEditBridgeProps> = ({
  isOpen,
  onClose,
  onSuccess,
  editBridge = null,
  lastBridgeId
}) => {
  const theme = useTheme();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const [bridgeId, setBridgeId] = useState<string>((lastBridgeId+1).toString());
  const [bridgeIdError, setBridgeIdError] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedInterfaces, setSelectedInterfaces] = useState<Interface[]>([]);
  const [availableInterfaces, setAvailableInterfaces] = useState<Interface[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isValidatingBridgeId, setIsValidatingBridgeId] = useState(false);

  // Get interfaces
  const { data: interfacesResponse, isLoading } = useQuery<
    InterfaceListResponse,
    Error
  >({
    queryKey: ["interfaces"],
    queryFn: getInterfaces,
    enabled: isOpen,
  });

  // Filter interfaces based on search query
  // In edit mode, we should show both available interfaces and interfaces in current bridge
  useEffect(() => {
    const availInterfaces = interfacesResponse?.data || [];
    
    // Filter interfaces based on search query
    const searchFiltered = availInterfaces.filter((iface) => {
      const matchesSearch = iface.name
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
      return matchesSearch;
    });

    // // Filter based on link speed if any interface is already selected
    // if (selectedInterfaces.length > 0) {
    //   const selectedSpeed = selectedInterfaces[0].linkSpeed;
    //   setAvailableInterfaces(searchFiltered.filter((iface) => {
    //     // Always include currently selected interfaces
    //     const isCurrentlySelected = selectedInterfaces.some(s => s.id === iface.id);
        
    //     // If in edit mode, always include interfaces from the current bridge (even if not currently selected)
    //     const isInCurrentBridge = editBridge && iface.bridge && iface.bridge.id === editBridge.id;
        
    //     // Include interfaces with matching link speed
    //     const hasMatchingSpeed = iface.linkSpeed === selectedSpeed;
        
    //     return isCurrentlySelected || isInCurrentBridge || hasMatchingSpeed;
    //   }));
    // } else {
    //   setAvailableInterfaces(searchFiltered);
    // }
    setAvailableInterfaces(searchFiltered);
  }, [interfacesResponse, selectedInterfaces, searchQuery, editBridge]);



  // Set initial values for edit mode
  useEffect(() => {
    if (editBridge) {
      setBridgeId(editBridge.bridgeId.toString());
      setBridgeIdError(""); // Clear any errors when editing
      // Convert bridge interfaces to physical interface type
      const mappedInterfaces = editBridge.interfaces.map((iface) => {
        const physicalInterface: Interface = {
          id: iface.id,
          displayName: iface.displayName,
          name: iface.name,
          interfaceIndex: iface.interfaceIndex,
          adminState: iface.adminState,
          linkState: iface.linkState,
          mtu: iface.mtu,
          ipv4Address: iface.ipv4Address,
          ipv6Address: iface.ipv6Address,
          linkSpeed: iface.linkSpeed,
          networkSpeed: iface.networkSpeed,
          networkSpeedType: iface.networkSpeedType,
          portMode: iface.portMode,
          ipdrEnable: iface.ipdrEnable,
          ipv6Enable: iface.ipv6Enable,
          datapathTag: iface.datapathTag || undefined,
          ipv4Acl: {
            data: [],
            length: 0,
            keys: [],
            schema: { data: {}, meta: {} },
          },
          staticRoutes: [],
          // Add bridge property to mark these interfaces as part of the current bridge
          bridge: {
            id: editBridge.id,
            name: editBridge.name,
            bridgeId: editBridge.bridgeId
          }
        };
        return physicalInterface;
      });
      setSelectedInterfaces(mappedInterfaces);
    } else {
      // Reset form for create mode
      // setBridgeId("");
      setBridgeIdError("");
      setSelectedInterfaces([]);
    }
  }, [editBridge, isOpen]);

  // Bridge ID validation mutation
  const validateBridgeIdMutation = useMutation({
    mutationFn: isBridgeExists,
    onSuccess: (response) => {
      setIsValidatingBridgeId(false);
      if (response.existsStatus) {
        setBridgeIdError(
          "Bridge ID already exists. Please use a different ID."
        );
      } else {
        setBridgeIdError("");
      }
    },
    onError: (error: Error) => {
      setIsValidatingBridgeId(false);
      showToast(`Failed to validate Bridge ID: ${error.message}`, "error");
    },
  });

  // Handle bridge ID change
  const handleBridgeIdChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setBridgeId(value);
    setBridgeIdError("");

    // Only validate non-empty bridge IDs and when not in edit mode
    if (value && !editBridge) {
      // Validate numeric values only
      if (!/^\d+$/.test(value)) {
        setBridgeIdError("Bridge ID must be a number");
        return;
      }

      // Debounce the validation to avoid too many API calls
      setIsValidatingBridgeId(true);
      const timer = setTimeout(() => {
        validateBridgeIdMutation.mutate(value);
      }, 500);

      return () => clearTimeout(timer);
    }
  };

  // Handle search input change
  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(event.target.value);
  };

  // Handle checkbox selection - toggle selection
  const handleInterfaceSelect = (iface: Interface) => {
    const isAlreadySelected = selectedInterfaces.some(
      (selected) => selected.id === iface.id
    );

    if (isAlreadySelected) {
      // If already selected, remove it
      setSelectedInterfaces(
        selectedInterfaces.filter((selected) => selected.id !== iface.id)
      );
    } else {
      // If not selected, add it
      setSelectedInterfaces([...selectedInterfaces, iface]);
    }
  };

  const handleSelectAll = () => {
    // Filter out grayed-out interfaces (disabled interfaces)
    const enabledInterfaces = availableInterfaces.filter((iface) => {
      const isInOtherBridge = Boolean(iface.bridge?.id) && 
        (!editBridge || (iface.bridge?.id !== editBridge.id));
      const hasSpeedMismatch = selectedInterfaces.length > 0 && 
        iface.linkSpeed !== selectedInterfaces[0].linkSpeed && 
        !selectedInterfaces.some(s => s.id === iface.id);
      const isL3Mode = iface.portMode === "L3";
  
      // Only include interfaces that are NOT grayed out (enabled for selection)
      return !isInOtherBridge && !hasSpeedMismatch && !isL3Mode;
    });
  
    // If all enabled interfaces are already selected, unselect all
    if (selectedInterfaces.length === enabledInterfaces.length) {
      setSelectedInterfaces([]);
    } else {
      // Otherwise, select all enabled interfaces
      setSelectedInterfaces(enabledInterfaces);
    }
  };

  // Handle remove interface
  const handleRemoveInterface = (id: number) => {
    setSelectedInterfaces(
      selectedInterfaces.filter((iface) => iface.id !== id)
    );
  };

  // Create bridge mutation
  const createBridgeMutation = useMutation({
    mutationFn: createBridge,
    onSuccess: () => {
      showToast("Bridge created successfully", "success");
      queryClient.invalidateQueries({ queryKey: ["bridges"] });
      onSuccess();
      onClose();
    },
    onError: (error: Error) => {
      showToast(`Failed to create bridge: ${error.message}`, "error");
      setIsSubmitting(false);
    },
  });

  // Update bridge mutation
  const updateBridgeMutation = useMutation({
    mutationFn: updateBridge,
    onSuccess: () => {
      showToast("Bridge updated successfully", "success");
      queryClient.invalidateQueries({ queryKey: ["bridges"] });
      onSuccess();
      onClose();
    },
    onError: (error: Error) => {
      showToast(`Failed to update bridge: ${error.message}`, "error");
      setIsSubmitting(false);
    },
  });

  // Handle save button click
  const handleSave = () => {
    setIsSubmitting(true);

    // Create payload
    const interfaceIds = selectedInterfaces.map((iface) => iface.interfaceIndex);
    const payload = {
      id: editBridge?.id,
      bridgeId: parseInt(bridgeId),
      name: `Bridge ${bridgeId}`,
      interfaces: interfaceIds,
    };

    // Call the appropriate mutation based on whether we're editing or creating
    if (editBridge) {
      updateBridgeMutation.mutate(payload);
    } else {
      createBridgeMutation.mutate(payload);
    }
  };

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
          title="save"
          icon="save"
          handleOnclick={handleSave}
          disabled={
            !bridgeId ||
            !!bridgeIdError ||
            isValidatingBridgeId ||
            selectedInterfaces.length < 2 ||
            isSubmitting
          }
        //   apiLoading={isPending}
        />
      </Box>

      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          height: "100%",
          padding: "8px",
          backgroundColor: "background.contentBgColor",
          gap: "8px",
          flex: 1,
          border: "10px solid #fff",
          borderRadius: "10px",
        }}
      >
        <Box sx={{ mb: 1 }}>
          <FormControl
            sx={{ width: inputWidth, gap: "6px" }}
            error={!!bridgeIdError}
          >
            <label
              style={{
                width: "fit-content",
                color: theme.palette.text.primary,
                fontSize: "13px",
                fontWeight: "500",
                lineHeight: "20px",
                fontFamily: "Inter",
              }}
            >
              Enter Bridge ID
            </label>
            <OutlinedInput
              fullWidth
              value={bridgeId}
              onChange={handleBridgeIdChange}
              placeholder="BV1"
              size="small"
              disabled={!!editBridge}
              error={!!bridgeIdError}
              sx={{
                width: "100%",
                borderRadius: "8px",
                "& .MuiInputBase-input": {
                  boxShadow: "0px 1px 2px 0px rgba(16, 24, 40, 0.05)",
                  borderRadius: "8px",
                  position: "relative",
                  backgroundColor: theme.palette.background.paper,

                  border: "1px solid",
                  borderColor:
                    theme.palette.mode === "light" ? "#D0D5DD" : "#2D3843",
                  fontSize: "14px",
                  padding: "10px 14px",
                },
              }}
            />
            <FormHelperText id="outlined-name-helper-text">
              {bridgeIdError || (isValidatingBridgeId ? "Validating..." : "")}
            </FormHelperText>
          </FormControl>
        </Box>

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: "4px",
            backgroundColor: "#fff",
            padding: "16px",
            borderTopRightRadius: "10px",
            borderTopLeftRadius: "10px",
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
              Add Bridge Member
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
              Select the available interfaces to make the bridge member.
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: "flex", gap: "14px", flex: 1, overflow: "hidden" }}>
          {isLoading ? (
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                width: "50%",
                height: "50%",
              }}
            >
              <CircularProgress />
            </Box>
          ) : (
            <Box
              sx={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                overflow: "hidden",
              }}
            >
              <Stack
                sx={{
                  height: "52px",
                  backgroundColor: "background.paper",
                  padding: "6px 16px",
                  marginBottom: "4px",
                }}
                direction="row"
                alignItems="center"
              >
                <Box sx={{ flex: 1 }}>
                  <SearchInputs
                    placeholder="Search by subscriber ID, Name, IP Address"
                    value={searchQuery}
                    handleSearch={() => { }}
                  />
                </Box>
                <FormControlLabel
                  control={
                    <Checkbox
                      color="primary"
                      checked={Array.isArray(selectedInterfaces) && availableInterfaces.length > 0 && selectedInterfaces.length === availableInterfaces.length}
                      indeterminate={
                        Array.isArray(selectedInterfaces) && availableInterfaces.length > 0 && (selectedInterfaces.length > 0 && selectedInterfaces.length < availableInterfaces.length)
                      }
                      onChange={handleSelectAll}
                    />
                  }
                  label={
                    <Typography
                      variant="subtitle2"
                      sx={{ color: "primary.main", fontWeight: 500 }}
                    >
                      Select All
                    </Typography>
                  }
                  labelPlacement="start"
                />
              </Stack>
              <Box sx={{ flex: 1, overflowY: "auto" }}>
                {availableInterfaces?.map((item) => {
                  // Determine if this interface is selected
                  const isSelected = selectedInterfaces.some(
                    (selected) => selected.id === item.id
                  );
                  // Check if the interface is already part of another bridge (not the current one being edited)
                  const isInOtherBridge = Boolean(item.bridge?.id) && 
                    // If in edit mode, ensure it's not part of the current bridge
                    (!editBridge || (item.bridge?.id !== editBridge.id));
                  
                  // Check if interface is part of the current bridge being edited
                  const isInCurrentBridge = editBridge && item.bridge && item.bridge.id === editBridge.id;
                    
                  // Check if this interface can be selected based on link speed
                  // Don't apply speed mismatch restriction to interfaces already in the current bridge
                  const hasSpeedMismatch = !isInCurrentBridge && selectedInterfaces.length > 0 && 
                    item.linkSpeed !== selectedInterfaces[0].linkSpeed && 
                    !selectedInterfaces.some(s => s.id === item.id);

                    // Check if the interface is in L3 mode
                  const isL3Mode = item.portMode === "L3";
                  return (
                    <Paper
                      key={item.id}
                      sx={{
                        height: "56px",
                        p: 2,
                        mb: "4px",
                        display: "flex",
                        alignItems: "center",
                        cursor: (isInOtherBridge || hasSpeedMismatch || isL3Mode) ? "default" : "pointer",
                        opacity: (isInOtherBridge || hasSpeedMismatch || isL3Mode) ? 0.6 : 1 as number,
                        backgroundColor: (isInOtherBridge || hasSpeedMismatch || isL3Mode) ? "#ffffffd9" : isSelected ? "#f0f7ff" : undefined,
                        position: "relative",
                      }}
                      onClick={() => !isInOtherBridge && !hasSpeedMismatch && !isL3Mode && handleInterfaceSelect(item)}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          width: "100%",
                          gap: "12px",
                        }}
                      >
                        <Checkbox
                          checked={isSelected}
                          disabled={isInOtherBridge || hasSpeedMismatch || isL3Mode}
                          onChange={() => !isInOtherBridge && !hasSpeedMismatch && !isL3Mode && handleInterfaceSelect(item)}
                        />
                        <Typography variant="body2" sx={{ color: (isInOtherBridge || hasSpeedMismatch || isL3Mode) ? "text.secondary" : "text.primary" }}>
                          {item.name}
                        </Typography>
                        <Typography variant="body2" sx={{ color: (isInOtherBridge || hasSpeedMismatch || isL3Mode) ? "text.disabled" : "text.primary" }}>
                          {item.linkSpeed}
                        </Typography>
                        {(isInOtherBridge || hasSpeedMismatch || isL3Mode) && (
                          <Typography 
                            variant="caption" 
                            sx={{ 
                              ml: "auto", 
                              color: "#000",
                              fontStyle: "italic" 
                            }}
                          >
                            {isInOtherBridge 
                              ? `Used in ${item.bridge?.name || "another bridge"}` 
                              :hasSpeedMismatch
                              ? `Speed mismatch (${item.linkSpeed})`
                              : `L3 mode`}
                          </Typography>
                        )}
                      </Box>
                    </Paper>
                  );
                })}
              </Box>
            </Box>
          )}

          {/* Right column: Selected Application Groups */}
          <Box
            sx={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
              backgroundColor: "background.bgColor",
            }}
          >
            <Paper sx={{ p: 2, mb: "8px", height: "52px" }}>
              <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
              >
                <Typography
                  variant="subtitle1"
                  color="text.secondary"
                  sx={{ fontSize: "15px", fontWeight: "600" }}
                >
                  Selected Interfaces
                </Typography>
                {Array.isArray(selectedInterfaces) &&
                  selectedInterfaces.length > 0 && (
                    <Typography variant="subtitle2" color="primary.main">
                      {selectedInterfaces.length} item(s)
                    </Typography>
                  )}
              </Stack>
            </Paper>
            <Box
              sx={{
                padding: "6px 16px",
                backgroundColor: "background.paper",
                borderRadius: "0px 0px 8px 8px",
              }}
            >
              <SearchInputs
                placeholder="Search Selected Subscribers"
                value={searchQuery}
                handleSearch={() => { }}
              />
              {/* <SearchInputs
            placeholder="Search Selected Application Groups"
            value={searchSelectedSubscribers}
            handleSearch={handleSearchSelectedAppGroup}
          /> */}
            </Box>
            <Box
              sx={{
                flex: 1,
                overflowY: "auto",
                borderRadius: 2,
                p: 1,
                gap: "4px",
              }}
            >
              {selectedInterfaces.map((iface) => (
                <Paper
                  key={iface.id}
                  sx={{
                    p: 2,
                    mb: "4px",
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      width: "100%",
                      gap: "12px",
                    }}
                  >
                    <SvgComponent
                      icon="apps"
                      sx={{ color: "text.secondary" }}
                    />

                    <Typography variant="subtitle1">{iface.name}</Typography>
                    <Typography variant="body2">{iface.linkSpeed}</Typography>
                  </Box>

                  <IconButton
                    size="small"
                    onClick={() => handleRemoveInterface(iface.id)}
                  >
                    <CloseIcon />
                  </IconButton>
                </Paper>
              ))}
            </Box>
          </Box>
        </Box>
      </Box>
    </>
  );
};

export default CreateorEditBridge;
