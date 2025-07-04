import React, { useCallback, useEffect, useState } from "react";
import type { ChangeEvent } from "react";
import type { Payload, PlanPolicyList } from "./planPolicyInterface";
import {
  Box,
  Button,
  FormControl,
  FormHelperText,
  InputAdornment,
  MenuItem,
  Radio,
  Stack,
  TextField,
  Typography,
  useTheme,
} from "@mui/material";
import { useToast } from "../../components/snackBar/SnackBarComponent";
import { useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createPlanPolicy, isExist } from "./planPolicyService";
import HeaderBtn from "../../components/header/HeaderBtn";
import AccordianTab from "../../components/AccordiaonTab";
import PanelItem from "../../components/PanelItem";
import { inputWidth } from "../../utils/constants";
import CustomOutlinedInput from "../../components/OutlinedInput";
import { Pattern } from "../../utils/patternEnum";
import { debounce } from "lodash";

type Props = {
  onSuccess: (success: boolean) => void;
  plan?: PlanPolicyList | null;
};

const checkNameExistsDebounced = debounce(
  async (name: string, checkFn: (name: string) => void) => {
    checkFn(name);
  },
  500
);

const CreateOrEditPlanPolicy = ({ onSuccess, plan }: Props) => {
  const theme = useTheme();
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [value, setValue] = useState<number>(0);
  const [name, setName] = useState<string>("");
  const [errorName, setNameError] = useState<string>("");
  const [uploadSpeed, setUploadSpeed] = useState<string>("");
  const [uploadSpeedError, setUploadSpeedError] = useState<string>("");
  const [uploadSpeedUnits, setuploadSpeedUnits] = useState<string>("mbps");
  const [downloadSpeed, setDownloadSpeed] = useState<string>("");
  const [downloadSpeedError, setDownloadSpeedError] = useState<string>("");
  const [downloadSpeedUnits, setDownloadSpeedUnits] = useState<string>("mbps");
  const tabsArr = [
    { label: "Name", value: 0, selectCount: 0 },
    {
      label: "Set Bandwidth",
      value: 1,
      selectCount: 0,
    },
  ];

  useEffect(() => {
    if (plan) {
      setValue(1);
      setName(plan.name);
      setUploadSpeed(plan.uploadLimit.toString());
      setDownloadSpeed(plan.downloadLimit.toString());
      setuploadSpeedUnits(plan.uploadLimitType);
      setDownloadSpeedUnits(plan.downloadLimitType);
      setValue(1);
    }
  }, [plan]);

  const nameCheck = useCallback(
    async (name: string) => {
      const data: any = await queryClient.fetchQuery({
        queryKey: ["isProfileExist", name],
        queryFn: () => isExist(name),
      });
      if (data.result) {
        setNameError("Profile already exists");
      } else {
        isNameValid(name);
      }
    },
    [queryClient]
  );
  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };
  const handleSubmitName = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setValue(1);
  };
  const isNameValid = (newName: string) => {
    const nameRegex = new RegExp(Pattern.NAME);
    const isValid = nameRegex.test(newName);
    console.log("invoked");
    if (isValid) {
      if (newName.length < 4) {
        setNameError("minimum 4 characters required");
      } else {
        setNameError("");
      }
    } else {
      setNameError("Special characters not allowed except '_' , '-'");
    }
  };
  const handleNameChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const newName = event.target.value;
    setName(newName);
    isNameValid(newName);
    checkNameExistsDebounced(newName, nameCheck);
  };
  const validateSpeed = (speed: number, unit: string): string => {
    if (isNaN(speed) || speed < 0) return "Speed must be a positive number";
    if (unit === "kbps" && speed < 10) return "Minimum 10 kbps is required";
    if ((unit === "mbps" || unit === "gbps") && speed < 1)
      return "Minimum 1 Mbps or Gbps is required";
    return "";
  };
  const handleUploadSpeed = (
    e: ChangeEvent<HTMLInputElement>,
    type: "upload" | "download"
  ) => {
    const text = e.target.value;
    const num = Number(text);

    if (num < 0) {
      const errorMsg =
        type === "upload"
          ? validateSpeed(num, uploadSpeedUnits)
          : validateSpeed(num, downloadSpeedUnits);

      if (type === "upload") {
        setUploadSpeedError(errorMsg);
        setDownloadSpeedError(""); // Optional if synced
      } else {
        setDownloadSpeedError(errorMsg);
      }

      return; // Prevent setting the value in state
    }

    if (type === "upload") {
      setUploadSpeed(text);
      setDownloadSpeed(text); // If upload & download are synced
      setUploadSpeedError(validateSpeed(num, uploadSpeedUnits));
      setDownloadSpeedError(""); // Optional
    } else {
      setDownloadSpeed(text);
      setDownloadSpeedError(validateSpeed(num, downloadSpeedUnits));
    }
  };

  const handleUoloadUnitChange = (
    event: React.ChangeEvent<HTMLInputElement>,
    type: "upload" | "download"
  ) => {
    const text = event.target.value;
    if (type === "upload") {
      setuploadSpeedUnits(text);
      setDownloadSpeedUnits(text);
      setUploadSpeedError(validateSpeed(Number(uploadSpeed), text));
    } else {
      setDownloadSpeedUnits(text);
      setDownloadSpeedError(validateSpeed(Number(downloadSpeed), text));
    }
  };
  const handleBack = () => {
    setValue((prev) => (prev > 0 ? prev - 1 : 0));
  };
  const { mutate, isPending } = useMutation({
    mutationKey: ["createPlanPolicy"],
    mutationFn: ({ payload, isEdit }: { payload: Payload; isEdit?: boolean }) =>
      createPlanPolicy(payload, isEdit),
    onSuccess: (response: any) => {
      showToast(response.message, "success");
      onSuccess && onSuccess(true);
    },
    onError: (error: any) => {
      if (error.status === 500) {
        showToast("Internal server error", "error", 3000);
      } else {
        showToast(error.response.data.message, "error", 3000);
      }
    },
  });
  const handleSubmit = async () => {
    const payload: Payload = {
      name,
      uploadLimit: parseInt(uploadSpeed),
      uploadLimitType: uploadSpeedUnits,
      downloadLimit: parseInt(downloadSpeed),
      downloadLimitType: downloadSpeedUnits,
    };
    console.log(payload);
    mutate({ payload, isEdit: plan ? true : false });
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
          handleOnclick={handleSubmit}
          disabled={
            errorName.length > 0 ||
            name.length === 0 ||
            uploadSpeed.length === 0 ||
            downloadSpeed.length === 0 ||
            isPending ||
            !!uploadSpeedError ||
            !!downloadSpeedError
          }
          apiLoading={isPending}
        />
      </Box>
      <Box
        sx={{
          p: "16px",
          display: "flex",
          flexDirection: "column",
          height: "100%",
          width: "100%",
          // overflowY: "auto",
        }}
      >
        <AccordianTab
          value={value}
          handleTabChange={handleTabChange}
          tabs={tabsArr}
          color="primary.main"
        />
        <Box
          sx={{
            backgroundColor: "background.paper",
            padding: "12px",
            borderRadius: "8px",
            flex: 1,
            height: "100%",
            overflowY: "auto",
          }}
        >
          <PanelItem value={value} index={0}>
            <Box
              sx={{
                flex: 1,
                height: "100%",
                backgroundColor: "background.paper",
                borderRadius: "8px",
                p: "6px",
              }}
            >
              <Box
                sx={{
                  backgroundColor: "background.contentBgColor",
                  padding: "12px",
                }}
              >
                <form
                  noValidate
                  autoComplete="off"
                  style={{}}
                  onSubmit={handleSubmitName}
                >
                  <FormControl
                    sx={{ width: inputWidth, gap: "6px" }}
                    error={!!errorName}
                  >
                    <label
                      htmlFor="user-name"
                      style={{
                        width: "fit-content",
                        color: theme.palette.text.primary,
                        fontSize: "13px",
                        fontWeight: "500",
                        lineHeight: "20px",
                      }}
                    >
                      Enter Plan Policy Name
                    </label>
                    <CustomOutlinedInput
                      fullWidth
                      type={"text"}
                      placeholder="name"
                      value={name}
                      onChange={handleNameChange}
                      disabled={!!plan}
                      required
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
                            theme.palette.mode === "light"
                              ? "#D0D5DD"
                              : "#2D3843",
                          fontSize: "14px",
                          padding: "10px 14px",
                        },
                      }}
                    />
                    <FormHelperText id="outlined-name-helper-text">
                      {errorName}
                    </FormHelperText>
                  </FormControl>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "flex-end",
                      marginTop: "16px",
                    }}
                  >
                    <Button
                      type="submit"
                      variant="outlined"
                      color="primary"
                      disabled={errorName.length > 0 || name.length === 0}
                      //   startIcon={isPending ? <CircularProgress size={20} /> : null}
                    >
                      {/* {isPending ? "Loading..." : "Next"} */}
                      Next
                    </Button>
                  </Box>
                </form>
              </Box>
            </Box>
          </PanelItem>
          <PanelItem value={value} index={1}>
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                height: "100%",
                backgroundColor: "background.contentBgColor",
                padding: "12px 16px 0px 16px",
                gap: "8px",
              }}
            >
              <Box
                sx={{
                  // flex: 1,
                  display: "flex",
                  overflow: "hidden",
                  gap: "8px",
                  alignItems: "flex-start",
                }}
              >
                <Box
                  sx={{
                    width: "100%",
                    display: "flex",
                    gap: "16px",
                    height: "100%",
                  }}
                >
                  <Box
                    sx={{
                      flex: 1,
                      display: "flex",
                      flexDirection: "column",
                      gap: "40px",
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        // padding: "25px",
                        gap: "6px",
                      }}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                          backgroundColor: "background.paper",
                          padding: "16px",
                          borderRadius: "8px",
                        }}
                      >
                        <Box
                          sx={{
                            width: "24px",
                            height: "24px",
                            backgroundColor: "#979797",
                            borderRadius: "50%",
                            display: "grid",
                            placeItems: "center",
                          }}
                        >
                          <Box
                            sx={{
                              width: "12px",
                              height: "12px",
                              background: theme.palette.background.paper,
                              borderRadius: "50%",
                            }}
                          />
                        </Box>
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
                            }}
                          >
                            Configure bandwidth limit
                          </Typography>
                          <Typography
                            sx={{
                              fontSize: "12px",
                              fontWeight: 400,
                              lineHeight: "20px",
                              color: "text.secondary",
                            }}
                          >
                            Any policy created under this profile will
                            automatically apply to a{" "}
                            <Typography
                              component={"span"}
                              sx={{
                                color: "#475467",
                                fontSize: "14px",
                                fontWeight: 700,
                                lineHeight: "20px",
                              }}
                            >
                              leased line
                            </Typography>{" "}
                            connection.
                          </Typography>
                        </Box>
                      </Box>
                      <Box
                        sx={{
                          backgroundColor: "background.paper",
                        }}
                      >
                        <Box
                          sx={{
                            width: "60%",
                            display: "flex",
                            alignItems: "center",
                            gap: "26px",
                            padding: "16px",
                            borderRadius: "8px",
                          }}
                        >
                          <FormControl
                            sx={{ width: inputWidth, gap: "6px", flex: 1 }}
                            error={!!uploadSpeedError}
                          >
                            <label
                              htmlFor="user-name"
                              style={{
                                width: "fit-content",
                                color: theme.palette.text.primary,
                                fontSize: "13px",
                                fontWeight: "500",
                                lineHeight: "20px",
                              }}
                            >
                              Upload Speed
                            </label>
                            <CustomOutlinedInput
                              fullWidth
                              type={"number"}
                              placeholder="120"
                              value={uploadSpeed}
                              onChange={(e: any) =>
                                handleUploadSpeed(e, "upload")
                              }
                              required
                              sx={{
                                width: "100%",
                                borderRadius: "8px",
                                paddingRight: "0px",
                                "& .MuiInputBase-input": {
                                  boxShadow:
                                    "0px 1px 2px 0px rgba(16, 24, 40, 0.05)",
                                  borderRadius: "8px 0px 0px 8px",
                                  position: "relative",
                                  backgroundColor:
                                    theme.palette.background.paper,

                                  border: "1px solid",
                                  borderColor:
                                    theme.palette.mode === "light"
                                      ? "#D0D5DD"
                                      : "#2D3843",
                                  fontSize: "14px",
                                  padding: "10px 14px",
                                },
                              }}
                              endAdornment={
                                <InputAdornment
                                  position="end"
                                  sx={{ marginRight: 0, marginLeft: 0 }}
                                >
                                  <TextField
                                    select
                                    value={uploadSpeedUnits}
                                    onChange={(e: any) =>
                                      handleUoloadUnitChange(e, "upload")
                                    }
                                    variant="standard"
                                    sx={{
                                      "& .MuiInputBase-input": {
                                        fontSize: "14px",
                                        borderRadius: "0px 8px 8px 0px",
                                        padding: "8px 24px 8px 14px",
                                        borderLeftWidth: "0px",
                                        //   padding: "7px 0px 0px 14px",
                                      },
                                    }}
                                    className="units"
                                  >
                                    <MenuItem value="kbps">Kbps</MenuItem>
                                    <MenuItem value="mbps">Mbps</MenuItem>
                                    <MenuItem value="gbps">Gbps</MenuItem>
                                  </TextField>
                                </InputAdornment>
                              }
                            />
                            <FormHelperText id="outlined-name-helper-text">
                              {uploadSpeedError}
                            </FormHelperText>
                          </FormControl>
                          <FormControl
                            sx={{ width: inputWidth, gap: "6px", flex: 1 }}
                            error={!!downloadSpeedError}
                          >
                            <label
                              htmlFor="user-name"
                              style={{
                                width: "fit-content",
                                color: theme.palette.text.primary,
                                fontSize: "13px",
                                fontWeight: "500",
                                lineHeight: "20px",
                              }}
                            >
                              Download Speed
                            </label>
                            <CustomOutlinedInput
                              fullWidth
                              type={"number"}
                              placeholder="120"
                              value={downloadSpeed}
                              onChange={(e: any) =>
                                handleUploadSpeed(e, "download")
                              }
                              required
                              sx={{
                                width: "100%",
                                borderRadius: "8px",
                                paddingRight: "0px",
                                "& .MuiInputBase-input": {
                                  boxShadow:
                                    "0px 1px 2px 0px rgba(16, 24, 40, 0.05)",
                                  borderRadius: "8px 0px 0px 8px",
                                  position: "relative",
                                  backgroundColor:
                                    theme.palette.background.paper,

                                  border: "1px solid",
                                  borderColor:
                                    theme.palette.mode === "light"
                                      ? "#D0D5DD"
                                      : "#2D3843",
                                  fontSize: "14px",
                                  padding: "10px 14px",
                                },
                              }}
                              endAdornment={
                                <InputAdornment
                                  position="end"
                                  sx={{ marginRight: 0, marginLeft: 0 }}
                                >
                                  <TextField
                                    select
                                    value={downloadSpeedUnits}
                                    onChange={(e: any) =>
                                      handleUoloadUnitChange(e, "download")
                                    }
                                    variant="standard"
                                    sx={{
                                      "& .MuiInputBase-input": {
                                        fontSize: "14px",
                                        borderRadius: "0px 8px 8px 0px",
                                        padding: "8px 24px 8px 14px",
                                        borderLeftWidth: "0px",
                                        //   padding: "7px 0px 0px 14px",
                                      },
                                    }}
                                    className="units"
                                  >
                                    <MenuItem value="kbps">Kbps</MenuItem>
                                    <MenuItem value="mbps">Mbps</MenuItem>
                                    <MenuItem value="gbps">Gbps</MenuItem>
                                  </TextField>
                                </InputAdornment>
                              }
                            />
                            <FormHelperText>
                              {downloadSpeedError}
                            </FormHelperText>
                          </FormControl>
                        </Box>
                      </Box>
                    </Box>
                  </Box>
                </Box>
              </Box>
              <Stack
                direction={"row"}
                gap={"20px"}
                justifyContent={"end"}
                sx={{
                  paddingBottom: "12px",
                }}
              >
                <Button variant="outlined" onClick={handleBack}>
                  back
                </Button>
              </Stack>
            </Box>
          </PanelItem>
        </Box>
      </Box>
    </>
  );
};

export default CreateOrEditPlanPolicy;
