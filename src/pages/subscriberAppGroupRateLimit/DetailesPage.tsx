import { useInfiniteQuery } from "@tanstack/react-query";
import { useVirtualizer } from "@tanstack/react-virtual";
import React, { useEffect, useRef, useState } from "react";
import { getDetailedSubRatelimit } from "./subscriberAppGroupRateLimitService";
import {
  Box,
  CircularProgress,
  Stack,
  Typography,
  useTheme,
} from "@mui/material";

type Props = {
  subscriberId: number;
};

const DetailesPage = ({ subscriberId }: Props) => {
  const theme = useTheme();
  const [deferredSubscriberSearch, setDebouncedSubscriberSearch] = useState<
    string
  >("");
  const parentRef = useRef<HTMLUListElement>(null);

  const {
    data: subscribersDetails,
    isLoading: isSubscribersDetailsLoading,
    isError: isSubscribersDetailsError,
    error: subscribersDetailsError,
    fetchNextPage: fetchSubscribersDetailsNextPage,
    hasNextPage: hasSubscribersDetailsNextPage,
    isFetchingNextPage: fetchingNextSubscribersDetails,
  } = useInfiniteQuery({
    queryKey: ["subscribers", subscriberId, deferredSubscriberSearch],
    queryFn: async ({ pageParam = 1 }) => {
      const response = await getDetailedSubRatelimit(subscriberId, {
        searchParam: deferredSubscriberSearch,
        page: pageParam,
        chunkSize: 30,
      });
      return {
        allSubscribers: response.data.subscribers,
        totalSubscribers: response.data.length,
        totalPages: response.data.totalPages,
        currentPage: response.data.currentPage,
      };
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      if (lastPage.currentPage < lastPage.totalPages)
        return lastPage.currentPage + 1;
      return undefined;
    },
    retry: false,
    enabled: !!subscriberId,
  });

  const allSubscribers =
    subscribersDetails?.pages?.flatMap((page) => page.allSubscribers) || [];

  const virtualizer = useVirtualizer({
    count: allSubscribers.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 58,
    overscan: 10,
  });

  useEffect(() => {
    const lastItem = virtualizer.getVirtualItems().at(-1);
    if (
      !lastItem ||
      !hasSubscribersDetailsNextPage ||
      fetchingNextSubscribersDetails
    )
      return;
    if (lastItem.index === allSubscribers.length - 1) {
      fetchSubscribersDetailsNextPage();
    }
  }, [
    hasSubscribersDetailsNextPage,
    fetchingNextSubscribersDetails,
    fetchSubscribersDetailsNextPage,
    allSubscribers,
  ]);
  return (
    <Stack
      sx={{
        backgroundColor: "background.paper",
        borderRadius: "8px",
        padding: "16px 10px",
        boxShadow: theme.customShadows.md,
      }}
    >
        {virtualizer.getVirtualItems().length === 0 && (
            <Typography
                variant="h1"
                sx={{
                fontSize: "14px",
                fontWeight: 600,
                color: "text.secondary",
                textAlign: "center",
                }}
            >
                No Details Found
            </Typography>
        )}
      <Box
        ref={parentRef}
        sx={{
          height: "auto",
          overflow: "auto",
        }}
      >
        <Box
          sx={{
            width: "100%",
            height: `${virtualizer.getTotalSize()}px`,
            position: "relative",
          }}
        >
          {isSubscribersDetailsLoading && (
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                height: "100%",
              }}
            >
              <CircularProgress />
            </Box>
          )}
          {virtualizer.getVirtualItems().map((vItem) => {
            const subscriber = allSubscribers[vItem.index];
            return (
              <Box
                key={vItem.key}
                sx={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  height: `${vItem.size}px`,
                  transform: `translateY(${vItem.start}px)`,
                  padding: "10px 16px",
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  borderBottom: `1px solid ${theme.palette.divider}`,
                }}
              >
                <Typography
                  sx={{
                    minWidth: "160px",
                    fontSize: "14px",
                    fontWeight: 500,
                    lineHeight: "20px",
                  }}
                >
                  {subscriber.appGroupName}
                </Typography>
                <Stack gap={"4px"} flex={1}>
                  <Typography
                    variant="h1"
                    sx={{ fontSize: "14px", fontWeight: 600 }}
                  >
                    {subscriber.planPolicyName}
                  </Typography>
                  <Stack direction={"row"} gap={"4px"}>
                    <Typography
                      sx={{
                        color: "text.secondary",
                      }}
                    >
                      upload:
                      <Typography
                        variant="h1"
                        component={"span"}
                        sx={{
                          color: "text.primary",
                          fontSize: "14px",
                          fontWeight: 600,
                        }}
                      >
                        {subscriber.uploadLimit}
                      </Typography>
                    </Typography>
                    <Typography
                      sx={{
                        color: "text.secondary",
                      }}
                    >
                      download:
                      <Typography
                        variant="h1"
                        component={"span"}
                        sx={{
                          color: "text.primary",
                          fontSize: "14px",
                          fontWeight: 600,
                        }}
                      >
                        {subscriber.downloadLimit}
                      </Typography>
                    </Typography>
                  </Stack>
                </Stack>
              </Box>
            );
          })}
          {
            fetchingNextSubscribersDetails && (
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  height: "100%",
                }}
              >
                <CircularProgress />
              </Box>
            )
          }
        </Box>
      </Box>
    </Stack>
  );
};

export default DetailesPage;
