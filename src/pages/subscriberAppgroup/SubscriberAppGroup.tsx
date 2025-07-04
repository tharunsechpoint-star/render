import {
  alpha,
  Box,
  Checkbox,
  CircularProgress,
  Divider,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Paper,
  Stack,
  Tooltip,
} from "@mui/material";
import { useCallback, useState } from "react";
import { Typography } from "@mui/material";
import { Drawer, Main } from "../../components/buttons/drawer/InnerDrawer";
import { drawerWidth } from "../../utils/constants";
import SvgComponent from "../../components/SvgComponent";
import HeaderBtn from "../../components/header/HeaderBtn";
import SearchInputs from "../../components/SearchInputs";
import { TransitionGroup } from "react-transition-group";
import { useTheme } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useCcsConfig } from "../../hooks/useCcsConfig";
import EmptyPage from "../../components/EmptyPage";
import CommonModal from "../../components/modal/CommonModal";
import CustomFormControlLabel from "../../components/CustomFormControlLabel";
import { useInfiniteQuery } from "@tanstack/react-query";
import { debounce } from "lodash";
import { getSubscribers } from "./subscriberAppGroupService";
import { Virtuoso } from "react-virtuoso";
import type { SubscriberGeneric } from "./subscriberAppgroupInterface";

const SubscriberAppGroup = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const [innerDrawerOpen, setInnerDrawerOpen] = useState(true);
  const [searchProfile, setSearchProfile] = useState("");
  const [activeIndex, setActiveIndex] = useState<{
    name: string;
    index: number;
    subscribers: boolean;
  }>({ name: "", index: 0, subscribers: false });
  const [openAddSubscriber, setOpenAddSubscriber] = useState(false);
  const [searchSubscriber, setSearchSubscriber] = useState("");
  const [debouncedSearchSubscriber, setDebouncedSearchSubscriber] = useState(
    ""
  );
  const [selectedSubscribers, setSelectedSubscribers] = useState<
    SubscriberGeneric[]
  >([]);
  const [selectAll, setSelectAll] = useState(false);

  const {
    data: ccsConfig,
    isLoading: ccsLoading,
    isError: ccsError,
    refetch: refetchCcs,
  } = useCcsConfig();

  const toggelDrawer = () => {
    setInnerDrawerOpen((prev) => !prev);
  };

  const handleEditProfile = () => {
    // navigate(`/profiles/edit/${activeIndex.index}`);
  };

  const handleAddSubscriber = () => {
    setOpenAddSubscriber(true);
  };

  const handleCloseModal = () => {
    setOpenAddSubscriber(false);
  };

  const debounceText = debounce(
    async (name: string, checkFn: (name: string) => void) => {
      checkFn(name);
    },
    500
  );

  const chunkSize = 5;

  const {
    data,
    isLoading,
    isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    hasNextPage:hasSelectedSubscribersNextPage,
  } = useInfiniteQuery({
    queryKey: ["subscriberAppGroup", debouncedSearchSubscriber],
    queryFn: async ({ pageParam = 0 }) => {
      const response = await getSubscribers({
        chunkSize,
        initialOffset: pageParam,
        searchParam: debouncedSearchSubscriber,
      });
      console.log("response", response);
      return {
        allSubscribers: response.data.all,
        selectedSubscribers: response.data.selected,
        totalCount: response.data.length,
        totalPages: response.data.totalPage,
      };
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      const totalFetched = allPages.reduce(
        (sum, page) => sum + page.allSubscribers.length,
        0
      );
      if (totalFetched >= lastPage.totalCount) {
        return undefined;
      }
      return allPages.length;
    },
  });

  const subscribers = data?.pages.flatMap((page) => page.allSubscribers) || [];

  console.log("subscribers", subscribers);

  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedSubscribers([]);
      setSelectAll(false);
    } else {
      setSelectedSubscribers(subscribers);
      setSelectAll(true);
    }
  };

  const handleCheckboxChange = (subscriber: SubscriberGeneric) => {
    const isAlreadySelected = selectedSubscribers.some(
      (s) => String(s.id) === String(subscriber.id)
    );
    let newSelectedSubscribers: SubscriberGeneric[];
    if (isAlreadySelected) {
      newSelectedSubscribers = selectedSubscribers.filter(
        (s) => String(s.id) !== String(subscriber.id)
      );
      setSelectAll(false);
    } else {
      newSelectedSubscribers = [...selectedSubscribers, subscriber];
      // if selecting last file then also select all true
      if (newSelectedSubscribers.length === subscribers.length) {
        setSelectAll(true);
      }else{
        setSelectAll(false);
      }
    }
    setSelectedSubscribers(newSelectedSubscribers);
  };

  const indeterminate =
    selectedSubscribers.length > 0 &&
    selectedSubscribers.length < subscribers.length;

  return (
    <Box
      sx={{
        display: "flex",
        width: "100%",
        height: "100%",
        overflow: "hidden",
      }}
    >
      <Drawer
        sx={{
          zIndex: innerDrawerOpen ? 1 : 0,
          position: "relative",
          width: drawerWidth,
          flexShrink: 0,
          "& .MuiDrawer-paper": {
            width: drawerWidth,
            boxSizing: "border-box",
            borderRight: "1px solid transparent",
            borderColor: "divider",
          },
        }}
        variant="persistent"
        anchor="left"
        open={innerDrawerOpen}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            // height: "92%",
            flex: 1,
            backgroundColor: "background.bgColor",
            overflow: "hidden",
          }}
        >
          <Box
            sx={{
              padding: "16px 24px",
              display: "flex",
              flexDirection: "column",
              gap: "8px",
            }}
          >
            <Box
              sx={{
                display: "flex",
                flexDirection: "row",
                justifyContent: "flex-start",
                gap: "12px",
                alignItems: "center",
                position: "relative",
              }}
            >
              <Box
                sx={{
                  padding: "5px",
                  borderRadius: "50%",
                  display: "flex",
                  alignItem: "center",
                  backgroundColor: alpha("#00BCD4", 0.16),
                }}
              >
                <SvgComponent
                  icon="folder"
                  style={{ fill: "#00BCD4", width: "22px", height: "22px" }}
                />
              </Box>
              <Typography
                variant={"h6"}
                sx={{
                  fontWeight: 600,
                  fontFamily: "Montserrat",
                  fontSize: "18px",
                  textTransform: "capitalize",
                }}
              >
                Subscriber App Group
              </Typography>
            </Box>
          </Box>
          <Divider />
          <Box
            sx={{
              position: "relative",
              display: "flex",
              height: "100%",
              flexDirection: "column",
              overflowY: "auto",
            }}
          >
            <Box
              sx={{
                flex: 1,
                display: "flex",
                gap: "8px",
                flexDirection: "column",
                overflowY: "auto",
                padding: "8px",
                alignItems: "center",
                width: "100%",
              }}
            >
              <Paper
                sx={{
                  width: "100%",
                  padding: "4px 8px",
                  borderRadius: "8px",
                }}
              >
                <SearchInputs
                  value={searchProfile}
                  handleSearch={(e: any) => setSearchProfile(e.target.value)}
                  placeholder="Search Profiles"
                  colorBlue
                  onClear={() => setSearchProfile("")}
                />
              </Paper>
              <TransitionGroup
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "8px",
                  alignItems: "center",
                  width: "100%",
                  flex: 1,
                  overflowY: "auto",
                }}
              >
                <Typography
                  sx={{
                    width: "100%",
                    textAlign: "center",
                    padding: "6px",
                  }}
                >
                  No results found
                </Typography>
              </TransitionGroup>
            </Box>
          </Box>
        </Box>
      </Drawer>
      <Main open={innerDrawerOpen}>
        <Box
          sx={{
            flex: 1,
            height: "100%",
            width: "100%",
            backgroundColor: "background.contentBgColor",
            display: "flex",
            flexDirection: "column",
            overflowX: "auto",
            // gap: "6px",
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
            }}
          >
            <Box>
              <Box sx={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <Tooltip title={innerDrawerOpen ? "close" : "open"}>
                  <IconButton aria-label="open drawer" onClick={toggelDrawer}>
                    {innerDrawerOpen ? (
                      <SvgComponent
                        icon="leftPanelClose"
                        style={{ fill: "currentcolor" }}
                      />
                    ) : (
                      <SvgComponent
                        icon="leftPanelOpen"
                        style={{ fill: "currentcolor" }}
                      />
                    )}
                  </IconButton>
                </Tooltip>
                <Typography
                  variant={"h5"}
                  sx={{
                    fontWeight: 600,
                    fontFamily: "Montserrat",
                    fontSize: "20px",
                    textTransform: "capitalize",
                  }}
                >
                  {activeIndex.name || "No Subscriber App Group"}
                </Typography>
              </Box>
            </Box>
            <HeaderBtn
              title="Edit"
              icon="edit"
              handleOnclick={handleEditProfile}
              buttonProps={{ size: "large" }}
              disabled={!!ccsConfig?.ccsStatus}
            />
          </Paper>
          <Stack sx={{ flex: 1 }}>
            {activeIndex.subscribers === false ? (
              <EmptyPage
                title="No Subscribers Added Yet !!"
                subTitle="You haven’t assigned any subscribers to this profile yet. Add subscribers from the list to begin applying this profile’s rules."
                btnText="Choose subscribers"
                onClickHandle={handleAddSubscriber}
              />
            ) : (
              <Typography>Subscribers Found</Typography>
            )}
          </Stack>
        </Box>
      </Main>
      <CommonModal
        open={openAddSubscriber}
        handleClose={handleCloseModal}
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
              onClick={handleCloseModal}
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
                  paddingX:2
                }}
              >
                <Stack direction={"row"} gap={1} alignItems="center">
                  <Box>
                    <CustomFormControlLabel
                      label="Select All"
                      controlProps={{
                        onChange: handleSelectAll,
                        checked: selectAll,
                        indeterminate: indeterminate,
                      }}
                    />
                  </Box>
                  <Box sx={{ flex: 1 }}>
                    <SearchInputs
                      placeholder="Search Subscribers"
                      value={searchSubscriber}
                      handleSearch={(e: any) => {
                        setSearchSubscriber(e.target.value);
                        debounceText(e.target.value, setSearchSubscriber);
                      }}
                      onClear={() => setSearchSubscriber("")}
                    />
                  </Box>
                </Stack>
              </Paper>
              <Stack flex={1} height="100%">
                <List
                  sx={{ flex: 1, display: "flex", flexDirection: "column" }}
                >
                  <Virtuoso
                    style={{ flex: 1 }}
                    data={subscribers}
                    itemContent={(index, subscriber) => {
                      const labelId = `checkbox-list-label-${subscriber.id}`;
                      return (
                        <ListItem key={index} dense sx={{
                            backgroundColor: "background.paper",
                            boxShadow: theme.customShadows.sm,
                            borderRadius: "8px",
                            paddingX:0,
                        }}>
                          <ListItemButton
                            role={undefined}
                            onClick={() => handleCheckboxChange(subscriber)}
                          >
                            <ListItemIcon sx={{
                                minWidth:'auto'
                            }}>
                              <Checkbox
                                edge="start"
                                tabIndex={-1}
                                checked={selectedSubscribers.includes(
                                  subscriber
                                )}
                                onChange={() =>
                                  handleCheckboxChange(subscriber)
                                }
                                slotProps={{
                                  input: {
                                    "aria-labelledby": labelId,
                                  },
                                }}
                              />
                            </ListItemIcon>
                            <ListItemText primary={subscriber.subscriberId} />
                          </ListItemButton>
                        </ListItem>
                      );
                    }}
                    endReached={() => {
                      if (hasSelectedSubscribersNextPage && !isFetchingNextPage) {
                        fetchNextPage();
                      }
                    }}
                    components={{
                    Footer: () =>
                      hasSelectedSubscribersNextPage ? (
                        <Box
                          sx={{
                            height: 50,
                            width: "100%",
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "center",
                          }}
                        >
                          <CircularProgress size={22} />
                        </Box>
                      ) : null,
                  }}
                  />
                </List>
              </Stack>
            </Box>
          </Stack>
        </Stack>
      </CommonModal>
    </Box>
  );
};

export default SubscriberAppGroup;
