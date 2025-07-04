import React, { useEffect, useState, useRef } from "react";
import {
  Box,
  Paper,
  Typography,
  TextField,
  Checkbox,
  IconButton,
  CircularProgress,
  Grid,
  Divider,
  styled,
  Stack,
  FormControlLabel,
  Radio,
  useTheme,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import ClearIcon from "@mui/icons-material/Clear";
import CheckBoxOutlineBlankIcon from "@mui/icons-material/CheckBoxOutlineBlank";
import CheckBoxIcon from "@mui/icons-material/CheckBox";
import type {
  DpiPolicy,
  DpiPolicySubscriber,
  DpiPolicySubscribersResponse,
} from "../dpiPolicyInterfaces";
import { getSubscribers } from "../dpiPolicyService";
import SearchInputs from "../../../components/SearchInputs";
import SvgComponent from "../../../components/SvgComponent";
import CloseIcon from "@mui/icons-material/Close";
import { useToast } from "../../../components/snackBar/SnackBarComponent";

interface SubscriberListProps {
  onSubscribersSelected: (selectedSubscribers: DpiPolicySubscriber[]) => void;
  isEditMode?: boolean;
  selectedDpiPolicy?: DpiPolicy | null;
  isSubscribersTabOpened: boolean;
  subscribersData?: {
    all: DpiPolicySubscriber[];
    selected: DpiPolicySubscriber[];
  };
  isLoading?: boolean;
  error?: Error | null;
  fetchNextPage?: () => void;
  hasNextPage?: boolean;
  isFetchingNextPage?: boolean;
  subscriberSearchQuery?: string;
  setSubscriberSearchQuery?: (query: string) => void;
}

const SubscriberList: React.FC<SubscriberListProps> = ({
  onSubscribersSelected,
  isEditMode = false,
  selectedDpiPolicy,
  isSubscribersTabOpened,
  subscribersData = { all: [], selected: [] },
  isLoading = false,
  error = null,
  fetchNextPage,
  hasNextPage = false,
  isFetchingNextPage = false,
  subscriberSearchQuery = "",
  setSubscriberSearchQuery,
}) => {
  const theme = useTheme();
  const { showToast } = useToast();
  // We only use the parent search query for backend search
  const searchQuery = subscriberSearchQuery || "";
  const [isSearching, setIsSearching] = useState<boolean>(false);
  // Single state to track if we've loaded from localStorage for this tab session
  const [hasTabInitialized, setHasTabInitialized] = useState(false);

  // Initialize subscriber state - always check localStorage first, then fallback to props
  const [selectedSubscribers, setSelectedSubscribers] = useState<DpiPolicySubscriber[]>(() => {
    // Try loading from localStorage first
    const storedSubscribers = localStorage.getItem("selectedSubscribers");
    
    if (storedSubscribers && storedSubscribers !== "null") {
      try {
        const parsed = JSON.parse(storedSubscribers);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      } catch (error) {
        console.error("Error parsing subscribers from localStorage:", error);
      }
    }
    
    // Fall back to the API data from props if available
    if (isEditMode && selectedDpiPolicy?.subscribers && Array.isArray(selectedDpiPolicy.subscribers)) {
      return selectedDpiPolicy.subscribers;
    }
    
    // Otherwise start with empty array
    return [];
  });

  // When selectedSubscribers changes, always update localStorage and parent component
  useEffect(() => {
    // Save to localStorage
    localStorage.setItem(
      "selectedSubscribers",
      JSON.stringify(selectedSubscribers)
    );
    
    // Notify parent component
    onSubscribersSelected(selectedSubscribers);
  }, [selectedSubscribers, onSubscribersSelected]);

  // Access subscribers data from props
  const subscribers = subscribersData?.all || [];
  const apiSelectedSubscribers = subscribersData?.selected || [];
  const isError = !!error;

  // Helper function to update subscribers
  const updateSubscribers = (updatedSubscribers: DpiPolicySubscriber[]) => {
    // Simply update the state - the useEffect will handle localStorage and parent notification
    setSelectedSubscribers(updatedSubscribers);
  };

  // Handle tab opening and closing - when tab is opened, load from localStorage
  useEffect(() => {
    if (isSubscribersTabOpened && !hasTabInitialized) {
      // Load from localStorage when tab opens
      const storedSubscribers = localStorage.getItem("selectedSubscribers");
      
      if (storedSubscribers && storedSubscribers !== "null") {
        try {
          const parsed = JSON.parse(storedSubscribers);
          if (Array.isArray(parsed)) {
            setSelectedSubscribers(parsed);
          }
        } catch (error) {
          console.error("Error parsing subscribers from localStorage:", error);
        }
      }
      
      // Mark as initialized to prevent redundant loading
      setHasTabInitialized(true);
    } else if (!isSubscribersTabOpened) {
      // Reset initialization flag when tab is closed
      setHasTabInitialized(false);
    }
  }, [isSubscribersTabOpened]);

  // Handle API error
  useEffect(() => {
    if (error) {
      console.error("Error fetching subscribers:", error);
      showToast(error?.message || "Failed to fetch subscribers", "error");
    }
  }, [error, showToast]);

  // All search is now handled by the backend API
  const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newQuery = event.target.value;
    // Send search query to parent component which handles API calls
    if (setSubscriberSearchQuery) {
      setIsSearching(true);
      setSubscriberSearchQuery(newQuery);
      // Set searching false after a short delay to show loading indicator
      setTimeout(() => setIsSearching(false), 300);
    }
  };

  const handleClearSearch = () => {
    // Clear search via parent component
    if (setSubscriberSearchQuery) {
      setSubscriberSearchQuery("");
    }
  };

  const handleSubscriberSelect = (subscriber: DpiPolicySubscriber) => {
    // Ensure we have a clean object with consistent IDs
    const normalizedSubscriber = {
      ...subscriber,
      id: subscriber.subscriberId,
      subscriberId: subscriber.subscriberId, // Ensure this field exists
    };

    // Check if already selected by ID
    const isAlreadySelected = selectedSubscribers.some(
      (s) => String(s.subscriberId) === String(normalizedSubscriber.subscriberId)
    );

    let newSelectedSubscribers: DpiPolicySubscriber[];

    if (isAlreadySelected) {
      // Deselect
      newSelectedSubscribers = selectedSubscribers.filter(
        (s) => String(s.subscriberId) !== String(normalizedSubscriber.subscriberId)
      );
    } else {
      // Select
      newSelectedSubscribers = [...selectedSubscribers, normalizedSubscriber];
    }

    // Update subscribers
    updateSubscribers(newSelectedSubscribers);
  };

  const isSubscriberSelected = (subscriberId: string) => {
    return (
      Array.isArray(selectedSubscribers) &&
      selectedSubscribers.some(
        (s) => String(s.subscriberId) === String(subscriberId)
      )
    );
  };

  const handleRemoveSelected = (subscriber: DpiPolicySubscriber) => {
    const newSelectedSubscribers = selectedSubscribers.filter(
      (s) => s.subscriberId !== subscriber.subscriberId
    );

    // Update subscribers
    updateSubscribers(newSelectedSubscribers);
  };

  const handleSelectAll = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      // Select all subscribers in the list
      const allSubscribers = [...subscribers];
      updateSubscribers(allSubscribers);
    } else {
      // Deselect all subscribers
      updateSubscribers([]);
    }
  };

  // No frontend filtering - use backend filtered results directly
  // All filtering is handled by the backend API calls
  const subscribersToDisplay = Array.isArray(subscribers) ? subscribers : [];
  const selectedSubscribersToDisplay = Array.isArray(selectedSubscribers) ? selectedSubscribers : [];

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        padding: "8px",
        backgroundColor: "background.contentBgColor",
        gap: "4px",
      }}
    >
      {/* Error messages are now shown in snackbar instead of inline */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: "4px",
          backgroundColor: "#fff",
          padding: "16px",
          borderTopLeftRadius: "12px",
          borderTopRightRadius: "12px",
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
            Select Subscriber List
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
            Choose subscribers from the list to apply the DPI policy.
          </Typography>
        </Box>
      </Box>

      <Box sx={{ display: "flex", gap: "8px", flex: 1, overflow: "hidden", maxHeight: "calc(100vh - 320px)" }}>
        {/* Left column: Application Groups */}
        <Box
          sx={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
          }}
        >
          {/* Search bar - always visible and constant */}
          <Stack
            sx={{
              height: "52px",
              backgroundColor: "background.bgColor",
              padding: "6px 16px",
              marginBottom: "4px",
              borderRadius: "8px 8px 0 0",
            }}
            direction="row"
            alignItems="center"
          >
            <Box sx={{ flex: 1 }}>
              <SearchInputs
                placeholder="Search by subscriber ID, Name, IP Address"
                value={searchQuery}
                handleSearch={handleSearch}
                onClear={() => {
                  if (setSubscriberSearchQuery) {
                    setIsSearching(true);
                    setSubscriberSearchQuery("");
                  }
                }}
              />
            </Box>
            <FormControlLabel
              control={
                <Checkbox
                  color="primary"
                  checked={
                    Array.isArray(selectedSubscribers) &&
                    selectedSubscribers.length === subscribers.length
                  }
                  indeterminate={
                    Array.isArray(selectedSubscribers) &&
                    selectedSubscribers.length > 0 &&
                    selectedSubscribers.length < subscribers.length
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
          
          {/* Content area with loading state */}
          <Box
            sx={{
              flex: 1,
              position: "relative",
              backgroundColor: "background.bgColor",
              borderRadius: "0 0 8px 8px",
              overflow: "hidden",
            }}
          >
            {/* Loading overlay */}
            {(isLoading || isSearching) && (
              <Box
                sx={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  backgroundColor: "rgba(245, 247, 250, 0.7)",
                  zIndex: 1,
                }}
              >
                <CircularProgress />
              </Box>
            )}
            
            {/* Subscriber list */}
            <Box 
              ref={(el) => {
                // Add scroll event listener when the component mounts
                if (el && !(el as HTMLDivElement).onscroll) {
                  (el as HTMLDivElement).onscroll = (e) => {
                    // Detect when user has scrolled near the bottom
                    const target = e.target as HTMLDivElement;
                    const scrollBottom = target.scrollHeight - target.scrollTop - target.clientHeight;
                    console.log('Scroll detected:', { 
                      scrollTop: target.scrollTop,
                      clientHeight: target.clientHeight,
                      scrollHeight: target.scrollHeight,
                      scrollBottom,
                      hasNextPage,
                      isFetchingNextPage
                    });
                    
                    // Always print detailed info about what's preventing pagination (if anything)
                    if (scrollBottom < 10) {
                      console.log(`Pagination check: scrollBottom=${scrollBottom}, hasNextPage=${hasNextPage}, isFetchingNextPage=${isFetchingNextPage}`);
                      
                      // Only fetch more if we have next page and we're not already fetching
                      if (fetchNextPage && hasNextPage && !isFetchingNextPage) {
                        console.log('TRIGGERING fetchNextPage for next page of subscribers');
                        fetchNextPage();
                      }
                    }
                  };
                }
              }}
              sx={{ 
                flex: 1, 
                overflowY: "auto", 
                height: "100%", 
                position: "relative", 
                zIndex: 0,
                display: "flex",
                flexDirection: "column"
              }}
            >
              {subscribersToDisplay.length === 0 && !isLoading && !isSearching ? (
                <Box sx={{ p: 2, textAlign: "center" }}>
                  <Typography color="text.secondary">
                    {searchQuery ? "No subscribers match your search" : "No subscribers available"}
                  </Typography>
                </Box>
              ) : (
                <>
                  {/* Removed nested scrollable container */}
                  {subscribersToDisplay.map((item) => (
                <Paper
                  key={item.id || item.subscriberId}
                  sx={{
                    height: "56px",
                    p: 2,
                    mb: "4px",
                    display: "flex",
                    alignItems: "center",
                    cursor: "pointer",
                    boxShadow: theme.customShadows.sm,
                    backgroundColor: "background.paper",
                  }}
                  elevation={0}
                  onClick={() => handleSubscriberSelect(item)}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      width: "100%",
                    }}
                  >
                    <Checkbox
                      checked={isSubscriberSelected(item.subscriberId)}
                      onChange={() => handleSubscriberSelect(item)}
                      sx={{ mr: 1 }}
                    />
                    <Typography
                      variant="body2"
                      sx={{
                        whiteSpace: "nowrap",
                        fontWeight: "medium",
                        marginTop: "2px",
                      }}
                    >
                      {item.subscriberId || item.id}:
                    </Typography>
                    <Typography variant="subtitle1" sx={{ flex: 1, ml: 1 }}>
                      {item.name}
                    </Typography>
                    <Box sx={{ display: "flex", alignItems: "center", mr: 2 }}>
                      <Typography
                        sx={{
                          mr: 1,
                          fontWeight: "regular",
                          fontSize: "14px",
                          color: "#717171",
                        }}
                      >
                        IPv4
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{
                          backgroundColor: "grey.300",
                          color: "text.secondary",
                          borderRadius: "16px",
                          padding: "2px 8px",
                          minWidth: "30px",
                          textAlign: "center",
                        }}
                      >
                        {(() => {
                          const count =
                            item.subscriberIps?.filter(
                              (ip) => ip.ipType === "ipv4"
                            ).length ?? 0;
                          return count < 10
                            ? count.toString().padStart(2, "0")
                            : count;
                        })()}
                      </Typography>
                    </Box>
                    <Box sx={{ display: "flex", alignItems: "center" }}>
                      <Typography
                        sx={{
                          mr: 1,
                          fontWeight: "regular",
                          fontSize: "14px",
                          color: "#717171",
                        }}
                      >
                        IPv6
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{
                          backgroundColor: "grey.300",
                          color: "text.secondary",
                          borderRadius: "16px",
                          padding: "2px 8px",
                          minWidth: "30px",
                          textAlign: "center",
                        }}
                      >
                        {(() => {
                          const count =
                            item.subscriberIps?.filter(
                              (ip) => ip.ipType === "ipv6"
                            ).length ?? 0;
                          return count < 10
                            ? count.toString().padStart(2, "0")
                            : count;
                        })()}
                      </Typography>
                    </Box>
                  </Box>
                </Paper>
                    ))}
                  
                  {/* Loading indicator at bottom for infinite scroll */}
                  {isFetchingNextPage && (
                    <Box sx={{ display: 'flex', justifyContent: 'center', p: 1, height: '40px' }}>
                      <CircularProgress size={24} />
                    </Box>
                  )}
                
                </>
              )}
            </Box>
          </Box>
        </Box>

        <Box
          sx={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            backgroundColor: "background.bgColor",
          }}
        >
          <Paper
            sx={{
              p: 2,
              mb: "4px",
              height: "52px",
              boxShadow: theme.customShadows.sm,
            }}
            elevation={0}
          >
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
            >
              <Typography
                variant="subtitle1"
                color="text.secondary"
                sx={{ fontSize: "15px", fontWeight: "600"}}
              >
                Selected Subscribers List
              </Typography>
              {Array.isArray(selectedSubscribers) &&
                selectedSubscribers.length > 0 && (
                  <Typography variant="subtitle2" color="primary.main">
                    {selectedSubscribers.length} item(s)
                  </Typography>
                )}
            </Stack>
          </Paper>
          {/* <Box
            sx={{
              padding: "6px 16px",
              backgroundColor: "background.paper",
              borderRadius: "0px 0px 8px 8px",
            }}
          >
            <SearchInputs
              placeholder="Search Selected Subscribers"
              value={searchQuery}
              handleSearch={handleSearch}
            />
          </Box> */}
          <Box
            sx={{
              flex: 1,
              overflowY: "auto",
              borderRadius: 2,
              gap: "4px",
            }}
          >
            {selectedSubscribersToDisplay.map((subscriber) => (
              <Paper
                key={subscriber.subscriberId}
                sx={{
                  p: 1,
                  mb: "4px",
                  display: "flex",
                  alignItems: "center",
                  boxShadow: theme.customShadows.sm,
                }}
                elevation={0}
              >
                <Box
                  sx={{ display: "flex", alignItems: "center", width: "100%" }}
                >
                  <SvgComponent icon="apps" style={{ fill: "#717171" }} />
                  <Typography
                    variant="body2"
                    sx={{
                      ml: 1,
                      whiteSpace: "nowrap",
                      fontWeight: "medium",
                      fontSize: "14px",
                      color: "#717171",
                      marginTop: "2px",
                    }}
                  >
                    {subscriber.subscriberId || subscriber.id}:
                  </Typography>
                  <Typography
                    variant="subtitle1"
                    sx={{
                      flex: 1,
                      fontWeight: "medium",
                      fontSize: "14px",
                      color: "#717171",
                      ml: 1
                    }}
                  >
                    {subscriber.name}
                  </Typography>
                </Box>
                <IconButton
                  size="small"
                  onClick={() => handleRemoveSelected(subscriber)}
                >
                  <CloseIcon />
                </IconButton>
              </Paper>
            ))}
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default SubscriberList;
