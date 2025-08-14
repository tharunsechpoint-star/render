import React, { useState, useCallback, useEffect, useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogActions,
  Checkbox,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Box,
  CircularProgress,
  FormControlLabel,
  Paper,
  Stack,
  IconButton,
  useTheme,
} from "@mui/material";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { getAllSubscribersWithStatus } from "../pages/subscriberRateLimit/subscriberRateLimitService";
import { getProfileSubscribersWithStatus } from "../pages/subscriberProfile/subscriberProfileService";
import { useVirtualizer } from "@tanstack/react-virtual";

import type { Subscriber as ProfileSubscriber } from "../pages/subscriberProfile/subscriberProfileInterface";
import type {
  Subscriber as RateLimitSubscriber,
  UpdateSubscriberPlanPayload,
} from "../pages/subscriberRateLimit/subscriberRateLimitInterface";

type Subscriber = ProfileSubscriber | RateLimitSubscriber;
import CommonModal from "./modal/CommonModal";
import SvgComponent from "./SvgComponent";
import CustomFormControlLabel from "./CustomFormControlLabel";
import SearchInputs from "./SearchInputs";
import { getAppGroupSubscribersWithStatus } from "../pages/subscriberAppGroup/subscriberAppGroupService";
import { useToast } from "./snackBar/SnackBarComponent";
import axios from "axios";

