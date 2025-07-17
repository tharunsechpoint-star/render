import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  alpha,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Collapse,
  FormControl,
  FormControlLabel,
  FormHelperText,
  IconButton,
  Paper,
  Radio,
  Stack,
  Switch,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import React, {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import HeaderBtn from "../../components/header/HeaderBtn";
import AccordianTab from "../../components/AccordiaonTab";
import type {
  profileFile,
  profileFileObj,
  profilePayload,
} from "./profileInterface";
import PanelItem from "../../components/PanelItem";
import { inputWidth } from "../../utils/constants";
import { Pattern } from "../../utils/patternEnum";
import _ from "lodash";
import CustomOutlinedInput from "../../components/OutlinedInput";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createProfile, getFiles, isProfileExist } from "./profileService";
import SvgComponent from "../../components/SvgComponent";
import SearchInputs from "../../components/SearchInputs";
import AccordionDetailsView from "../../components/AccordionDetailsView";
import CustomFormControlLabel from "../../components/CustomFormControlLabel";
import { useToast } from "../../components/snackBar/SnackBarComponent";
import { useNavigate } from "react-router-dom";
import { TransitionGroup } from "react-transition-group";
import CustomAccordion from "../../components/CustomAccordion";
import DotComponent from "../../components/DotComponent";

type Props = {
  onSuccess?: (success: boolean) => void;
  profileName?: string;
  safeSearchEnabled?: boolean;
};

const checkNameExistsDebounced = _.debounce(
  async (name: string, checkFn: (name: string) => void) => {
    checkFn(name);
  },
  500
);

