import React, { Fragment, useCallback, useEffect, useState } from "react";
import { Main } from "../../components/buttons/drawer/InnerDrawer";
import {
  Box,
  CircularProgress,
  Divider,
  Fade,
  Modal,
  Paper,
  Stack,
  Typography,
  useTheme,
} from "@mui/material";
import SvgComponent from "../../components/SvgComponent";
import HeaderBtn from "../../components/header/HeaderBtn";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  QueryClient,
  useQueryClient,
} from "@tanstack/react-query";
import {
  activateUpgrade,
  deleteUpgrade,
  getVersionData,
  multiUploadDpiUpgradeFiles,
} from "./dpiService";
import { useToast } from "../../components/snackBar/SnackBarComponent";
import type {
  getApiType,
  releasesTableType,
  version,
} from "./dpiUploadInterface";
import DragAndDropModal from "../../components/DragAndDropModal";
import { getFormattedDate } from "../../common/helper/helper";
import DotComponent from "../../components/DotComponent";
import NoUpgrades from "./NoUpgrades";
import SomethingWentWrong from "../../components/SomethingWentWrong";

const DpiUpgrade = () => {
  const theme = useTheme();
  const { showToast } = useToast();
  const [openModal, setOpenModal] = useState<boolean>(false);
  const [chunkSize, setChunkSize] = useState<number>(30);
  const [initialOffset, setInitialOffset] = useState<number>(0);
  const [isUpgradeFail, setIsUpgradeFailed] = useState<boolean>(false);
  const [apiFailed, setApiFailed] = useState<boolean>(false);
  const [isActivated, setIsActivated] = useState<boolean>(false);

  const keys = [
    {
      key: "addedApplications",
      label: "Added Applications",
    },
    {
      key: "addedCategories",
      label: "Added Categories",
    },
    {
      key: "deprecatedApplications",
      label: "Deprecated Applications",
    },
  ] as const;

  const currentVersion: Omit<version, "status"> = {
    version: "N/V",
    addedApplications: [],
    addedCategories: [],
    deprecatedApplications: [],
    createdAt: "2025-04-21T08:49:02.864Z",
    updatedAt: "2025-04-21T08:49:02.864Z",
  };
  const uploadedInitialData: version = {
    version: "",
    addedApplications: [],
    addedCategories: [],
    deprecatedApplications: [],
    createdAt: "2025-04-21T08:49:02.864Z",
    updatedAt: "2025-04-21T08:49:02.864Z",
    status: "RETRY",
  };
  const [data, setData] = useState<getApiType>({
    currentVersion: currentVersion,
    uploadedVersion: uploadedInitialData,
    releases: [],
    totalCount: 0,
  });
  const [realsesTableData, setReleasesTableData] = useState<
    releasesTableType[]
  >([]);
  const {
    data: originalData,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["getDPIUpgradeData", initialOffset, chunkSize],
    queryFn: () => getVersionData(initialOffset, chunkSize),
    retry: false,
    placeholderData: keepPreviousData,
    // initialData: {
    //   currentVersion: currentVersion,
    //   uploadedVersion: uploadedInitialData,
    //   releases: [],
    //   totalCount: 0,
    // },
  });
  useEffect(() => {
    if (originalData) {
      setData(originalData as getApiType);
      const tableData: releasesTableType[] = originalData.releases.map(
        (release, index) => {
          return {
            id: index,
            description: {
              addedApplications: release.addedApplications,
              addedCategories: release.addedCategories,
              deprecatedApplications: release.deprecatedApplications,
            },
            version: release.version,
            createdAt: release.createdAt,
          };
        }
      );
      setReleasesTableData(tableData);
    }
  }, [originalData]);

  useEffect(() => {
    if (data.uploadedVersion.status === "FAILED") {
      setIsUpgradeFailed(true);
    }
  }, [data.uploadedVersion.status]);

  const handleCloseUpgradeFailed = (
    event: Object,
    reason: "backdropClick" | "escapeKeyDown"
  ) => {
    if (reason) {
      return;
    } else {
      setIsUpgradeFailed(false);
    }
  };
  const { mutate: upgradeDelete, isPending: isDeleting } = useMutation({
    mutationKey: ["deleteUpgrade"],
    mutationFn: () => deleteUpgrade(),
    onSuccess: (response) => {
      setIsUpgradeFailed(false);
    },
    onError: (err: any) => {
      showToast(err.response.data.message || "Something went wrong", "error");
    },
  });
  const handleDeleteUpgrade = () => {
    upgradeDelete();
  };

  const handleSuccessFileUpload = (success: boolean) => {
    if (success) {
      refetch();
    }
  };
  const { mutate, isPending } = useMutation({
    mutationKey: ["activateUpgrade"],
    mutationFn: () => activateUpgrade(),
    onSuccess: async (response) => {
      if (response.message.toLowerCase().includes("successfully")) {
        setIsActivated(true);
        await refetch();
      }
    },
  });
  useEffect(() => {
    if (isActivated) {
      setTimeout(() => {
        setIsActivated(false);
      }, 5000);
    }
  }, [isActivated]);
  const handleAction = () => {
    mutate();
  };

  const renderTime = (date: string) => {
    return (
      <Box
        sx={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
        }}
      >
        <Typography
          sx={{
            color: "text.secondary",
            fontSize: "14px",
            fontWeight: "500",
            height: "fit-content",
          }}
        >
          {getFormattedDate(date)}
        </Typography>
      </Box>
    );
  };

  const handleUploadFile = () => {
    setOpenModal(true);
  };
  const handleCloseModal = () => {
    setOpenModal(false);
  };

  useEffect(() => {
    if (apiFailed && !isError) {
      setApiFailed(false);
    }
  }, [isError, apiFailed]);
  const handleRetry = useCallback(async () => {
    setApiFailed(true);
    await refetch();
  }, [isError]);
  const handleSuccesUpload = (success: boolean) => {
    if (success) {
      setOpenModal(false);
      refetch();
    }
  };
  return isError || apiFailed ? (
    <SomethingWentWrong onRetry={handleRetry} isLoading={isLoading} />
  ) : (
    <Main open={true}>
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          height: "100%",
          overflowY: "hidden",
        }}
      >
        <Paper
          elevation={0}
          sx={{
            padding: "10px 6px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
          }}
        >
          <Stack direction={"row"} gap={1.5} alignItems={"center"}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "6px",
                background: "rgba(0, 104, 122, 0.16)",
                color: "primary.main",
                width: "fit-content",
                padding: "5.5px",
                borderRadius: "50%",
              }}
            >
              <SvgComponent
                icon={"settings"}
                style={{ fill: "currentcolor" }}
              />
            </Box>
            <Typography
              variant="h1"
              sx={{
                fontSize: "18px",
                fontWeight: 600,
                lineHeight: "30px",
              }}
            >
              DPI Dynamic Upgrade/Overview
            </Typography>
          </Stack>
          {data.uploadedVersion &&
            !data.uploadedVersion?.status &&
            data.currentVersion.version && (
              <HeaderBtn
                buttonProps={{
                  size: "medium",
                }}
                title="upload file"
                icon="upload"
                handleOnclick={handleUploadFile}
              />
            )}
        </Paper>
        {isFetching ? (
          <Box
            sx={{
              width: "100%",
              height: "100%",
              display: "grid",
              placeItems: "center",
            }}
          >
            <CircularProgress />
          </Box>
        ) : (
          <Stack
            sx={{
              flex: 1,
              padding: "8px",
              height: "100%",
              overflowY: "auto",
              gap: "12px",
            }}
          >
            {Object.values(data.uploadedVersion.addedApplications).length ===
              0 &&
            data.currentVersion.addedApplications.length === 0 &&
            data.currentVersion.addedCategories.length === 0 &&
            data.currentVersion.deprecatedApplications.length === 0 ? (
              <Stack
                sx={{
                  borderRadius: "8px",
                  backgroundColor: theme.palette.background.paper,
                  flex: 1,
                  overflowY: "auto",
                }}
              >
                <Stack
                  direction={"row"}
                  alignItems={"center"}
                  gap={"10px"}
                  sx={{
                    padding: 2,
                  }}
                >
                  <DotComponent />
                  <Stack>
                    <Typography
                      variant="h1"
                      sx={{ fontSize: "16px", fontWeight: 600 }}
                    >
                      Current Version -{" "}
                      {data.currentVersion.version === ""
                        ? "N/V"
                        : data.currentVersion.version}
                    </Typography>
                  </Stack>
                </Stack>
                <Divider sx={{ width: "100%" }} />
                <Stack
                  sx={{
                    flex: 1,
                    height: "100%",
                    overflowY: "auto",
                    alignItems: "center",
                  }}
                >
                  <Stack
                    sx={{
                      flex: 1,
                      backgroundColor: theme.palette.background.paper,
                      justifyContent: "center",
                      alignItems: "center",
                      width: "370px",
                    }}
                  >
                    <NoUpgrades handleSuccess={handleSuccessFileUpload} />
                  </Stack>
                </Stack>
              </Stack>
            ) : (
              <Fragment>
                {data.uploadedVersion.version.length > 0 && (
                  <Stack
                    sx={{
                      borderRadius: "8px",
                      // overflowY: "auto",
                      gap: "12px",
                    }}
                  >
                    <Stack>
                      <Stack
                        direction={"row"}
                        alignItems={"center"}
                        gap={"10px"}
                        justifyContent={"space-between"}
                        sx={{
                          padding: 2,
                          backgroundColor: theme.palette.background.paper,
                        }}
                      >
                        <Stack
                          direction={"row"}
                          alignItems={"center"}
                          gap={"10px"}
                        >
                          <DotComponent />
                          <Stack>
                            <Typography
                              variant="h1"
                              sx={{ fontSize: "16px", fontWeight: 600 }}
                            >
                              Uploaded Version - {data.uploadedVersion.version}
                            </Typography>
                            <Typography
                              sx={{
                                color: "text.secondary",
                                fontSize: "12px",
                                fontWeight: "400",
                              }}
                            >
                              Version{" "}
                              <Typography
                                component={"span"}
                                sx={{ fontWeight: "700", fontSize: "12px" }}
                              >
                                {data.uploadedVersion.version}
                              </Typography>{" "}
                              has been successfully uploaded. Click{" "}
                              <Typography
                                component={"span"}
                                sx={{ fontWeight: "600", fontSize: "12px" }}
                              >
                                'Activate'
                              </Typography>
                              to apply it to the device. The changes included in
                              this version are listed below
                            </Typography>
                          </Stack>
                        </Stack>
                        <HeaderBtn
                          sx={{ borderWidth: "2px", borderRadius: "8px" }}
                          buttonProps={{
                            variant: "outlined",
                            color: data.uploadedVersion.status
                              .toLowerCase()
                              .includes("not activated")
                              ? "primary"
                              : "error",
                          }}
                          title={
                            data.uploadedVersion.status
                              .toLowerCase()
                              .includes("not activated")
                              ? "Activate"
                              : data.uploadedVersion.status
                          }
                          icon={
                            data.uploadedVersion.status
                              .toLowerCase()
                              .includes("not activated")
                              ? "taskAlt"
                              : "refresh"
                          }
                          handleOnclick={handleAction}
                        />
                      </Stack>
                      <Divider sx={{ width: "100%" }} />
                      <Box
                        sx={{
                          overflowY: "auto",
                          backgroundColor: "background.contentBgColor",
                          display: "grid",
                          gridTemplateColumns: "repeat(3,1fr)",
                          gap: "4px",
                          padding: "8px 12px",
                          border: "4px solid #fff",
                          borderTopWidth: "0px",
                          borderRadius: "0px 0px 8px 8px",
                        }}
                      >
                        {keys.map(({ key, label }) => {
                          const values = data?.uploadedVersion?.[key] || [];

                          if (!values.length) return null;

                          return (
                            <Box
                              key={key}
                              sx={{
                                display: "flex",
                                flexDirection: "column",
                                gap: "1px",
                              }}
                            >
                              <Paper
                                sx={{
                                  boxShadow: theme.customShadows.sm,
                                  padding: "10px 16px",
                                  borderRadius: "8px",
                                }}
                              >
                                <Typography
                                  sx={{
                                    fontSize: "14px",
                                    fontWeight: 600,
                                  }}
                                >
                                  {label}
                                </Typography>
                              </Paper>

                              {values.map((item, i) => (
                                <Paper
                                  key={i}
                                  sx={{
                                    boxShadow: theme.customShadows.sm,
                                    padding: "10px 16px",
                                    borderRadius: "8px",
                                  }}
                                >
                                  <Typography
                                    sx={{
                                      fontSize: "14px",
                                      fontWeight: 500,
                                      color: "text.secondary",
                                    }}
                                  >
                                    {item}
                                  </Typography>
                                </Paper>
                              ))}
                            </Box>
                          );
                        })}
                      </Box>
                    </Stack>
                    {data.currentVersion.addedApplications.length === 0 &&
                      data.currentVersion.addedCategories.length === 0 &&
                      data.currentVersion.deprecatedApplications.length ===
                        0 && (
                        <Stack
                          direction={"row"}
                          alignItems={"center"}
                          gap={"10px"}
                          sx={{
                            backgroundColor: theme.palette.background.paper,
                            padding: 2,
                          }}
                        >
                          <DotComponent />
                          <Stack>
                            <Typography
                              variant="h1"
                              sx={{ fontSize: "16px", fontWeight: 600 }}
                            >
                              Current Version -{" "}
                              {data.currentVersion.version === ""
                                ? "N/V"
                                : data.currentVersion.version}
                            </Typography>
                          </Stack>
                        </Stack>
                      )}
                  </Stack>
                )}
                {data.currentVersion.version.length > 0 && (
                  <Stack gap={"12px"} flex={1}>
                    {/* //current Version     */}
                    <Stack
                      sx={{
                        borderRadius: "8px",
                        backgroundColor: theme.palette.background.paper,
                        overflowY: "auto",
                      }}
                    >
                      <Stack
                        direction={"row"}
                        alignItems={"center"}
                        gap={"10px"}
                        justifyContent={"space-between"}
                        sx={{
                          padding: 2,
                        }}
                      >
                        <Stack
                          direction={"row"}
                          alignItems={"center"}
                          gap={"10px"}
                        >
                          <DotComponent />
                          <Stack>
                            <Typography
                              variant="h1"
                              sx={{ fontSize: "16px", fontWeight: 600 }}
                            >
                              Current Version - {data.currentVersion.version}
                            </Typography>
                            {data.currentVersion.updatedAt && (
                              <Typography
                                sx={{
                                  color: "text.secondary",
                                  fontSize: "12px",
                                  fontWeight: "400",
                                }}
                              >
                                Version{" "}
                                <Typography
                                  component={"span"}
                                  sx={{ fontWeight: "700", fontSize: "12px" }}
                                >
                                  {data.currentVersion.version}
                                </Typography>{" "}
                                Uploaded on{" "}
                                <Typography
                                  component={"span"}
                                  sx={{ fontWeight: "600", fontSize: "12px" }}
                                >
                                  {getFormattedDate(
                                    data.currentVersion.updatedAt.toString()
                                  )}
                                </Typography>
                              </Typography>
                            )}
                          </Stack>
                        </Stack>
                        {isActivated && (
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: "6px",
                              color: "primary.main",
                            }}
                          >
                            <SvgComponent
                              icon={"check"}
                              style={{ fill: "currentcolor" }}
                            />
                            <Typography
                              variant="h1"
                              sx={{
                                color: "currentcolor",
                                fontSize: "12px",
                                fontWeight: 600,
                                lineHeight: "20px",
                                textTransform: "uppercase",
                              }}
                            >
                              Activated Successfully
                            </Typography>
                          </Box>
                        )}
                      </Stack>
                      <Divider sx={{ width: "100%" }} />
                      <Box
                        sx={{
                          overflowY: "auto",
                          backgroundColor: "background.contentBgColor",
                          display: "grid",
                          gridTemplateColumns: "repeat(3,1fr)",
                          gap: "4px",
                          padding: "8px 12px",
                          border: "4px solid #fff",
                          borderTopWidth: "0px",
                          borderRadius: "0px 0px 8px 8px",
                        }}
                      >
                        {keys.map(({ key, label }) => {
                          const values = data?.currentVersion?.[key] || [];

                          if (!values.length) return null;

                          return (
                            <Box
                              key={key}
                              sx={{
                                display: "flex",
                                flexDirection: "column",
                                gap: "1px",
                              }}
                            >
                              <Paper
                                sx={{
                                  boxShadow: theme.customShadows.sm,
                                  padding: "10px 16px",
                                  borderRadius: "8px",
                                }}
                              >
                                <Typography
                                  sx={{
                                    fontSize: "14px",
                                    fontWeight: 600,
                                  }}
                                >
                                  {label}
                                </Typography>
                              </Paper>

                              {values.map((item, i) => (
                                <Paper
                                  key={i}
                                  sx={{
                                    boxShadow: theme.customShadows.sm,
                                    padding: "10px 16px",
                                    borderRadius: "8px",
                                  }}
                                >
                                  <Typography
                                    sx={{
                                      fontSize: "14px",
                                      fontWeight: 500,
                                      color: "text.secondary",
                                    }}
                                  >
                                    {item}
                                  </Typography>
                                </Paper>
                              ))}
                            </Box>
                          );
                        })}
                      </Box>
                    </Stack>
                    {/* // releases */}
                    {Realses()}
                  </Stack>
                )}
              </Fragment>
            )}
          </Stack>
        )}
      </Box>
      <DragAndDropModal
        openModal={openModal}
        handleCloseModal={handleCloseModal}
        handleSuccess={handleSuccesUpload}
        uploadFunction={multiUploadDpiUpgradeFiles}
      />
      <Modal
        aria-labelledby="spring-modal-title"
        aria-describedby="spring-modal-description"
        open={isUpgradeFail}
        onClose={handleCloseUpgradeFailed}
        closeAfterTransition
        slotProps={{
          backdrop: {
            TransitionComponent: Fade,
          },
        }}
      >
        <Fade in={isUpgradeFail}>
          <Box
            sx={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              bgcolor: "background.paper",
              display: "flex",
              flexDirection: "column",
              gap: "18px",
              borderRadius: "12px",
              width: "500px",
            }}
          >
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                gap: "18px",
                padding: "24px 24px 0px 24px",
                alignItems: "center",
              }}
            >
              <Typography
                id="spring-modal-title"
                sx={{
                  fontSize: "18px",
                  fontWeight: 500,
                }}
              >
                Action Failed -{" "}
                <Typography
                  component={"span"}
                  sx={{
                    fontSize: "18px",
                    fontWeight: 600,
                  }}
                >
                  Upload Required
                </Typography>
              </Typography>
              <Typography
                id="spring-modal-description"
                sx={{
                  color: "text.secondary",
                  fontWeight: 400,
                  fontSize: "14px",
                  textAlign: "center",
                }}
              >
                The upgrade activation failed after 2 attempts. To proceed, you
                need to{" "}
                <Typography
                  sx={{
                    color: "text.secondary",
                    fontWeight: 600,
                    fontSize: "14px",
                  }}
                  component={"span"}
                >
                  Delete
                </Typography>{" "}
                the current uploaded version and{" "}
                <Typography
                  component={"span"}
                  sx={{
                    color: "text.secondary",
                    fontWeight: 600,
                    fontSize: "14px",
                  }}
                >
                  Upload{" "}
                </Typography>
                a new file.
              </Typography>
            </Box>
            <Divider sx={{ width: "100%" }} />
            <Box
              sx={{
                display: "grid",
                placeItems: "center",
                paddingBottom: "12px",
              }}
            >
              <HeaderBtn
                buttonProps={{ size: "large" }}
                title="Delete"
                color={"error"}
                sx={{
                  borderRadius: "4px",
                  textTransform: "initial",
                }}
                apiLoading={isDeleting}
                handleOnclick={handleDeleteUpgrade}
              />
            </Box>
          </Box>
        </Fade>
      </Modal>
    </Main>
  );

  function Realses() {
    return (
      <Stack
        sx={{
          borderRadius: "8px",
          backgroundColor: theme.palette.background.paper,
          overflowY: "auto",
          flex: 1,
        }}
      >
        <Stack
          direction={"row"}
          alignItems={"center"}
          gap={"10px"}
          justifyContent={"space-between"}
          sx={{
            padding: 2,
          }}
        >
          <Stack direction={"row"} alignItems={"center"} gap={"10px"}>
            <SvgComponent
              icon={"schedule"}
              style={{ fill: theme.palette.text.secondary }}
            />
            <Typography>Releases</Typography>
          </Stack>
        </Stack>
        <Divider sx={{ width: "100%" }} />
        <Box
          sx={{
            flex: 1,
            overflowY: "auto",
            alignItems: "center",
            backgroundColor: "background.contentBgColor",
            gap: "4px",
            border: "4px solid #fff",
            borderTopWidth: "0px",
            borderRadius: "0px 0px 8px 8px",
            height: "100%",
          }}
        >
          <Stack
            sx={{
              padding: "3px 6px",
              gap: "2px",
            }}
          >
            <Paper
              sx={{
                display: "flex",
                alignItems: "center",
                padding: "10px 16px",
                borderRadius: "8px",
                boxShadow: theme.customShadows.sm,
                gap: "4px",
              }}
            >
              <Box sx={{ flex: 1 }}>
                <Typography>Version</Typography>
              </Box>
              <Box sx={{ flex: 3 }}>
                <Typography>Description</Typography>
              </Box>
              <Box sx={{ flex: 1 }}>
                <Typography>Upgrade Applied on</Typography>
              </Box>
            </Paper>
            {realsesTableData.map((row) => {
              return (
                <Paper
                  key={row.id}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    padding: "10px 16px",
                    borderRadius: "8px",
                    boxShadow: theme.customShadows.sm,
                    gap: "4px",
                  }}
                >
                  <Box sx={{ flex: 1 }}>
                    <Typography>{row.version}</Typography>
                  </Box>
                  <Box sx={{ flex: 3 }}>
                    <Stack
                      sx={{
                        flex: 1,
                        width: "100%",
                        whiteSpace: "balance",
                        // textWrap:'wrap'
                      }}
                    >
                      {keys.map(({ key, label }, index) => {
                        const values: string[] = row.description[key];
                        return (
                          <Stack
                            key={key + index}
                            direction={"row"}
                            gap={1}
                            sx={{
                              width: "100%",
                            }}
                          >
                            <Typography
                              sx={{
                                color: "text.secondary",
                                minWidth: "186px",
                                maxWidth: "186px",
                              }}
                            >
                              {label}
                            </Typography>
                            <Typography
                              sx={{
                                flex: 1,
                                whiteSpace: "collapse",
                                textWrap: "balance",
                                fontSize: "16px",
                                fontWeight: 500,
                                lineHeight: "29px",
                              }}
                            >
                              : {values.map((value) => value).join(", ")}
                            </Typography>
                          </Stack>
                        );
                      })}
                    </Stack>
                  </Box>
                  {row.createdAt && (
                    <Box sx={{ flex: 1 }}>{renderTime(row.createdAt)}</Box>
                  )}
                </Paper>
              );
            })}
          </Stack>
        </Box>
      </Stack>
    );
  }
};

export default DpiUpgrade;