// Add debounce hook
const useDebounce = (value: string, delay: number) => {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

interface SubscriberSelectionModalProps {
  open: boolean;
  onClose: () => void;
  profileId?: number;
  planPolicyId?: number;
  appGroupId?: number;
  onSave: (changes: UpdateSubscriberPlanPayload) => void;
  loading?: boolean;
}

const SubscriberSelectionModal: React.FC<SubscriberSelectionModalProps> = ({
  open,
  onClose,
  planPolicyId,
  profileId,
  appGroupId,
  onSave,
  loading = false,
}) => {
  const [addedSubscribers, setAddedSubscribers] = useState<Set<number>>(
    new Set()
  );
  const [removedSubscribers, setRemovedSubscribers] = useState<Set<number>>(
    new Set()
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [selectAllMode, setSelectAllMode] = useState<
    "none" | "all" | "removeAll"
  >("none");
  const parentRef = React.useRef<HTMLDivElement>(null);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const theme = useTheme();
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  // Debounce search term to prevent rapid API calls
  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  // Generate query key
  const queryKey = [
    "subscribersWithStatus",
    planPolicyId,
    profileId,
    appGroupId,
    debouncedSearchTerm,
  ];

  // Reset states when modal opens/closes
  useEffect(() => {
    if (open) {
      setAddedSubscribers(new Set());
      setRemovedSubscribers(new Set());
      setSearchTerm("");
      setSelectAllMode("none");
      setIsInitialLoad(true);

      // Clear any existing cache for this query to force fresh data
      queryClient.removeQueries({ queryKey });
    }
  }, [open, queryClient, planPolicyId, profileId, appGroupId]);

  const {
    data,
    isLoading,
    isError,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey,
    queryFn: async ({ pageParam = 0 }) => {
      let response;
      if (profileId) {
        const result = await getProfileSubscribersWithStatus(profileId, {
          chunkSize: 20,
          initialOffset: pageParam * 20,
          searchParam: debouncedSearchTerm,
        });
        response = {
          data: {
            subscribers: result.data.subscribers || [],
            length: result.data.length || 0,
            totalPages: result.data.totalPages || 1,
            currentPage: result.data.currentPage || 1,
            isSelectAll: result.data.isSelectAll,
          },
        };
      } else if (planPolicyId) {
        response = await getAllSubscribersWithStatus(planPolicyId, {
          chunkSize: 20,
          initialOffset: pageParam * 20,
          searchParam: debouncedSearchTerm,
        });
      } else if (appGroupId) {
        response = await getAppGroupSubscribersWithStatus(appGroupId, {
          chunkSize: 20,
          initialOffset: pageParam * 20,
          searchParam: debouncedSearchTerm,
        });
      } else {
        throw new Error(
          "Either profileId or planPolicyId or appGroupId must be provided"
        );
      }
      return response.data;
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      const totalFetched = allPages.reduce(
        (acc, page) => acc + (page?.subscribers?.length || 0),
        0
      );
      return totalFetched < lastPage.length ? allPages.length : undefined;
    },
    enabled: open && (!!profileId || !!planPolicyId || !!appGroupId),
    staleTime: 0, // Data is immediately stale
    gcTime: 0, // Don't cache data (was cacheTime in older versions)
    refetchOnMount: "always", // Always refetch when component mounts
    refetchOnWindowFocus: false, // Don't refetch on window focus
  });

  useEffect(() => {
    if (isError) {
      let errorMessage = "An error occurred";

      if (axios.isAxiosError(error)) {
        errorMessage =
          error.response?.data?.message || error.message || errorMessage;
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }

      showToast(errorMessage, "error", 3000);
    }
  }, [isError]);

  const allSubscribers = useMemo<Subscriber[]>(
    () => data?.pages.flatMap((page) => page?.subscribers || []) || [],
    [data]
  );

  // Get isSelectAll from the first page (assuming it's consistent across pages)
  const isSelectAll = useMemo(() => {
    return data?.pages?.[0]?.isSelectAll;
  }, [data]);

  // Calculate select all checkbox state based on backend isSelectAll and current selections
  const selectAllCheckboxState = useMemo(() => {
    // If we're in a specific select mode, use that
    if (selectAllMode === "all") {
      return { checked: true, indeterminate: false };
    }
    if (selectAllMode === "removeAll") {
      return { checked: false, indeterminate: false };
    }

    // If backend says all are selected and no local changes
    if (
      isSelectAll === true &&
      addedSubscribers.size === 0 &&
      removedSubscribers.size === 0
    ) {
      return { checked: true, indeterminate: false };
    }

    // If backend says none are selected and no local changes
    if (
      isSelectAll === false &&
      addedSubscribers.size === 0 &&
      removedSubscribers.size === 0
    ) {
      // Check if any individual items are selected to determine indeterminate state
      const hasAnySelected = allSubscribers.some((sub) =>
        Boolean(sub.isAttached)
      );
      return {
        checked: false,
        indeterminate: hasAnySelected,
      };
    }

    // If there are local changes, calculate based on current state
    const hasAnyChanges =
      addedSubscribers.size > 0 || removedSubscribers.size > 0;
    if (hasAnyChanges) {
      // Calculate how many would be selected after applying changes
      let selectedCount = 0;
      allSubscribers.forEach((sub) => {
        const wasInitiallyAttached = Boolean(sub.isAttached);
        const isAdded = addedSubscribers.has(Number(sub.id));
        const isRemoved = removedSubscribers.has(Number(sub.id));

        const wouldBeSelected =
          (wasInitiallyAttached && !isRemoved) ||
          (!wasInitiallyAttached && isAdded);
        if (wouldBeSelected) selectedCount++;
      });

      if (selectedCount === 0) {
        return { checked: false, indeterminate: false };
      } else if (selectedCount === allSubscribers.length) {
        return { checked: true, indeterminate: false };
      } else {
        return { checked: false, indeterminate: true };
      }
    }

    // Default case based on backend isSelectAll
    if (isSelectAll === true) {
      return { checked: true, indeterminate: false };
    } else {
      // Check if any items are selected for indeterminate state
      const hasAnySelected = allSubscribers.some((sub) =>
        Boolean(sub.isAttached)
      );
      return {
        checked: false,
        indeterminate: hasAnySelected,
      };
    }
  }, [
    isSelectAll,
    selectAllMode,
    addedSubscribers,
    removedSubscribers,
    allSubscribers,
  ]);

  // Only create virtualizer when we have data and parentRef is ready
  const virtualizer = useVirtualizer({
    count: allSubscribers.length + (hasNextPage ? 1 : 0),
    getScrollElement: () => parentRef.current,
    estimateSize: () => 48,
    overscan: 5,
  });

  // Improved infinite scroll logic
  useEffect(() => {
    if (!allSubscribers.length || !hasNextPage || isFetchingNextPage) return;

    const virtualItems = virtualizer.getVirtualItems();
    const lastItem = virtualItems[virtualItems.length - 1];

    if (lastItem && lastItem.index >= allSubscribers.length - 3) {
      // Trigger earlier
      fetchNextPage();
    }
  }, [
    virtualizer.getVirtualItems(),
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    allSubscribers.length,
  ]);

  useEffect(() => {
    if (allSubscribers.length > 0 && isInitialLoad) {
      // Reset states when data loads
      setAddedSubscribers(new Set());
      setRemovedSubscribers(new Set());
      setSelectAllMode("none");
      setIsInitialLoad(false);
    }
  }, [allSubscribers, isInitialLoad]);

  const handleToggle = useCallback(
    (subscriberId: string, isAttached: boolean | undefined) => {
      const id = Number(subscriberId);
      const wasInitiallyAttached = Boolean(isAttached);

      // If we're in select all mode, switch to individual selection mode
      if (selectAllMode !== "none") {
        setSelectAllMode("none");
        // Reset to current state based on select all mode
        if (selectAllMode === "all") {
          // All were selected, now unselect this one
          if (wasInitiallyAttached) {
            setRemovedSubscribers(new Set([id]));
            setAddedSubscribers(
              new Set(
                allSubscribers
                  .filter((sub) => !Boolean(sub.isAttached))
                  .map((sub) => Number(sub.id))
              )
            );
          } else {
            setAddedSubscribers(
              new Set(
                allSubscribers
                  .filter(
                    (sub) => !Boolean(sub.isAttached) && Number(sub.id) !== id
                  )
                  .map((sub) => Number(sub.id))
              )
            );
            setRemovedSubscribers(new Set());
          }
        } else if (selectAllMode === "removeAll") {
          // All were deselected, now select this one
          if (wasInitiallyAttached) {
            setRemovedSubscribers(
              new Set(
                allSubscribers
                  .filter(
                    (sub) => Boolean(sub.isAttached) && Number(sub.id) !== id
                  )
                  .map((sub) => Number(sub.id))
              )
            );
            setAddedSubscribers(new Set());
          } else {
            setAddedSubscribers(new Set([id]));
            setRemovedSubscribers(
              new Set(
                allSubscribers
                  .filter((sub) => Boolean(sub.isAttached))
                  .map((sub) => Number(sub.id))
              )
            );
          }
        }
        return;
      }

      // Normal individual toggle logic
      if (wasInitiallyAttached) {
        setRemovedSubscribers((prev) => {
          const newSet = new Set(prev);
          if (newSet.has(id)) {
            newSet.delete(id);
          } else {
            newSet.add(id);
          }
          return newSet;
        });
      } else {
        setAddedSubscribers((prev) => {
          const newSet = new Set(prev);
          if (newSet.has(id)) {
            newSet.delete(id);
          } else {
            newSet.add(id);
          }
          return newSet;
        });
      }
    },
    [selectAllMode, allSubscribers]
  );

  const handleSelectAll = useCallback(
    (checked: boolean) => {
      if (allSubscribers.length === 0) return;

      if (checked) {
        // Select all mode
        setSelectAllMode("all");
        setAddedSubscribers(new Set());
        setRemovedSubscribers(new Set());
      } else {
        // Remove all mode
        setSelectAllMode("removeAll");
        setAddedSubscribers(new Set());
        setRemovedSubscribers(new Set());
      }
    },
    [allSubscribers]
  );

  const handleSave = useCallback(() => {
    if (selectAllMode === "all") {
      onSave({ addAll: true });
    } else if (selectAllMode === "removeAll") {
      onSave({ removeAll: true });
    } else {
      // Individual selection mode
      onSave({
        addSubscriberIds: Array.from(addedSubscribers),
        removeSubscriberIds: Array.from(removedSubscribers),
      });
    }
  }, [onSave, addedSubscribers, removedSubscribers, selectAllMode]);

  // Enhanced close handler to prevent flash
  const handleClose = useCallback(() => {
    // Reset search term to prevent issues on next open
    setSearchTerm("");
    setAddedSubscribers(new Set());
    setRemovedSubscribers(new Set());
    setSelectAllMode("none");
    setIsInitialLoad(true);

    // Clear cache when closing to ensure fresh data on next open
    queryClient.removeQueries({ queryKey });

    onClose();
  }, [onClose, queryClient, queryKey]);

  // Show loading state when data is being fetched - improved logic
  const showLoading = isLoading;
  const id = planPolicyId || appGroupId || profileId;
  console.log(id);
  return (
    <CommonModal
      open={open}
      handleClose={handleClose}
      handleSave={handleSave}
      apiLoading={loading}
      disabledSave={
        removedSubscribers.size === 0 && addedSubscribers.size === 0
      }
      slotProps={{
        paper: {
          sx: {
            width: "451px",
            minHeight: "570px",
          },
        },
      }}
    >
      <Stack
        flex={1}
        sx={{ paddingY: 1.5, paddingX: 2, height: "100%" }}
        gap={1.5}
      >
        <Stack
          direction={"row"}
          sx={{
            alignItems: "center",
            position: "relative",
            paddingY: 1,
          }}
        >
          <Typography variant="h1" sx={{ fontSize: "16px", fontWeight: 600 }}>
            Select Subscribers
          </Typography>
          <IconButton
            sx={{
              position: "absolute",
              right: 0,
            }}
            onClick={handleClose}
          >
            <SvgComponent icon="close" style={{ fill: "currentcolor" }} />
          </IconButton>
        </Stack>
        <Stack
          flex={1}
          sx={{
            padding: "8px",
            backgroundColor: "background.contentBgColor",
          }}
        >
          <Box
            sx={{
              flex: 1,
              padding: "4px",
              borderRadius: "0px 0px 8px 8px",
              backgroundColor: "background.bgColor",
              display: "flex",
              flexDirection: "column",
              border: `3px solid ${theme.palette.background.paper}`,
            }}
          >
            <Paper
              sx={{
                boxShadow: theme.customShadows.sm,
                borderRadius: "4px",
                padding: "4px",
                paddingX: 2,
              }}
            >
              <Stack direction={"row"} gap={1} alignItems="center">
                <Box>
                  <CustomFormControlLabel
                    label="Select All"
                    controlProps={{
                      onChange: (e) => handleSelectAll(e.target.checked),
                      checked: selectAllCheckboxState.checked,
                      indeterminate: selectAllCheckboxState.indeterminate,
                      disabled: showLoading, // Disable during loading
                    }}
                  />
                </Box>
                <Box sx={{ flex: 1 }}>
                  <SearchInputs
                    placeholder="Search Subscribers"
                    value={searchTerm}
                    handleSearch={(e: any) => {
                      setSearchTerm(e.target.value);
                    }}
                    onClear={() => setSearchTerm("")}
                  />
                </Box>
              </Stack>
            </Paper>

            <Box
              ref={parentRef}
              sx={{
                flex: 1,
                maxHeight: "400px",
                overflow: "auto",
                position: "relative",
                backgroundColor: "background.paper",
                borderRadius: "4px",
                border: `1px solid ${theme.palette.divider}`,
                marginTop: 2,
              }}
            >
              {showLoading ? (
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    height: "200px",
                  }}
                >
                  <CircularProgress />
                </Box>
              ) : allSubscribers.length === 0 ? (
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    height: "200px",
                  }}
                >
                  <Typography variant="body2" color="text.secondary">
                    No subscribers found
                  </Typography>
                </Box>
              ) : (
                <div
                  style={{
                    height: `${virtualizer.getTotalSize()}px`,
                    width: "100%",
                    position: "relative",
                  }}
                >
                  {virtualizer.getVirtualItems().map((virtualRow) => {
                    if (virtualRow.index >= allSubscribers.length) {
                      return (
                        <Box
                          key={`loading-${virtualRow.index}`}
                          sx={{
                            position: "absolute",
                            top: 0,
                            left: 0,
                            width: "100%",
                            height: `${virtualRow.size}px`,
                            transform: `translateY(${virtualRow.start}px)`,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <CircularProgress size={24} />
                        </Box>
                      );
                    }

                    const subscriber = allSubscribers[virtualRow.index];
                    if (!subscriber) return null;

                    const wasInitiallyAttached = Boolean(subscriber.isAttached);
                    const isAdded = addedSubscribers.has(Number(subscriber.id));
                    const isRemoved = removedSubscribers.has(
                      Number(subscriber.id)
                    );

                    // Determine selection based on mode
                    let isSelected: boolean;
                    if (selectAllMode === "all") {
                      isSelected = true; // All items are selected in this mode
                    } else if (selectAllMode === "removeAll") {
                      isSelected = false; // No items are selected in this mode
                    } else {
                      // Individual selection mode
                      isSelected = Boolean(
                        (wasInitiallyAttached && !isRemoved) ||
                          (!wasInitiallyAttached && isAdded)
                      );
                    }

                    return (
                      <Paper
                        key={`${subscriber.id}-${virtualRow.index}`}
                        elevation={0}
                        sx={{
                          position: "absolute",
                          top: 0,
                          left: 0,
                          width: "100%",
                          height: `${virtualRow.size}px`,
                          transform: `translateY(${virtualRow.start}px)`,
                          backgroundColor: isSelected
                            ? "action.selected"
                            : "background.paper",
                          "&:hover": {
                            backgroundColor: "action.hover",
                          },
                        }}
                      >
                        <ListItemButton
                          role={undefined}
                          onClick={() =>
                            handleToggle(
                              subscriber.id.toString(),
                              subscriber.isAttached
                            )
                          }
                          dense
                          sx={{ height: "100%" }}
                        >
                          <ListItemIcon sx={{ minWidth: 36 }}>
                            <Checkbox
                              edge="start"
                              checked={isSelected}
                              tabIndex={-1}
                              // disableRipple
                            />
                          </ListItemIcon>
                          <ListItemText
                            primary={subscriber.subscriberId}
                            primaryTypographyProps={{
                              variant: "body2",
                              color: "text.primary",
                            }}
                          />
                        </ListItemButton>
                      </Paper>
                    );
                  })}
                </div>
              )}
            </Box>
          </Box>
        </Stack>
      </Stack>
    </CommonModal>
  );
};

export default SubscriberSelectionModal;