const CreateOrEditProfile = ({
  onSuccess,
  profileName,
  safeSearchEnabled,
}: Props) => {
  const { showToast } = useToast();
  const theme = useTheme();
  const queryClient = useQueryClient();
  const [value, setValue] = useState<number>(0);
  const [name, setName] = useState<string>("");
  const [nameError, setNameError] = useState<string>("");
  const [payload, setPayload] = useState<profilePayload>({
    name: "",
    fileNames: [],
    isSafeSearchEnabled: false,
  });
  const [selectedFiles, setSelectedFiles] = useState<
    Record<string, profileFile[]>
  >({});
  const [searchFiles, setSearchFiles] = useState<{ [key: string]: string }>({});
  const [searchSelectedFiles, setSearchSelectedFiles] = useState<{
    [key: string]: string;
  }>({});
  const [expandedAccordion, setExpandedAccordion] = useState<string | false>(
    false
  );
  const [selectedExpandedAccordion, setSelectedExpandedAccordion] = useState<
    string | false
  >(false);
  const [isSafeSearchEnabled, setIsSafeSearchEnabled] =
    useState<boolean>(false);

  const handleAccordionChange =
    (panel: string) => (event: React.SyntheticEvent, isExpanded: boolean) => {
      setExpandedAccordion(isExpanded ? panel : false);
    };

  const handleSelectedAccordionChange =
    (panel: string) => (event: React.SyntheticEvent, isExpanded: boolean) => {
      setSelectedExpandedAccordion(isExpanded ? panel : false);
    };
  const tabsArr = [
    { label: "Name", value: 0, selectCount: 0 },
    {
      label: "URL File",
      value: 1,
      selectCount: 0,
    },
  ];

  useEffect(() => {
    if (profileName || safeSearchEnabled) {
      setValue(1);
      setName(profileName as string);
      setIsSafeSearchEnabled(!!safeSearchEnabled);
    }
    console.log(safeSearchEnabled);
  }, [profileName, safeSearchEnabled]);

  const handleBack = () => {
    setValue((prev) => (prev > 0 ? prev - 1 : 0));
  };
  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
    if (name.length > 0) {
      setPayload((prev) => {
        return {
          ...prev,
          name,
        };
      });
    }
  };

  // Function to check if the profile exists
  const checkNameExists = useCallback(
    async (name: string) => {
      const { data, message } = await queryClient.fetchQuery({
        queryKey: ["isProfileExist", name],
        queryFn: () => isProfileExist(name),
      });
      if (data.isExists) {
        setNameError("Profile already exists");
      } else {
        isNameValid(name);
      }
    },
    [queryClient]
  );

  const isNameValid = (newName: string) => {
    const nameRegex = new RegExp(Pattern.NAME);
    const isValid = nameRegex.test(newName);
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
  const handleSubmit = () => {
    const payload: profilePayload = {
      name,
      fileNames: Object.values(selectedFiles).flatMap(
        (fileArray) => fileArray?.map((file) => file.name) ?? []
      ),
      isSafeSearchEnabled,
    };
    const isEdit = !!profileName;
    mutate({ payload, isEdit });
  };

  const handleSubmitName = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!nameError) {
      setValue(1);
      setPayload((prev) => {
        return {
          ...prev,
          name,
        };
      });
    }
  };
  const handleNameChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const newName = event.target.value;
    setName(newName);
    isNameValid(newName);
    checkNameExistsDebounced(newName, checkNameExists);
  };

  const {
    data: files = { all: [], selected: [] },
    isLoading: filesLoading,
    isError,
  } = useQuery<
    {
      data: { all: profileFileObj[]; selected: profileFileObj[] };
      message: string;
    },
    Error,
    { all: profileFileObj[]; selected: profileFileObj[] }
  >({
    queryKey: ["getFiles", profileName],
    queryFn: () => getFiles(profileName),
    select: (response) => response.data,
    retry: 0,
  });

  useEffect(() => {
    const selectedDataFiles: profileFileObj[] = files.selected || [];
    if (selectedDataFiles.length > 0) {
      const formattedData: Record<string, profileFile[]> = {};
      selectedDataFiles.forEach((category) => {
        formattedData[category.fileType] = category.files;
      });
      setSelectedFiles(formattedData);
    }
  }, [profileName, files]);

  const { mutate, isPending } = useMutation({
    mutationKey: ["createProfile"],
    mutationFn: ({
      payload,
      isEdit,
    }: {
      payload: profilePayload;
      isEdit?: boolean;
    }) => createProfile(payload, isEdit),
    onSuccess: (response: any) => {
      showToast(response.message || "Profile created successfully", "success");
      onSuccess && onSuccess(true);
    },
    onError: (err: any) => {
      showToast(err.response.data.message || "Something went wrong", "error");
    },
  });

  const allFiles = files.all;

  // const filteredHashDeny = useMemo(() => {
  //   const deniedFiles = allFiles.find(
  //     (item) => item.fileType === "hashed_deny"
  //   );
  //   if (!deniedFiles) return [];
  //   return deniedFiles?.files.filter((file) =>
  //     file.name.toLowerCase().includes(searchFiles.toLowerCase())
  //   );
  // }, [allFiles, searchFiles]);

  const filteredFiles = useMemo(() => {
    return allFiles.map(({ fileType, files }) => ({
      fileType,
      files: files.filter((file) =>
        file.name
          .toLowerCase()
          .includes((searchFiles[fileType] || "").toLowerCase())
      ),
    }));
  }, [allFiles, searchFiles]);

  const handleFileSelect = (category: string, file: profileFile) => {
    setSelectedFiles((prev) => {
      const isSelected = prev[category]?.includes(file);
      const updatedFiles = isSelected
        ? prev[category].filter((f) => f.id !== file.id) // Remove file
        : [...(prev[category] || []), file]; // Add file

      // If the updated array is empty, remove the category key
      const newState = { ...prev };
      if (updatedFiles.length > 0) {
        newState[category] = updatedFiles;
      } else {
        delete newState[category]; // ❌ Remove the category if no files remain
      }

      return newState;
    });
  };

  const handleSelectAll = (category: string, files: profileFile[]) => {
    setSelectedFiles((prev) => {
      const allSelected = prev[category]?.length === files.length;

      // If deselecting all, remove the category key completely
      if (allSelected) {
        const newState = { ...prev };
        delete newState[category];
        return newState;
      }

      return {
        ...prev,
        [category]: [...files], // Keep the full profileFile objects
      };
    });
  };
  const handleRemoveAllFilesInCategory = (category: string) => {
    setSelectedFiles((prev) => {
      const newState = { ...prev };
      delete newState[category];
      return newState;
    });
  };

  // const filteredSelectedHashDeny = useMemo(() => {
  //   return (selectedFiles["hashed_deny"] || []).filter((file) =>
  //     file.toLowerCase().includes(searchSelectedFiles.toLowerCase())
  //   );
  // }, [selectedFiles, searchSelectedFiles]);
  const filteredSelectedFiles = useMemo(() => {
    return Object.entries(selectedFiles).map(([fileType, files]) => ({
      fileType,
      files: files.filter((file) =>
        file.name
          .toLowerCase()
          .includes((searchSelectedFiles[fileType] || "").toLowerCase())
      ),
    }));
  }, [selectedFiles, searchSelectedFiles]);

  const enableSave =
    Object.values(selectedFiles).some((fileIds) => fileIds.length > 0) &&
    name.length > 0 &&
    !nameError;

  const belowLarge = useMediaQuery(theme.breakpoints.down("lg"));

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
          disabled={!enableSave || isPending}
          apiLoading={isPending}
        />
      </Box>
      <Box
        sx={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Box
          sx={{
            width: "100%",
            padding: "10px 24px 0px 24px",
          }}
        >
          <AccordianTab
            value={value}
            handleTabChange={handleTabChange}
            tabs={tabsArr}
            color="primary.main"
          />
        </Box>
        <Box
          sx={{
            width: "100%",
            padding: "0px 12px 10px 12px",
            backgroundColor: "background.contentBgColor",
            height: "100%",
            overflowY: "hidden",
          }}
        >
          <Box
            sx={{
              padding: "12px",
              backgroundColor: "#fff",
              borderRadius: "8px",
              width: "100%",
              height: "100%",
            }}
          >
            <PanelItem index={0} value={value}>
              <Box
                sx={{
                  backgroundColor: "background.bgColor",
                  width: "100%",
                  padding: "8px",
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
                    error={!!nameError}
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
                      Enter Profile Name
                    </label>
                    <CustomOutlinedInput
                      fullWidth
                      type={"text"}
                      placeholder="name"
                      value={name}
                      onChange={handleNameChange}
                      required
                      disabled={!!profileName}
                    />
                    <FormHelperText id="outlined-name-helper-text">
                      {nameError}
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
                      disabled={nameError.length > 0 || name.length === 0}
                      //   startIcon={isPending ? <CircularProgress size={20} /> : null}
                    >
                      {/* {isPending ? "Loading..." : "Next"} */}
                      Next
                    </Button>
                  </Box>
                </form>
              </Box>
            </PanelItem>
            <PanelItem value={value} index={1}>
              <Box
                sx={{
                  backgroundColor: "background.bgColor",
                  width: "100%",
                  padding: "8px",
                  height: "100%",
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "8px",
                    // backgroundColor: "#fff",
                    // padding: "16px",
                    borderRadius: "8px",
                    height: "100%",
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: "4px",
                      backgroundColor: "#fff",
                      padding: "16px",
                      justifyContent: "space-between",
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                      }}
                    >
                      <DotComponent />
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
                          Select Files
                        </Typography>
                        <Typography
                          sx={{
                            fontSize: "12px",
                            fontWeight: 400,
                            lineHeight: "20px",
                            color: "text.secondary",
                          }}
                        >
                          Select one file from the appropriate category to
                          configure the profile based on your network policy
                          needs.
                        </Typography>
                      </Box>
                    </Box>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={isSafeSearchEnabled}
                          onChange={(e) =>
                            setIsSafeSearchEnabled(e.target.checked)
                          }
                        />
                      }
                      label="Enable DNS Safe Search"
                      labelPlacement="start"
                    />
                  </Box>
                  <Box
                    sx={{
                      flex: 1,
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      // gridTemplateRows: "min-content",
                      gridColumnGap: "4px",
                      gridRowGap: "2px",
                      overflowY: "auto",
                      //   backgroundColor: "white",
                    }}
                  >
                    <Box
                      sx={{
                        flex: 1,
                        borderRadius: "0px 0px 16px 16px",
                        backgroundColor: theme.palette.background.bgColor,
                        border: "4px solid #fff",
                        borderColor: "background.paper",
                        borderTopWidth: "0px",
                        overflowY: "auto",
                        height: "100%",
                      }}
                    >
                      {isError && <Typography>No Data</Typography>}
                      {filesLoading && !isError ? (
                        <Box
                          sx={{
                            height: "100%",
                            width: "100%",
                            display: "grid",
                            placeItems: "center",
                          }}
                        >
                          <CircularProgress />
                        </Box>
                      ) : (
                        <Box
                          sx={{
                            width: "100%",
                            height: "100%",
                            display: "flex",
                            flexDirection: "column",
                            gap: "1px",
                            padding: "4px 6px",
                            overflowY: "auto",
                            scrollbarWidth: "none",
                          }}
                          key={"All Categories"}
                        >
                          {filteredFiles.map(({ fileType, files }) => {
                            const isAllSelected =
                              selectedFiles[fileType]?.length === files.length;
                            const isIndeterminate =
                              selectedFiles[fileType]?.length > 0 &&
                              !isAllSelected;
                            return (
                              <CustomAccordion
                                key={fileType}
                                expanded={expandedAccordion === fileType}
                                onChange={handleAccordionChange(fileType)}
                                accordionSummary={
                                  <Box
                                    sx={{
                                      width: "100%",
                                      display: "flex",
                                      alignItems: "center",
                                      justifyContent: "space-between",
                                    }}
                                  >
                                    <Box
                                      sx={{
                                        width: "100%",
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "18px",
                                        flex: 1,
                                      }}
                                    >
                                      <Box
                                        sx={{
                                          display: "flex",
                                          alignItems: "center",
                                          gap: "8px",
                                        }}
                                      >
                                        <SvgComponent
                                          icon="apps"
                                          style={{
                                            fill: theme.palette.primary.main,
                                          }}
                                        />
                                        <Typography>{fileType}</Typography>
                                      </Box>
                                      <Typography
                                        variant="h1"
                                        sx={{
                                          fontSize: "12px",
                                          fontWeight: 500,
                                          color: "text.secondary",
                                        }}
                                      >
                                        {files.length} Files
                                      </Typography>
                                    </Box>
                                    <SvgComponent
                                      icon="ExpandMore"
                                      style={{
                                        fill: theme.palette.primary.main,
                                      }}
                                    />
                                  </Box>
                                }
                                accordionDetails={
                                  <Box
                                    sx={{
                                      display: "flex",
                                      flexDirection: "column",
                                      gap: "2px",
                                      border: "4px solid #fff",
                                      backgroundColor: "#fff",
                                      maxHeight: belowLarge ? "120px" : "320px",
                                      overflowY: "auto",
                                      scrollbarWidth: "none",
                                    }}
                                  >
                                    <Box
                                      sx={{
                                        display: "flex",
                                        alignItems: "center",
                                        padding: "0px 8px 2px 16px",
                                        gap: "6px",
                                      }}
                                    >
                                      <CustomFormControlLabel
                                        label={"Select All"}
                                        controlProps={{
                                          checked: isAllSelected,
                                          indeterminate: isIndeterminate,
                                        }}
                                        onChange={(e) =>
                                          handleSelectAll(fileType, files)
                                        }
                                      />
                                      <Box sx={{ flex: 1 }}>
                                        <SearchInputs
                                          placeholder="Search"
                                          value={searchFiles[fileType] || ""}
                                          colorBlue
                                          handleSearch={(
                                            e: React.ChangeEvent<HTMLInputElement>
                                          ) =>
                                            setSearchFiles((prev) => ({
                                              ...prev,
                                              [fileType]: e.target.value,
                                            }))
                                          }
                                          onClear={() =>
                                            setSearchFiles((prev) => ({
                                              ...prev,
                                              [fileType]: "",
                                            }))
                                          }
                                        />
                                      </Box>
                                    </Box>
                                    <TransitionGroup
                                      style={{
                                        display: "flex",
                                        flexDirection: "column",
                                        gap: "2px",
                                      }}
                                    >
                                      {files.map((file) => {
                                        const isChecked =
                                          selectedFiles[fileType]
                                            ?.map((f) => f.name)
                                            ?.includes(file.name) || false;
                                        return (
                                          <Collapse key={file.id}>
                                            <Box
                                              key={file.id}
                                              sx={{
                                                borderRadius: "4px",
                                                "&:hover": {
                                                  color: "primary.main",
                                                  backgroundColor: alpha(
                                                    theme.palette.primary.light,
                                                    0.16
                                                  ),
                                                },
                                                color: isChecked
                                                  ? "primary.main"
                                                  : "text.secondary",
                                                backgroundColor: isChecked
                                                  ? alpha(
                                                      theme.palette.primary
                                                        .light,
                                                      0.16
                                                    )
                                                  : "transparent",
                                                padding: "8px 16px",
                                                fontWeight: "500",
                                                fontSize: "15px",
                                                cursor: "pointer",
                                                display: "flex",
                                                alignItems: "center",
                                                gap: "8px",
                                              }}
                                              onClick={() =>
                                                handleFileSelect(fileType, file)
                                              }
                                            >
                                              <Checkbox
                                                checked={isChecked}
                                                onChange={() =>
                                                  handleFileSelect(
                                                    fileType,
                                                    file
                                                  )
                                                }
                                                onClick={(e) =>
                                                  e.stopPropagation()
                                                }
                                                sx={{
                                                  "&.MuiCheckbox-root": {
                                                    padding: "0px",
                                                  },
                                                }}
                                              />
                                              <Box
                                                sx={{
                                                  display: "flex",
                                                  gap: { xs: 4, sm: 6, md: 8 },
                                                  alignItems: "center",
                                                  width: "100%",
                                                  justifyContent:
                                                    "space-between",
                                                  maxWidth: "90%",
                                                }}
                                              >
                                                <Typography
                                                  sx={{
                                                    fontSize: {
                                                      xs: "13px",
                                                      sm: "14px",
                                                    },
                                                    fontWeight: 600,
                                                    lineHeight: "20px",
                                                    color: "currentcolor",
                                                    flexShrink: 0,
                                                    minWidth: {
                                                      xs: "200px",
                                                      sm: "300px",
                                                      md: "400px",
                                                    },
                                                    overflow: "hidden",
                                                    textOverflow: "ellipsis",
                                                    whiteSpace: "nowrap",
                                                  }}
                                                >
                                                  {file.name}
                                                </Typography>
                                                <Typography
                                                  sx={{
                                                    fontFamily: "Inter",
                                                    fontWeight: 600,
                                                    fontStyle: "italic",
                                                    fontSize: "14px",
                                                    lineHeight: "20px",
                                                    letterSpacing: "0%",
                                                    verticalAlign: "middle",
                                                    textTransform: "capitalize",
                                                    color: "currentcolor",
                                                    whiteSpace: "nowrap",
                                                  }}
                                                >
                                                  {file.fileType}
                                                </Typography>
                                              </Box>
                                            </Box>
                                          </Collapse>
                                        );
                                      })}
                                    </TransitionGroup>
                                  </Box>
                                }
                              />
                            );
                          })}
                        </Box>
                      )}
                    </Box>
                    <Box
                      sx={{
                        flex: 1,
                        display: "flex",
                        flexDirection: "column",
                        boxShadow: theme.customShadows.sm,
                        paddingBottom: "18px",
                        overflowY: "auto",
                        height: "100%",
                      }}
                    >
                      <Paper
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          justifyItems: "center",
                          padding: "10px 16px",
                          borderRadius: "8px 8px 0px 0px",
                          borderBottom: "1px solid green",
                          borderColor: theme.palette.divider,
                        }}
                      >
                        <Stack
                          direction={"row"}
                          gap={"8px"}
                          alignItems={"center"}
                          sx={{ color: "text.secondary" }}
                        >
                          <SvgComponent
                            icon="devices"
                            style={{ fill: "currentcolor" }}
                          />
                          <Typography
                            sx={{
                              flex: 1,
                              fontFamily: "Montserrat",
                              fontWeight: 600,
                              fontSize: "13px",
                              color: "text.secondary",
                            }}
                          >
                            Selected Files
                          </Typography>
                        </Stack>
                        <Stack
                          direction={"row"}
                          gap={"8px"}
                          alignItems={"center"}
                          sx={{
                            visibility:
                              Object.values(selectedFiles).length > 0
                                ? "visible"
                                : "hidden",
                          }}
                        >
                          <Typography
                            sx={{
                              fontSize: "13px",
                              color: "text.primary",
                            }}
                          >
                            {Object.values(selectedFiles).length} item
                          </Typography>
                          <IconButton
                            onClick={() => {
                              setSelectedFiles({});
                            }}
                          >
                            <SvgComponent
                              icon="close"
                              style={{ fill: "currentColor" }}
                            />
                          </IconButton>
                        </Stack>
                      </Paper>
                      <Box
                        sx={{
                          flex: 1,
                          borderRadius: "0px 0px 16px 16px",
                          backgroundColor: theme.palette.background.bgColor,
                          border: "4px solid #fff",
                          borderColor: "background.paper",
                          borderTopWidth: "0px",
                          overflowY: "auto",
                          height: "100%",
                          scrollbarWidth: "none",
                        }}
                      >
                        <TransitionGroup
                          style={{
                            width: "100%",
                            display: "grid",
                            gridTemplateColumns: "1fr",
                            gridAutoRows: "min-content",
                            gap: "4px",
                            padding: "4px 6px",
                            overflowY: "auto",
                          }}
                        >
                          {filteredSelectedFiles &&
                            filteredSelectedFiles.map(({ fileType, files }) => {
                              return (
                                <Collapse key={fileType}>
                                  <CustomAccordion
                                    expanded={
                                      selectedExpandedAccordion === fileType
                                    }
                                    onChange={handleSelectedAccordionChange(
                                      fileType
                                    )}
                                    accordionSx={{
                                      borderRadius: "8px",
                                      overflow: "hidden",
                                    }}
                                    summarySx={{ borderRadius: "8px" }}
                                    detailsSx={{
                                      borderRadius: "0px 0px 8px 8px",
                                      overflow: "hidden",
                                    }}
                                    accordionSummary={
                                      <Box
                                        sx={{
                                          width: "100%",
                                          display: "flex",
                                          alignItems: "center",
                                          gap: "8px",
                                          // justifyContent:'space-between'
                                        }}
                                      >
                                        <Box
                                          sx={{
                                            flex: 1,
                                            display: "flex",
                                            alignItems: "center",
                                            gap: "8px",
                                          }}
                                        >
                                          <SvgComponent
                                            icon={"apps"}
                                            style={{
                                              fill: theme.palette.primary.light,
                                            }}
                                          />
                                          <Typography
                                            variant="h1"
                                            sx={{
                                              fontSize: "14px",
                                              fontWeight: 600,
                                              color: "text.secondary",
                                            }}
                                          >
                                            {fileType}
                                          </Typography>
                                        </Box>
                                        <Box
                                          sx={{
                                            display: "flex",
                                            alignItems: "center",
                                            gap: "8px",
                                            color: "text.secondary",
                                          }}
                                        >
                                          <Typography
                                            variant="h1"
                                            sx={{
                                              color: "text.secondary",
                                              fontWeight: 500,
                                              fontSize: "12px",
                                            }}
                                          >
                                            {files.length} Files
                                          </Typography>
                                          <SvgComponent
                                            icon="keyboard_arrow_down"
                                            style={{ fill: "currentcolor" }}
                                          />
                                        </Box>
                                      </Box>
                                    }
                                    accordionDetails={
                                      <Box
                                        sx={{
                                          display: "flex",
                                          flexDirection: "column",
                                          gap: "4px",
                                          border: "4px solid #fff",
                                          backgroundColor: "#fff",
                                        }}
                                      >
                                        <Box
                                          sx={{
                                            display: "flex",
                                            alignItems: "center",
                                            gap: "8px",
                                            padding: "4px 8px 0px 8px",
                                          }}
                                        >
                                          <Box
                                            sx={{
                                              flex: 1,
                                            }}
                                          >
                                            <SearchInputs
                                              placeholder="Search files"
                                              value={
                                                searchSelectedFiles[fileType]
                                              }
                                              handleSearch={(e: any) => {
                                                setSearchSelectedFiles(
                                                  (prev) => {
                                                    return {
                                                      ...prev,
                                                      [fileType]:
                                                        e.target.value,
                                                    };
                                                  }
                                                );
                                              }}
                                            />
                                          </Box>
                                          <Box
                                            sx={{
                                              display: "flex",
                                              alignItems: "center",
                                              gap: "8px",
                                            }}
                                          >
                                            <Typography
                                              variant="h1"
                                              sx={{
                                                color: theme.palette.error.main,
                                                fontSize: "15px",
                                                fontWeight: 500,
                                                cursor: "pointer",
                                              }}
                                              onClick={() =>
                                                handleRemoveAllFilesInCategory(
                                                  fileType
                                                )
                                              }
                                            >
                                              Remove All
                                            </Typography>
                                            <IconButton
                                              color="error"
                                              onClick={() =>
                                                handleRemoveAllFilesInCategory(
                                                  fileType
                                                )
                                              }
                                            >
                                              <SvgComponent
                                                icon={"close"}
                                                style={{
                                                  fill: "currentcolor",
                                                }}
                                              />
                                            </IconButton>
                                          </Box>
                                        </Box>

                                        <TransitionGroup
                                          style={{
                                            display: "flex",
                                            flexDirection: "column",
                                            gap: "2px",
                                          }}
                                        >
                                          {files.length > 0 &&
                                            files.map((file, index) => (
                                              <Collapse key={file.id}>
                                                <Box
                                                  sx={{
                                                    color: "text.secondary",
                                                    backgroundColor:
                                                      "background.contentBgColor",
                                                    padding: "16px",
                                                    fontWeight: "500",
                                                    fontSize: "15px",
                                                    cursor: "pointer",
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent:
                                                      "space-between",
                                                    gap: "8px",
                                                    position: "relative",
                                                  }}
                                                >
                                                  <Typography
                                                    sx={{
                                                      flex: {
                                                        lg: 0.85,
                                                        xl: 0.9,
                                                      },
                                                      textOverflow: "ellipsis",
                                                      whiteSpace: "pre",
                                                      overflow: "hidden",
                                                      fontSize: "14px",
                                                      fontWeight: 500,
                                                    }}
                                                  >
                                                    {file.name}
                                                  </Typography>
                                                  <Box
                                                    sx={{
                                                      flex: {
                                                        lg: 0.15,
                                                        xl: 0.1,
                                                      },
                                                    }}
                                                  >
                                                    <Typography
                                                      sx={{
                                                        overflow: "hidden",
                                                        fontFamily: "Inter",
                                                        fontWeight: 600,
                                                        fontStyle: "italic",
                                                        fontSize: "14px",
                                                        lineHeight: "20px",
                                                        letterSpacing: "0%",
                                                        verticalAlign: "middle",
                                                        textTransform:
                                                          "capitalize",
                                                        color: "currentcolor",
                                                        whiteSpace: "nowrap",
                                                      }}
                                                    >
                                                      {file.fileType}
                                                    </Typography>
                                                    <IconButton
                                                      onClick={() =>
                                                        handleFileSelect(
                                                          fileType,
                                                          file
                                                        )
                                                      }
                                                      sx={{
                                                        position: "absolute",
                                                        right: "16px",
                                                        top: "50%",
                                                        transform:
                                                          "translateY(-50%)",
                                                      }}
                                                    >
                                                      <SvgComponent
                                                        icon={"close"}
                                                        style={{
                                                          fill: "currentcolor",
                                                        }}
                                                      />
                                                    </IconButton>
                                                  </Box>
                                                </Box>
                                              </Collapse>
                                            ))}
                                        </TransitionGroup>
                                      </Box>
                                    }
                                  />
                                </Collapse>
                              );
                            })}
                        </TransitionGroup>
                      </Box>
                    </Box>
                  </Box>
                  <Box sx={{ marginLeft: "auto" }}>
                    <Button variant="outlined" onClick={handleBack}>
                      back
                    </Button>
                  </Box>
                </Box>
              </Box>
            </PanelItem>
          </Box>
        </Box>
      </Box>
    </>
  );
};

export default CreateOrEditProfile;
