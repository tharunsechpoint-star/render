import {
  alpha,
  Box,
  ButtonBase,
  Checkbox,
  CircularProgress,
  Collapse,
  Divider,
  FormControl,
  FormControlLabel,
  FormHelperText,
  Grow,
  IconButton,
  InputBase,
  Paper,
  Skeleton,
  Stack,
  Switch,
  Tooltip,
  Typography,
  useTheme,
  Zoom,
} from "@mui/material";
import { Main } from "../../components/buttons/drawer/InnerDrawer";
import SvgComponent from "../../components/SvgComponent";
import DotComponent from "../../components/DotComponent";
import React, {
  Fragment,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import type { ChangeEvent, ReactNode } from "react";
import type { DpiPolicySubscriber } from "../dpiPolicy/dpiPolicyInterfaces";
import type { ShuntingPayload, ShuntingSubscriber } from "./shuntingInterface";
import { IPPattrens, Pattern } from "../../utils/patternEnum";
import HeaderBtn from "../../components/header/HeaderBtn";
import { TransitionGroup } from "react-transition-group";
import { useInfiniteQuery, useMutation, useQuery } from "@tanstack/react-query";
import { debounce } from "lodash";
import { useInView } from "react-intersection-observer";
import {
  getSubscribers,
  shuntingDetails,
  updateShunting,
} from "./ShuntingService";
import CustomFormControlLabel from "../../components/CustomFormControlLabel";
import SearchInputs from "../../components/SearchInputs";
import { useToast } from "../../components/snackBar/SnackBarComponent";
import CommonModal from "../../components/modal/CommonModal";
import SomethingWentWrong from "../../components/SomethingWentWrong";
import { Virtuoso } from "react-virtuoso";

interface sectionProps {
  title: string;
  isEditing: boolean;
  setIsEditing: React.Dispatch<React.SetStateAction<boolean>>;
  handleSubmit: () => void;
  defaultComponent: ReactNode;
  editComponent: ReactNode;
  disableSave: boolean;
  isLoading: boolean;
  isChanged: boolean;
}
const Section = ({
  title,
  isEditing,
  setIsEditing,
  handleSubmit,
  defaultComponent,
  editComponent,
  disableSave,
  isLoading,
  isChanged,
}: sectionProps) => {
  const theme = useTheme();
  const handleEdit = () => {
    setIsEditing(true);
  };
  const handleCancelEditing = () => {
    setIsEditing(false);
  };
  return (
    <Stack
      sx={{
        height: "inherit",
        borderRadius: "0px 0px 8px 8px",
      }}
    >
      <Paper
        sx={{
          padding: 2,
          borderRadius: "8px 8px 0px 0px",
          display: "flex",
          alignItems: "center",
          boxShadow: theme.customShadows.sm,
          justifyContent: "space-between",
          position: "relative",
          zIndex: 100,
        }}
      >
        <Stack direction={"row"} gap={1} alignItems={"center"}>
          <DotComponent primaryBg />
          <Typography
            variant="h1"
            sx={{
              fontSize: "15px",
              fontWeight: 600,
            }}
          >
            {title}
          </Typography>
        </Stack>
        <Divider sx={{ zIndex: 1 }} />
        <Stack
          direction={"row"}
          alignItems={"center"}
          gap={1}
          sx={{
            position: "absolute",
            right: "16px",
            top: "50%",
            transform: "translateY(-50%)",
          }}
        >
          {isEditing && (
            <Tooltip title={"close"}>
              <IconButton
                onClick={handleCancelEditing}
                sx={{ fontSize: "14px" }}
                // disabled={isChanged}
              >
                <SvgComponent icon={"close"} style={{ fill: "currentcolor" }} />
              </IconButton>
            </Tooltip>
          )}
          <IconButton
            sx={{
              backgroundColor: isEditing
                ? alpha(theme.palette.primary.main, 0.16)
                : "default",
              color: isEditing ? theme.palette.primary.main : "default",
            }}
            onClick={() => {
              if (isEditing) {
                handleSubmit();
              } else {
                handleEdit();
              }
            }}
            disabled={isEditing ? disableSave : false}
          >
            {isLoading && isEditing ? (
              <CircularProgress size={20} color="primary" />
            ) : (
              <SvgComponent
                icon={isEditing ? "check" : "edit"}
                style={{ fill: "currentcolor" }}
              />
            )}
          </IconButton>
        </Stack>
      </Paper>

      <Stack
        sx={{
          backgroundColor: "background.paper",
          height: "100%",
          flex: 1,
          borderRadius: "0px 0px 8px 8px",
          overflow: "hidden",
        }}
      >
        {!isEditing && defaultComponent}
        {isEditing && editComponent}
      </Stack>
    </Stack>
  );
};

const debounceText = debounce(
  async (name: string, checkFn: (name: string) => void) => {
    checkFn(name);
  },
  500
);

const Shunting = () => {
  const theme = useTheme();
  const { showToast } = useToast();
  const [initialLoad, setInitialLoad] = useState<boolean>(true);
  const [showDevices, setShowDevices] = useState<boolean>(false);
  const [ipInput, setIpInput] = useState<string>("");
  const [ipInputError, setIpInputError] = useState<string>("");
  const [isIpEditing, setIsIpEditing] = useState<boolean>(false);
  const [isSubscriberEditing, setIsSubscriberEditing] = useState<boolean>(
    false
  );
  const [isModalOpen2, setIsModalOpen2] = useState<boolean>(false);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [selectedIps, setSelectedIps] = useState<string[]>([]);
  const [selectedSubscribers, setSelectedSubscribers] = useState<
    ShuntingSubscriber[]
  >([]);
  const [isAllSub, setIsAllSub] = useState<boolean>(false);
  const { ref: loadMoreSubscribersRef, inView: subscribersInView } = useInView({
    threshold: 0.1,
  });
  const [apiFailed, setApiFailed] = useState<boolean>(false);
  const [subscriberSearchQuery, setSubscriberSearchQuery] = useState<string>(
    ""
  );
  const [isIpsChanged, setIsIpsChanged] = useState<boolean>(false);
  const [isSubChanged, setIsSubChanged] = useState<boolean>(false);
  const [chunkSize, setChunkSize] = useState<number>(15);
  const [
    debouncedSubscriberSearchQuery,
    setDebouncedSubscriberSearchQuery,
  ] = useState<string>("");
  const [mountedIndexes, setMountedIndexes] = useState<number[]>([]);

  useEffect(() => {
    setMountedIndexes([]);
    if (selectedSubscribers.length > 0) {
      selectedSubscribers.forEach((_, idx) => {
        setTimeout(() => {
          setMountedIndexes((prev) => [...prev, idx]);
        }, idx * 100); // 80ms stagger, adjust as needed
      });
    }
  }, [selectedSubscribers]);

  const {
    data: shuntingData,
    isLoading: shuntingDetailsLoading,
    isSuccess: isShuntingSuccess,
    refetch: refetchShunting,
    isError: shuntingError,
  } = useQuery({
    queryKey: ["shuntingDetails"],
    queryFn: shuntingDetails,
    retry: false,
  });

  const { mutate, isPending } = useMutation({
    mutationKey: ["updateShunting"],
    mutationFn: (payload: ShuntingPayload) => updateShunting(payload),
    onSuccess: (response) => {
      refetchShunting();
      refetchSubcribers();
      if (isIpEditing) {
        setIsIpEditing(false);
      }
      if (isSubscriberEditing) {
        setIsSubscriberEditing(false);
      }
      if (isModalOpen) {
        setIsModalOpen(false);
        setShowDevices(true);
      }
      if (isModalOpen2) {
        setIsModalOpen2(false);
      }
      if (showDevices) {
        setShowDevices(false);
      }
    },
    onError: (err: any) => {
      console.log(err);
      if(err.message === "Network Error"){
        showToast("Something went wrong", "error");
      }else if (err.response.data.message) {
        showToast(err.response.data.message, "error");
      } else {
        showToast("Something went wrong", "error");
      }
    },
  });

  const {
    data: subscribers,
    isLoading: isSubscribersLoading,
    isFetchingNextPage: fetchingNextSubscribers,
    hasNextPage: hasSubscribersNextPage,
    fetchNextPage: fetchSubscribersNextPage,
    isSuccess: isSubSuccess,
    refetch: refetchSubcribers,
    isError: isSubscribersError,
  } = useInfiniteQuery({
    queryKey: ["getShuntingSubscribers", debouncedSubscriberSearchQuery],
    queryFn: async ({ pageParam = 0 }) => {
      const response = await getSubscribers(
        chunkSize,
        Number(pageParam),
        debouncedSubscriberSearchQuery
      );
      return {
        allSubscribers: response.subscribers.all,
        selectedSubscribers: response.subscribers.selected,
        totalCount: response.length,
        selectAll: response.isSelectAll,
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

  useEffect(() => {
    const apiSelectedIps = shuntingData?.networks || [];
    const uiSelectedIps = selectedIps;

    const isDifferent =
      apiSelectedIps.length !== uiSelectedIps.length ||
      apiSelectedIps.some(
        (apiSub) => !uiSelectedIps.some((uiSub) => uiSub === apiSub)
      );
    setIsIpsChanged(isDifferent);
  }, [selectedIps]);

  useEffect(() => {
    const apiSelectedSubscribers =
      subscribers?.pages[0]?.selectedSubscribers || [];
    const uiSelectedSubscribers = selectedSubscribers;

    const isDifferent =
      apiSelectedSubscribers.length !== uiSelectedSubscribers.length ||
      apiSelectedSubscribers.some(
        (apiSub) =>
          !uiSelectedSubscribers.some(
            (uiSub) => uiSub.subscriberId === apiSub.subscriberId
          )
      );
    setIsSubChanged(isDifferent);
  }, [selectedSubscribers]);

  const allSubscribers =
    subscribers?.pages.flatMap((page) => page.allSubscribers) || [];

  useEffect(() => {
    if (subscribers) {
      if (initialLoad) {
        setSelectedSubscribers(subscribers?.pages[0].selectedSubscribers);
        setIsAllSub(subscribers.pages[0].selectAll);
      }
      setTimeout(() => {
        setInitialLoad(false);
      }, 100);
    }
  }, [subscribers]);

  useEffect(()=>{
    if(!isSubscriberEditing){
      handleSetSubscribers();
    }
  },[isSubscriberEditing])

  const handleSetSubscribers = useCallback(()=>{
    if(subscribers)
      setSelectedSubscribers(subscribers?.pages[0].selectedSubscribers);
  },[subscribers])

  useEffect(() => {
    if (subscribersInView && hasSubscribersNextPage) {
      fetchSubscribersNextPage();
    }
  }, [fetchSubscribersNextPage, subscribersInView, hasSubscribersNextPage]);

  // useEffect(() => {
  //   if (isAllSub) {
  //     const allSub = [...allSubscribers];
  //     setSelectedSubscribers(allSub);
  //   }
  // }, [isAllSub, allSubscribers]);

  useEffect(() => {
    if (isShuntingSuccess) {
      setSelectedIps(shuntingData.networks);
      setShowDevices(shuntingData.isGlobal);
    }
  }, [shuntingData]);

  const handleSelectAllSubscribers = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      setIsAllSub(true);
      const allSub = [...allSubscribers];
      setSelectedSubscribers(allSub);
    } else {
      setIsAllSub(false);
      setSelectedSubscribers([]);
    }
  };

  const isSubscriberSelected = (subscriberId: string) => {
    return selectedSubscribers.some(
      (s) => String(s.subscriberId) === String(subscriberId)
    );
  };

  const handleSubscriberSelect = (subscriber: ShuntingSubscriber) => {
    // Ensure we have a clean object with consistent IDs
    const normalizedSubscriber = {
      ...subscriber,
      id: subscriber.subscriberId,
      subscriberId: subscriber.subscriberId, // Ensure this field exists
    };

    // Check if already selected by ID
    const isAlreadySelected = selectedSubscribers.some(
      (s) =>
        String(s.subscriberId) === String(normalizedSubscriber.subscriberId)
    );

    let newSelectedSubscribers: ShuntingSubscriber[];

    if (isAlreadySelected) {
      // Deselect
      newSelectedSubscribers = selectedSubscribers.filter(
        (s) =>
          String(s.subscriberId) !== String(normalizedSubscriber.subscriberId)
      );
    } else {
      // Select
      newSelectedSubscribers = [...selectedSubscribers, normalizedSubscriber];
    }

    // Update subscribers
    setSelectedSubscribers(newSelectedSubscribers);
  };

  const getDifferencesForSub = useCallback(() => {
    const apiSelectedSubscribers =
      subscribers?.pages[0]?.selectedSubscribers || [];
    const uiSelectedSubscribers = selectedSubscribers;

    const attach = uiSelectedSubscribers
      .filter(
        (uiSub) =>
          !apiSelectedSubscribers.some(
            (apiSub) => apiSub.subscriberId === uiSub.subscriberId
          )
      )
      .map((sub) => sub.subscriberId);
    const detach = apiSelectedSubscribers
      .filter(
        (apiSub) =>
          !uiSelectedSubscribers.some(
            (uiSub) => uiSub.subscriberId === apiSub.subscriberId
          )
      )
      .map((sub) => sub.subscriberId);

    return { attach, detach };
  }, [subscribers, selectedSubscribers]);
  const getDifferencesForIps = () => {
    const apiSelectedIps = shuntingData?.networks || [];
    const uiSelectedIps = selectedIps;

    const attach = uiSelectedIps.filter(
      (uiSub) => !apiSelectedIps.some((apiSub) => apiSub === uiSub)
    );

    const detach = apiSelectedIps.filter(
      (apiSub) => !uiSelectedIps.some((uiSub) => uiSub === apiSub)
    );

    return { attach, detach };
  };

  const payload = useCallback(() => {
    let payload: ShuntingPayload = {
      networks: {
        attach: getDifferencesForIps().attach,
        detach: getDifferencesForIps().detach,
      },
      subscribers: {
        isSelectAll: isAllSub,
        attach: getDifferencesForSub().attach,
        detach: getDifferencesForSub().detach,
      },
    };
    return payload;
  }, [selectedIps, selectedSubscribers, showDevices]);

  const changeIp = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    // IPWITHMASK_OR_WITHOUTMASK
    const value = e.target.value;
    setIpInput(value);
    const isValid = new RegExp(IPPattrens.IPV4_OR_IPV6_WITH_SUBNET_REGEX).test(
      value
    );
    console.log(isValid);
    if (isValid) {
      setIpInputError("");
    } else {
      setIpInputError("Enter Valid IPV4 Address or IPV6 with Valid Subnet");
    }
  };

  const handleAddIp = () => {
    if (ipInput.trim() === "") return;
    // Create a new array to avoid reference issues
    const updatedIps = [...selectedIps, ipInput.trim()];
    // Update in this order: state, parent, localStorage
    setSelectedIps(updatedIps);
    // Clear the input field
    setIpInput("");
  };

  const handleRemoveIp = (ipToRemove: string) => {
    const updatedIps = selectedIps.filter((ip) => ip !== ipToRemove);

    setSelectedIps(updatedIps);
    localStorage.setItem("selectedIps", JSON.stringify(updatedIps));
  };

  const handleRemoveSelected = (subscriber: ShuntingSubscriber) => {
    const newSelectedSubscribers = selectedSubscribers.filter(
      (s) => s.subscriberId !== subscriber.subscriberId
    );

    // Update subscribers
    setSelectedSubscribers(newSelectedSubscribers);
  };

  // useEffect(() => {
  //   console.log("selectedSubscribers", selectedSubscribers.length);
  //   console.log("allSubscribers", subscribers?.pages[0].totalCount);
  //   const isAllSubscribersSelected =
  //     selectedSubscribers.length &&
  //     selectedSubscribers.length === subscribers?.pages[0].totalCount;
  //   if (isAllSubscribersSelected) {
  //     setIsAllSub(true);
  //   } else {
  //     setIsAllSub(false);
  //   }
  // }, [selectedSubscribers]);

  const handleSubmit = () => {
    const newPayload = payload();
    mutate(newPayload);
  };

  const handleShowDevices = (show: boolean) => {
    const newPayload = {
      networks: {
        attach: [],
        detach: [],
      },
      subscribers: {
        isSelectAll: false,
        attach: [],
        detach: [],
      },
      isGlobal: show,
    };
    mutate(newPayload);
  };

  const contentStyle = {
    paddingX: "12px",
    backgroundColor: "background.paper",
    height: "100%",
  };
  const handleRetry = useCallback(() => {
    setApiFailed(true);
    refetchShunting();
    refetchSubcribers();
  }, []);
  useEffect(() => {
    if (apiFailed && isSubSuccess && isShuntingSuccess) {
      setApiFailed(false);
    }
  }, [isShuntingSuccess, isSubSuccess]);

  return (apiFailed && !isShuntingSuccess) ||
    shuntingError ||
    (isSubscribersError && !isSubSuccess) ? (
    <SomethingWentWrong
      onRetry={handleRetry}
      isLoading={shuntingDetailsLoading || isSubscribersLoading}
    />
  ) : (
    <Main
      open={true}
      sx={{ display: "flex", flexDirection: "column", gap: "1px" }}
    >
      <Paper
        sx={{
          padding: "4px 24px ",
          borderRadius: "8px 8px 0px 0px",
          boxShadow: theme.customShadows.md,
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          zIndex: 1,
        }}
      >
        <Stack
          direction={"row"}
          alignItems={"center"}
          sx={{ padding: "4px 10px" }}
          gap={1}
        >
          <Box
            sx={{
              padding: "8px",
              borderRadius: "50%",
              backgroundColor: alpha(theme.palette.primary.main, 0.16),
              color: theme.palette.primary.main,
              display: "flex",
            }}
          >
            <SvgComponent icon={"folder"} style={{ fill: "currentcolor" }} />
          </Box>
          <Typography
            variant="h1"
            sx={{
              fontSize: "18px",
              fontWeight: 600,
              lineHeight: "30px",
              textTransform: "capitalize",
            }}
          >
            Shunting Policy
          </Typography>
        </Stack>
      </Paper>
      <Stack
        sx={{
          // backgroundColor: "background.paper",
          // padding: 1,
          height: "100%",
          overflowY: "auto",
        }}
      >
        <Box
          sx={{
            padding: 1,
            backgroundColor: "background.contentBgColor",
            height: "100%",
            flex: 1,
            overflowY: "auto",
          }}
        >
          <Stack flex={1} sx={{ height: "100%", overflowY: "auto" }}>
            <Paper
              sx={{
                boxShadow: "none",
                borderRadius: "4px",
                padding: "4px",
              }}
            >
              <FormControlLabel
                value={"Select All Traffic In this AIG"}
                label={"Select All Traffic In this AIG"}
                labelPlacement="start"
                control={
                  <Switch
                    color="primary"
                    checked={showDevices}
                    value={showDevices}
                    onChange={(e) => {
                      if (!showDevices) {
                        setIsModalOpen(true);
                      } else {
                        setIsModalOpen2(true);
                      }
                      // if (showDevices) {
                      //   handleSubmit();
                      // } else {
                      //   if (selectedIps.length || selectedSubscribers.length) {
                      //     setIsModalOpen(true);
                      //   } else {
                      //     setIsModalOpen2(true);
                      //     // setShowDevices(e.target.checked);
                      //   }
                      // }
                    }}
                  />
                }
              />
            </Paper>
            <Stack
              gap={1}
              flex={1}
              sx={{
                border: "5px solid",
                borderColor: "background.paper",
                borderRadius: "0px 0px 8px 8px",
                padding: "8px 12px",
                borderTopWidth: "0px",
                overflowY: "auto",
              }}
            >
              {showDevices ? (
                <Stack
                  padding={3}
                  sx={{
                    textAlign: "center",
                    backgroundColor: "background.paper",
                    color: "primary.main",
                  }}
                  alignItems={"center"}
                >
                  <SvgComponent icon="info" style={{ fill: "currentcolor" }} />
                  <Typography sx={{ color: "text.secondary" }}>
                    All traffic is selected for this AIG; IP/Subnet and
                    Subscriber settings are disabled —
                  </Typography>
                  <Typography sx={{ color: "text.secondary" }}>
                    toggle off to modify them.
                  </Typography>
                </Stack>
              ) : (
                <Fragment>
                  <Section
                    title="Subnet Address"
                    isChanged={isIpsChanged}
                    isEditing={isIpEditing}
                    setIsEditing={setIsIpEditing}
                    handleSubmit={handleSubmit}
                    disableSave={!isIpsChanged || isPending}
                    isLoading={isPending}
                    defaultComponent={
                      <Stack
                        gap={"1px"}
                        sx={{
                          // backgroundColor: "background.contentBgColor",
                          // border: `4px solid ${theme.palette.background.paper}`,
                          borderTopWidth: "0px",
                          // padding: "8px 12px",
                          gap: "1px",
                        }}
                      >
                        {shuntingDetailsLoading ? (
                          <Box
                            sx={{
                              width: "100%",
                              height: "100%",
                              display: "flex",
                              flexDirection: "column",
                              gap: "2px",
                              p: 2,
                            }}
                          >
                            <Skeleton
                              variant="text"
                              animation={"wave"}
                              sx={{ fontSize: "2rem" }}
                            />
                            <Skeleton
                              variant="text"
                              animation={"wave"}
                              sx={{ fontSize: "2rem" }}
                            />
                          </Box>
                        ) : selectedIps.length === 0 ? (
                          <Box sx={{ padding: 1 }}>
                            {" "}
                            <Typography>No IP Selected</Typography>
                          </Box>
                        ) : (
                          selectedIps.map((ip, index) => {
                            return (
                              <Paper
                                elevation={0}
                                key={index}
                                sx={{
                                  display: "flex",
                                  gap: 1,
                                  alignItems: "center",
                                  color: "primary.main",
                                  padding: "8px 16px",
                                  borderRadius: "8px",
                                }}
                              >
                                <SvgComponent
                                  icon={"apps"}
                                  style={{ fill: "currentcolor" }}
                                />
                                <Typography
                                  variant="h1"
                                  sx={{
                                    fontSize: "14px",
                                    color: "text.primary",
                                  }}
                                >
                                  {ip}
                                </Typography>
                              </Paper>
                            );
                          })
                        )}
                      </Stack>
                    }
                    editComponent={
                      <Stack
                        direction={"row"}
                        gap={"10px"}
                        sx={{
                          backgroundColor: "background.paper",
                          padding: "4px",
                        }}
                      >
                        <Stack
                          flex={1}
                          alignItems={"start"}
                          justifyContent={"start"}
                          sx={{
                            overflowY: "auto",
                            backgroundColor: "background.contentBgColor",
                            border: "5px solid #ffffff",
                            borderRadius: "8px",
                            padding: "16px",
                            maxHeight: "150px",
                          }}
                        >
                          <label>IP/Subnet</label>
                          <Paper
                            sx={{
                              display: "flex",
                              flexDirection: "column",
                              backgroundColor: "#f9fafb",
                              borderRadius: "8px",
                              width: "100%",
                              mt: 1,
                            }}
                            elevation={0}
                          >
                            <Box
                              sx={{
                                flex: 1,
                                display: "flex",
                                alignItems: "center",
                                p: 1,
                                backgroundColor: "#fff",
                                borderRadius: "6px",
                              }}
                            >
                              <FormControl
                                error={!!ipInputError}
                                sx={{ flex: 1 }}
                              >
                                <InputBase
                                  sx={{ flex: 1, ml: 1, fontSize: "14px" }}
                                  placeholder="192.168.1.0/24"
                                  value={ipInput}
                                  onChange={changeIp}
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                      handleAddIp();
                                    }
                                  }}
                                  error={!!ipInputError}
                                  fullWidth
                                />
                                <FormHelperText color="error">
                                  {ipInputError}
                                </FormHelperText>
                              </FormControl>
                              <Box>
                                <HeaderBtn
                                  icon="add"
                                  title="ADD"
                                  handleOnclick={handleAddIp}
                                  disabled={
                                    !!ipInputError || ipInput.length === 0
                                  }
                                />
                              </Box>
                            </Box>
                          </Paper>
                        </Stack>
                        <Stack flex={1}>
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
                              sx={{ p: 2, mb: "4px", height: "52px" }}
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
                                  sx={{ fontSize: "15px", fontWeight: "600" }}
                                >
                                  Selected IP/Subnet
                                </Typography>
                              </Stack>
                            </Paper>

                            <TransitionGroup
                              sx={{
                                flex: 1,
                                overflowY: "auto",
                                borderRadius: 2,
                                gap: "4px",
                              }}
                            >
                              {selectedIps.map((ip) => (
                                <Collapse key={ip}>
                                  <Paper
                                    sx={{
                                      height: "52px",
                                      p: 1,
                                      mb: "4px",
                                      display: "flex",
                                      alignItems: "center",
                                      boxShadow: theme.customShadows.sm,
                                    }}
                                    elevation={0}
                                  >
                                    <Box
                                      sx={{
                                        display: "flex",
                                        alignItems: "center",
                                        width: "100%",
                                      }}
                                    >
                                      <SvgComponent
                                        icon="apps"
                                        style={{ fill: "#717171" }}
                                      />
                                      <Typography
                                        variant="subtitle1"
                                        sx={{
                                          flex: 1,
                                          fontWeight: "medium",
                                          fontSize: "14px",
                                          color: "#717171",
                                          ml: 1,
                                          marginTop: "2px",
                                        }}
                                      >
                                        {ip}
                                      </Typography>
                                    </Box>
                                    <IconButton
                                      size="small"
                                      onClick={() => handleRemoveIp(ip)}
                                    >
                                      <SvgComponent
                                        icon="close"
                                        style={{ fill: "currentcolor" }}
                                      />
                                    </IconButton>
                                  </Paper>
                                </Collapse>
                              ))}
                            </TransitionGroup>
                          </Box>
                        </Stack>
                      </Stack>
                    }
                  />
                  <Stack sx={{ flex: 1, height: "100%", overflowY: "auto" }}>
                    <Section
                      title="Subscribers"
                      isEditing={isSubscriberEditing}
                      isChanged={isSubChanged}
                      setIsEditing={setIsSubscriberEditing}
                      handleSubmit={handleSubmit}
                      disableSave={!isSubChanged || isPending}
                      isLoading={isPending}
                      defaultComponent={
                        <Stack
                          sx={{
                            height: "100%",
                            gap: "1px",
                            overflowY: "auto",
                          }}
                        >
                          {shuntingDetailsLoading ? (
                            <Box
                              sx={{
                                width: "100%",
                                height: "100%",
                                display: "flex",
                                flexDirection: "column",
                                gap: "2px",
                                p: 2,
                              }}
                            >
                              <Skeleton
                                variant="text"
                                animation={"wave"}
                                sx={{ fontSize: "2rem" }}
                              />
                              <Skeleton
                                variant="text"
                                animation={"wave"}
                                sx={{ fontSize: "2rem" }}
                              />
                            </Box>
                          ) : selectedSubscribers.length === 0 ? (
                            <Box sx={{ padding: 1 }}>
                              <Typography>No Subscribers Selected</Typography>
                            </Box>
                          ) : (
                            <Virtuoso
                              style={{ height: "100%", width: "100%" }}
                              totalCount={selectedSubscribers.length}
                              itemContent={(index) => {
                                // Stagger delay: 60ms per item
                                const delay = index * 5.27;
                                // Animation state for each item
                                const sub = selectedSubscribers[index];
                                const isMounted = mountedIndexes.includes(
                                  index
                                );
                                return (
                                  <Grow
                                    easing={
                                      {
                                        // enter: "cubtic-bezier(0.4, 0, 0.2, 1)",
                                      }
                                    }
                                    in={isMounted}
                                    // timeout={{
                                    //   // enter: 1 + delay, // base duration + stagger
                                    //   // exit: 200,
                                    // }}
                                    {...(isMounted ? { timeout: 1000 } : {})}
                                    appear
                                    style={{
                                      transformOrigin: "0 0 0",
                                      // transitionTimingFunction: "cubic-bezier(0.4, 0, 0.2, 1)", // MUI default, or try 'ease-out'
                                      // transformOrigin: "center",
                                    }}
                                  >
                                    <Paper
                                      key={sub.id + sub.name}
                                      sx={{
                                        padding: 2,
                                        boxShadow: theme.customShadows.sm,
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 1,
                                        mb: 1,
                                      }}
                                    >
                                      <SvgComponent
                                        icon="apps"
                                        style={{
                                          fill: theme.palette.text.secondary,
                                        }}
                                      />
                                      <Typography
                                        variant="h1"
                                        sx={{
                                          fontSize: "16px",
                                          color: "text.primary",
                                        }}
                                      >
                                        {sub.subscriberId}:{" "}
                                        <Typography
                                          variant="h1"
                                          component={"span"}
                                          sx={{
                                            fontSize: "16px",
                                            color: "text.secondary",
                                          }}
                                        >
                                          {sub.name}
                                        </Typography>
                                      </Typography>
                                    </Paper>
                                  </Grow>
                                );
                              }}
                              // increaseViewportBy={200}
                              // overscan={200}
                              // components={{
                              //   Scroller: React.forwardRef<
                              //     HTMLDivElement,
                              //     React.HTMLAttributes<HTMLDivElement>
                              //   >((props, ref) => (
                              //     <div
                              //       {...props}
                              //       ref={ref}
                              //       style={{
                              //         ...props.style,
                              //         willChange: "transform",
                              //       }}
                              //     />
                              //   )),
                              // }}
                            />
                          )}
                        </Stack>
                      }
                      editComponent={
                        <Stack
                          direction={"row"}
                          gap={"10px"}
                          sx={{
                            ...contentStyle,
                            overflowY: "auto",
                            paddingBottom: "12px",
                          }}
                        >
                          <Stack
                            flex={1}
                            sx={{
                              overflowY: "auto",
                              width: "100%",
                              height: "100%",
                            }}
                          >
                            <Stack
                              sx={{
                                padding: "6px 16px",
                                borderRadius: "8px 8px 0 0",
                              }}
                              direction="row"
                              gap={1}
                              alignItems="center"
                            >
                              <CustomFormControlLabel
                                controlProps={{
                                  checked: isAllSub,
                                  indeterminate:
                                    Array.isArray(allSubscribers) &&
                                    selectedSubscribers.length > 0 &&
                                    selectedSubscribers.length <
                                      allSubscribers.length,
                                  onChange: handleSelectAllSubscribers,
                                }}
                                label={"Select All"}
                                labelPlacement="start"
                              />
                              <Box sx={{ flex: 1 }}>
                                <SearchInputs
                                  placeholder="Search by subscriber ID, Name, IP Address"
                                  value={subscriberSearchQuery}
                                  handleSearch={(e) => {
                                    const newValue = e.target.value;
                                    setSubscriberSearchQuery(newValue);
                                    debounceText(
                                      newValue,
                                      setDebouncedSubscriberSearchQuery
                                    );
                                  }}
                                  onClear={() => {
                                    setSubscriberSearchQuery("");
                                    setDebouncedSubscriberSearchQuery("");
                                  }}
                                />
                              </Box>
                            </Stack>
                            {isSubscribersLoading ? (
                              <Box
                                sx={{
                                  width: "100%",
                                  height: "100%",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                }}
                              >
                                <CircularProgress />
                              </Box>
                            ) : (
                              <Stack
                                sx={{
                                  flex: 1,
                                  gap: "4px",
                                  width: "100%",
                                  height: "100%",
                                  overflowY: "auto",
                                  backgroundColor: "background.contentBgColor",
                                  padding: "2px",
                                }}
                              >
                                {allSubscribers?.map((sub, index) => {
                                  return (
                                    <ButtonBase
                                      key={`${sub.id} - ${index}`}
                                      onClick={() => {
                                        if (isAllSub) return;
                                        handleSubscriberSelect(sub);
                                      }}
                                      sx={{ width: "100%" }}
                                    >
                                      <Paper
                                        sx={{
                                          width: "100%",
                                          p: 1,
                                          display: "flex",
                                          alignItems: "center",
                                          cursor: "pointer",
                                          boxShadow: theme.customShadows.sm,
                                        }}
                                      >
                                        <Box
                                          sx={{
                                            display: "flex",
                                            alignItems: "center",
                                            width: "100%",
                                          }}
                                        >
                                          <Stack
                                            direction={"row"}
                                            alignItems={"center"}
                                            gap={1}
                                            flex={1}
                                          >
                                            <Checkbox
                                              checked={isSubscriberSelected(
                                                sub.subscriberId
                                              )}
                                              onChange={() =>
                                                handleSubscriberSelect(sub)
                                              }
                                              disabled={isAllSub}
                                              sx={{ mr: 1 }}
                                              onClick={(e) =>
                                                e.stopPropagation()
                                              }
                                            />
                                            <Typography
                                              variant="h1"
                                              sx={{
                                                whiteSpace: "nowrap",
                                                color: "text.primary",
                                                fontSize: "14px",
                                                fontWeight: 500,
                                              }}
                                            >
                                              {sub.subscriberId || sub.id}:
                                              <Typography
                                                variant="h1"
                                                component={"span"}
                                                sx={{
                                                  ml: 1,
                                                  color: "text.secondary",
                                                  fontSize: "14px",
                                                  fontWeight: 500,
                                                }}
                                              >
                                                {sub.name}
                                              </Typography>
                                            </Typography>
                                          </Stack>
                                          <Box
                                            sx={{
                                              display: "flex",
                                              alignItems: "center",
                                              mr: 2,
                                            }}
                                          >
                                            <Typography
                                              sx={{
                                                mr: 1,
                                                fontSize: "14px",
                                                color: "text.secondary",
                                                fontWeight: 500,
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
                                                const count = sub.ipv4 ?? 0;
                                                return count < 10
                                                  ? count
                                                      .toString()
                                                      .padStart(2, "0")
                                                  : count;
                                              })()}
                                            </Typography>
                                          </Box>
                                          <Box
                                            sx={{
                                              display: "flex",
                                              alignItems: "center",
                                            }}
                                          >
                                            <Typography
                                              sx={{
                                                mr: 1,
                                                fontWeight: 500,
                                                fontSize: "14px",
                                                color: "text.secondary",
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
                                                const count = sub.ipv6 ?? 0;
                                                return count < 10
                                                  ? count
                                                      .toString()
                                                      .padStart(2, "0")
                                                  : count;
                                              })()}
                                            </Typography>
                                          </Box>
                                        </Box>
                                      </Paper>
                                    </ButtonBase>
                                  );
                                })}
                                {hasSubscribersNextPage && (
                                  <Box
                                    ref={loadMoreSubscribersRef}
                                    sx={{
                                      height: "50px",
                                      width: "100%",
                                      display: "flex",
                                      justifyContent: "center",
                                    }}
                                  >
                                    <CircularProgress />
                                    {/* {fetchingNextSubscribers && (
                                      <CircularProgress />
                                    )} */}
                                  </Box>
                                )}
                              </Stack>
                            )}
                          </Stack>
                          <Stack
                            flex={1}
                            sx={{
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
                                  sx={{ fontSize: "15px", fontWeight: "600" }}
                                >
                                  Selected Subscribers List
                                </Typography>
                                {Array.isArray(selectedSubscribers) &&
                                  selectedSubscribers.length > 0 && (
                                    <Typography
                                      variant="subtitle2"
                                      color="primary.main"
                                    >
                                      {selectedSubscribers.length} item(s)
                                    </Typography>
                                  )}
                              </Stack>
                            </Paper>
                            <Box
                              sx={{
                                flex: 1,
                                overflowY: "auto",
                                borderRadius: 2,
                                gap: "4px",
                              }}
                            >
                              {selectedSubscribers.map((subscriber) => (
                                <Paper
                                  key={
                                    subscriber.name + subscriber.subscriberId
                                  }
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
                                    sx={{
                                      display: "flex",
                                      alignItems: "center",
                                      width: "100%",
                                    }}
                                  >
                                    <SvgComponent
                                      icon="apps"
                                      style={{ fill: "#717171" }}
                                    />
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
                                      {subscriber.subscriberId || subscriber.id}
                                      :
                                    </Typography>
                                    <Typography
                                      variant="subtitle1"
                                      sx={{
                                        flex: 1,
                                        fontWeight: "medium",
                                        fontSize: "14px",
                                        color: "#717171",
                                        ml: 1,
                                      }}
                                    >
                                      {subscriber.name}
                                    </Typography>
                                  </Box>
                                  <IconButton
                                    size="small"
                                    onClick={() =>
                                      handleRemoveSelected(subscriber)
                                    }
                                    disabled={isAllSub}
                                  >
                                    <SvgComponent
                                      icon={"close"}
                                      style={{ fill: "currentcolor" }}
                                    />
                                  </IconButton>
                                </Paper>
                              ))}
                            </Box>
                          </Stack>
                        </Stack>
                      }
                    />
                  </Stack>
                </Fragment>
              )}
            </Stack>
          </Stack>
        </Box>
      </Stack>
      <CommonModal
        open={isModalOpen2}
        handleClose={() => {
          setIsModalOpen2(false);
        }}
        btntitle="Confirm"
        handleSave={() => handleShowDevices(false)}
      >
        <Stack
          sx={{
            padding: "30px 24px 12px 24px",
            gap: "12px",
          }}
        >
          <Typography
            variant="h1"
            sx={{
              fontSize: "18px",
              fontWeight: 600,
              lineHeight: "28px",
              color: "text.secondary",
              width: "496px",
            }}
          >
            Are You Sure You Want To DeSelect All Traffic In This AIG?
          </Typography>
          <Typography
            component={"span"}
            sx={{ fontSize: "16px", fontWeight: 500, color: "text.secondary" }}
          >
            This will revert to scoped traffic configuration.
            <Typography
              component={"span"}
              sx={{
                fontSize: "16px",
                color: "text.secondary",
                fontWeight: 600,
              }}
            >
              Subscriber-based and IP/Subnet rules will be re-enabled.
            </Typography>
          </Typography>
        </Stack>
      </CommonModal>
      <CommonModal
        open={isModalOpen}
        handleClose={() => {
          setIsModalOpen(false);
        }}
        btntitle="Confirm"
        handleSave={() => handleShowDevices(true)}
      >
        <Stack
          sx={{
            padding: "30px 24px 12px 24px",
            gap: "12px",
          }}
        >
          <Typography
            variant="h1"
            sx={{
              fontSize: "18px",
              fontWeight: 600,
              lineHeight: "28px",
              color: "text.secondary",
              width: "496px",
            }}
          >
            Are You Sure You Want To Select All Traffic In This AIG?
          </Typography>
          <Typography
            component={"span"}
            sx={{ fontSize: "16px", fontWeight: 500, color: "text.secondary" }}
          >
            This will apply the policy to all traffic associated with this AIG.
          </Typography>
        </Stack>
      </CommonModal>
    </Main>
  );
};

export default Shunting;
