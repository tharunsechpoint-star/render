// import React, { useState, useRef, Fragment } from "react";
// import {
//   Box,
//   Card,
//   CardContent,
//   Typography,
//   LinearProgress,
//   IconButton,
//   Modal,
//   useTheme,
// } from "@mui/material";
// import type { ButtonProps } from "@mui/material";
// import { useMutation } from "@tanstack/react-query";
// import SvgComponent from "../SvgComponent";
// import HeaderBtn from "../header/HeaderBtn";
// import type { IconName } from "../../utils/types";
// import { useToast } from "../snackBar/SnackBarComponent";

// // Props interface for our reusable component
// interface FileUploaderProps {
//   uploadFunction: (
//     type: string | undefined,
//     file: File,
//     onProgress: React.Dispatch<React.SetStateAction<number>>,
//     onSpeedUpdate: React.Dispatch<React.SetStateAction<string>>,
//     signal: AbortSignal,
//     fileName?: string | undefined
//   ) => Promise<any>;
//   type?: string;
//   onSuccess?: (success: boolean, overwritten: boolean) => void;
//   acceptedFileTypes?: string;
//   buttonIcon?: IconName;
//   buttonText?: string;
//   //   maxFileSizeMB?: number;
//   buttonProps?: ButtonProps;
//   fileName?: string | undefined;
// }

// const FileProgressBtn: React.FC<FileUploaderProps> = ({
//   uploadFunction,
//   type,
//   onSuccess,
//   acceptedFileTypes = ".txt",
//   buttonIcon = "add",
//   buttonText = "Upload File",
//   //   maxFileSizeMB = 50,
//   buttonProps,
//   fileName,
// }) => {
//   const theme = useTheme();
//   const { showToast } = useToast();
//   const [progress, setProgress] = useState(0);
//   const [modalOpen, setModalOpen] = useState(false);
//   const [file, setFile] = useState<File | undefined>(undefined);
//   const fileInputRef = useRef<HTMLInputElement | null>(null);
//   const abortController = useRef<AbortController | null>(null);
//   const [uploadSpeed, setUploadSpeed] = useState<string>("0 Mbps");

//   // Setup the mutation using TanStack React Query
//   const mutation = useMutation({
//     mutationFn: async (file: File) => {
//       abortController.current = new AbortController();
//       return uploadFunction(
//         type,
//         file,
//         setProgress,
//         setUploadSpeed,
//         abortController.current.signal,
//         fileName
//       );
//     },
//     onSuccess: (data) => {
//       setProgress(100);
//       setTimeout(() => {
//         showToast(
//           fileName ? "Overwritten successfully" : "Uploaded successfully",
//           "success"
//         );
//         onSuccess && onSuccess(true, fileName ? true : false);
//         setModalOpen(false);
//       }, 500);
//     },
//     onError: (error: any) => {
//       console.error("Upload failed:", error);
//       // Only reset progress if it wasn't an abort
//       setFile(undefined);
//       showToast(error.response.data.message, "error");
//       if ((error as Error).name !== "AbortError") {
//         setModalOpen(false);
//         setFile(undefined);
//         setProgress(0);
//       }
//     },
//   });

//   const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
//     const selectedFile = event.target.files?.[0];
//     if (!selectedFile) return;

//     // // Validate file size if needed
//     // if (selectedFile.size > maxFileSizeMB * 1024 * 1024) {
//     //   alert(`File size exceeds the maximum limit of ${maxFileSizeMB}MB`);
//     //   return;
//     // }
//     const fileExtension = selectedFile.name.split(".").pop()?.toLowerCase();
//     if (fileExtension === "zip") {
//       showToast(
//         "ZIP files are not allowed. Please select a valid file.",
//         "error"
//       );
//       event.target.value = ""; // Clear input value
//       return;
//     }

//     setFile(selectedFile);
//     setProgress(0);
//     setModalOpen(true);

//     // Start the mutation
//     mutation.mutate(selectedFile);
//   };

//   const handleUploadClick = () => {
//     fileInputRef.current?.click();
//   };

//   const handleCloseModal = () => {
//     if (progress === 100 && !mutation.isPending) {
//       setModalOpen(false);
//     }
//   };

//   const handleCancelUpload = () => {
//     if (abortController.current && mutation.isPending) {
//       abortController.current.abort();
//       mutation.reset();
//       setModalOpen(false);
//     }

//     if (progress === 100) {
//       // If upload is complete, just close the modal
//       setModalOpen(false);
//     } else {
//       // Reset the upload
//       setFile(undefined);
//       setProgress(0);
//     }
//   };

//   const getFileExtension = (filename: string): string => {
//     return filename.split(".").pop() || "";
//   };

//   const formatFileSize = (bytes: number): string => {
//     if (bytes < 1024) return `${bytes} B`;
//     if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
//     return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
//   };

//   return (
//     <Fragment>
//       {/* Hidden file input */}
//       <input
//         type="file"
//         ref={fileInputRef}
//         onChange={handleFileChange}
//         style={{ display: "none" }}
//         accept={acceptedFileTypes}
//       />

//       {/* Upload button */}
//       <HeaderBtn
//         title={buttonText}
//         disabled={mutation.isPending}
//         icon={buttonIcon}
//         handleOnclick={handleUploadClick}
//         buttonProps={{ ...buttonProps }}
//       />

//       {/* Upload progress modal */}
//       <Modal
//         open={modalOpen}
//         // onClose={handleCloseModal}
//         onClose={(event, reason) => {
//           if (reason === "backdropClick") return; // Prevent closing when clicking outside
//           handleCloseModal(); // Close only when triggered by explicit close action
//         }}
//         aria-labelledby="modal-modal-title"
//         aria-describedby="modal-modal-description"
//       >
//         <Box
//           sx={{
//             position: "absolute",
//             top: "50%",
//             left: "50%",
//             transform: "translate(-50%, -50%)",
//             width: 400,
//             backgroundColor: "#E7EAF0",
//             padding: "16px",
//             borderRadius: "16px",
//           }}
//         >
//           <Card
//             variant="outlined"
//             sx={{
//               width: "100%",
//               backgroundColor: "background.paper",
//               display: "flex",
//               alignItems: "center",
//               gap: 2,
//               padding: "16px",
//               borderRadius: "16px",
//               boxShadow: theme.customShadows.lg,
//               position: "relative",
//             }}
//           >
//             {file && (
//               <>
//                 <CardContent
//                   sx={{
//                     flexGrow: 1,
//                     padding: "0 !important",
//                     display: "flex",
//                     alignItems: "flex-start",
//                     gap: "12px",
//                   }}
//                 >
//                   <Box
//                     sx={{
//                       position: "relative",
//                     }}
//                   >
//                     <Typography
//                       sx={{
//                         fontSize: "10px",
//                         fontWeight: "bold",
//                         color: "#FFF",
//                         backgroundColor: "#D32F2F",
//                         padding: "2px 4px",
//                         borderRadius: "2px",
//                         position: "absolute",
//                         bottom: "5px",
//                         left: "-2px",
//                         maxWidth: "50px",
//                         overflowX: "hidden",
//                         textOverflow: "ellipsis",
//                         whiteSpace: "pre",
//                       }}
//                     >
//                       .{getFileExtension(file.name)}
//                     </Typography>
//                     <SvgComponent icon="page" />
//                   </Box>
//                   <Box
//                     sx={{
//                       flex: 1,
//                       display: "flex",
//                       flexDirection: "column",
//                     }}
//                   >
//                     <Typography variant="body2" fontWeight={600}>
//                       {file.name}
//                     </Typography>
//                     <Typography variant="caption" color="textSecondary">
//                       {formatFileSize(file.size)}
//                     </Typography>
//                     <Box
//                       sx={{
//                         display: "flex",
//                         alignItems: "center",
//                         gap: 1,
//                         mt: 1,
//                       }}
//                     >
//                       <LinearProgress
//                         variant="determinate"
//                         value={progress}
//                         sx={{
//                           flexGrow: 1,
//                           height: 6,
//                           borderRadius: 4,
//                           backgroundColor: "#EAECF0", // ✅ Track background color
//                           "& .MuiLinearProgress-bar": {
//                             backgroundColor: "#7F56D9", // ✅ Progress bar color
//                           },
//                         }}
//                       />
//                       <Typography
//                         sx={{
//                           fontSize: "14px",
//                           fontWeight: 500,
//                           lineHeight: "20px",
//                         }}
//                         variant="caption"
//                       >
//                         {progress}%
//                       </Typography>
//                     </Box>
//                     <Typography
//                       sx={{
//                         fontWeight: "400",
//                         fontSize: "12px",
//                         color: "text.secondary",
//                       }}
//                       variant="body2"
//                     >
//                       {uploadSpeed}
//                     </Typography>
//                   </Box>
//                 </CardContent>

//                 <IconButton
//                   onClick={handleCancelUpload}
//                   size="small"
//                   sx={{
//                     position: "absolute",
//                     top: "0",
//                     right: "0",
//                   }}
//                 >
//                   {progress < 100 ? (
//                     <SvgComponent
//                       icon="delete"
//                       style={{ fill: "currentcolor" }}
//                     />
//                   ) : (
//                     <SvgComponent
//                       icon="delete"
//                       style={{ fill: "currentcolor" }}
//                     />
//                   )}
//                 </IconButton>
//               </>
//             )}
//           </Card>
//         </Box>
//       </Modal>
//     </Fragment>
//   );
// };

// export default FileProgressBtn;

import React, { useState, useRef, Fragment, useEffect } from "react";
import type { ReactElement } from "react";
import {
  Box,
  Typography,
  useTheme,
  Stack,
  Menu,
  MenuItem,
  Divider,
  alpha,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  InputLabel,
  Select,
} from "@mui/material";
import type {
  ButtonProps,
  SelectChangeEvent,
  SxProps,
  Theme,
} from "@mui/material";
import { useMutation } from "@tanstack/react-query";
import HeaderBtn from "../header/HeaderBtn";
import type { IconName } from "../../utils/types";
import { useToast } from "../snackBar/SnackBarComponent";
import CommonModal from "../modal/CommonModal";
import HoveredToolTip from "../HoveredToolTip";
import UploadFileProgressCard from "../UploadFileProgressCard";
import SvgComponent from "../SvgComponent";

// Updated Props interface for multiple file uploads
interface FileUploaderProps {
  uploadFunction: (
    type: string | undefined,
    files: File[],
    onProgress: React.Dispatch<React.SetStateAction<number[]>>,
    onSpeedUpdate: React.Dispatch<React.SetStateAction<string[]>>,
    signal: AbortSignal,
    fileName?: string | undefined
  ) => Promise<any>;
  type?: string;
  onSuccess?: (success: boolean, overwritten: boolean) => void;
  acceptedFileTypes?: string;
  buttonIcon?: IconName;
  buttonText?: string;
  buttonProps?: ButtonProps;
  fileName?: string | undefined;
  multiple?: boolean;
  disabled: boolean;
  iconVariant?: boolean;
  btnTitleElement?: ReactElement;
  handleLocalServer?: () => void;
}

const FileProgressBtn: React.FC<FileUploaderProps> = ({
  uploadFunction,
  type,
  onSuccess,
  acceptedFileTypes = ".txt",
  buttonIcon = "add",
  buttonText = "Upload Files",
  buttonProps,
  fileName,
  multiple = true,
  disabled,
  iconVariant,
  btnTitleElement,
  handleLocalServer,
}) => {
  const theme = useTheme();
  const { showToast } = useToast();
  const [progress, setProgress] = useState<number[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadSpeeds, setUploadSpeeds] = useState<string[]>([]);
  const abortController = useRef<AbortController | null>(null);
  // State to store the selected value for each file
  const [selectedAges, setSelectedAges] = useState<string[]>([]);
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const [policyType, setPolicyType] = React.useState<
    "Allow" | "Deny" | undefined
  >();

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setPolicyType((event.target as HTMLInputElement).value as "Allow" | "Deny");
  };

  const open = Boolean(anchorEl);
  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleSelectChange = (index: number) => (event: SelectChangeEvent) => {
    const newValue = event.target.value;
    setSelectedAges((prev) => {
      const newValues = [...prev];
      newValues[index] = newValue;
      return newValues;
    });
  };

  // Setup the mutation using TanStack React Query
  const mutation = useMutation({
    mutationFn: async (files: File[]) => {
      abortController.current = new AbortController();
      return uploadFunction(
        type,
        files,
        setProgress,
        setUploadSpeeds,
        abortController.current.signal,
        fileName
      );
    },
    onSuccess: (data) => {
      // Set all files to 100% complete
      setProgress(files.map(() => 100));
      setTimeout(() => {
        showToast(
          fileName ? "Overwritten successfully" : "Uploaded successfully",
          "success"
        );
        onSuccess && onSuccess(true, fileName ? true : false);
        setModalOpen(false);
        setFiles([]);
      }, 500);
    },
    onError: (error: any) => {
      console.error("Upload failed:", error);
      // Only reset progress if it wasn't an abort
      setFiles([]);
      if (error.response?.data?.message) {
        showToast(error.response.data.message, "error");
      } else {
        showToast("Upload failed", "error");
      }
      if ((error as Error).name !== "AbortError") {
        setModalOpen(false);
        setFiles([]);
        setProgress([]);
      }
    },
  });

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = event.target.files;
    if (!selectedFiles || selectedFiles.length === 0) return;

    // Convert FileList to array
    const filesArray = Array.from(selectedFiles);

    // Check file types (reject zip files)
    const hasInvalidFiles = filesArray.some((file) => {
      const fileExtension = file.name.split(".").pop()?.toLowerCase();
      return fileExtension === "zip";
    });

    if (hasInvalidFiles) {
      showToast(
        "ZIP files are not allowed. Please select valid files.",
        "error"
      );
      event.target.value = ""; // Clear input value
      return;
    }

    setFiles(filesArray);
    setProgress(filesArray.map(() => 0));
    setUploadSpeeds(filesArray.map(() => "0 Mbps"));
    setModalOpen(true);
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };
  const handleMenuClick = (index: number) => {
    switch (index) {
      case 0:
        handleUploadClick();
        break;
      case 1:
        break;
      case 2:
        handleLocalServer && handleLocalServer();
    }
  };
  const handleCloseModal = () => {
    handleCancelAllUploads();
  };

  const handleCancelAllUploads = () => {
    // Abort all ongoing uploads if any mutation is pending
    if (abortController.current && mutation.isPending) {
      abortController.current.abort();
      mutation.reset();
    }

    // Clear all file-related states
    setFiles([]);
    setProgress([]);
    setUploadSpeeds([]);

    // Close the modal
    setModalOpen(false);
  };

  const handleCancelUpload = (index: number) => {
    if (abortController.current && mutation.isPending) {
      abortController.current.abort();
      mutation.reset();
    }

    setFiles((prevFiles) => prevFiles.filter((_, i) => i !== index));
    setProgress((prevProgress) => prevProgress.filter((_, i) => i !== index));
    setUploadSpeeds((prevSpeeds) => prevSpeeds.filter((_, i) => i !== index));

    // Close the modal if no files are left
    if (files.length === 1) {
      setModalOpen(false);
    }
  };

  const getFileExtension = (filename: string): string => {
    return filename.split(".").pop() || "";
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  // Calculate overall progress
  const overallProgress =
    files.length > 0
      ? Math.round(progress.reduce((sum, p) => sum + p, 0) / progress.length)
      : 0;

  const limit = 5;

  const handleSaveClick = () => {
    console.log(files);
    if (files.length > 0) {
      // Start the upload when Save is clicked
      mutation.mutate(files);
    }
  };

  const UploadingTypes = [
    { title: "MANUAL", subText: "Upload from your device" },
    { title: "SFTP SERVER", subText: "Fetch file name from server" },
    { title: "LOCAL SERVER", subText: "Use files from your local server" },
  ];

  const MenuTitleStyle: SxProps<Theme> = {
    fontSize: "13px",
    color: "text.secondary",
    fontWeight: "600",
    textTransform: "capitalize",
  };
  const MenuSubTextStyle: SxProps<Theme> = {
    fontSize: "10px",
    color: "text.secondary",
    fontWeight: "400",
    textTransform: "capitalize",
    lineHeight: "20px",
  };

  return (
    <Fragment>
      {/* Hidden file input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        style={{ display: "none" }}
        accept={acceptedFileTypes}
        // multiple={multiple}
      />

      {/* Upload button */}
      <Box sx={{ display: "flex", alignItems: "center" }}>
        <HoveredToolTip title={iconVariant ? "Overwrite" : ""}>
          <HeaderBtn
            title={buttonText}
            disabled={mutation.isPending || disabled}
            icon={buttonIcon}
            handleOnclick={(e) => {
              if (btnTitleElement) {
                handleClick(e);
              } else {
                handleClick(e);
                // handleUploadClick();
              }
            }}
            buttonProps={{ ...buttonProps }}
            iconVariant={iconVariant}
            btnTitleElement={btnTitleElement}
            sx={{
              ...(anchorEl && {
                borderBottomRightRadius: "0px",
                borderBottomLeftRadius: "0px",
              }),
            }}
          />
        </HoveredToolTip>
        <Menu
          anchorEl={anchorEl}
          id="account-menu"
          open={open}
          onClose={handleClose}
          onClick={handleClose}
          sx={{
            "& .MuiList-root": {
              paddingY: "0px",
            },
          }}
          slotProps={{
            paper: {
              sx: {
                width: "208px",
                border: "1px solid",
                borderColor: "primary.main",
                borderTopWidth: "0px",
                borderRadius: "0px 0px 8px 8px",
              },
            },
          }}
        >
          <Stack
            sx={{
              padding: "6.5px",
            }}
          >
            {UploadingTypes.map((item, index) => (
              <Fragment key={item.title}>
                <MenuItem
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "start",
                  }}
                  onClick={() => handleMenuClick(index)}
                >
                  <Typography
                    sx={{
                      ...MenuTitleStyle,
                    }}
                  >
                    {item.title}
                  </Typography>
                  <Typography
                    sx={{
                      ...MenuSubTextStyle,
                    }}
                  >
                    {item.subText}
                  </Typography>
                </MenuItem>
                {index < UploadingTypes.length - 1 && (
                  <Divider
                    key={index}
                    sx={{
                      width: "100%",
                      backgroundColor: alpha(theme.palette.primary.main, 0.2),
                    }}
                  />
                )}
              </Fragment>
            ))}
          </Stack>
        </Menu>
      </Box>

      {/* Upload progress modal */}
      <CommonModal
        open={modalOpen}
        btnType="submit"
        handleClose={(event, reason) => {
          if (reason === "backdropClick") return; // Prevent closing when clicking outside
          handleCloseModal(); // Close only when triggered by explicit close action
        }}
        slotProps={{
          paper: {
            component: "form",
            onSubmit: (e: React.FormEvent<HTMLFormElement>) => {
              e.preventDefault();
              handleSaveClick();
            },
          },
        }}
        disabledSave={!policyType || mutation.isPending}
        apiLoading={mutation.isPending}
      >
        <Box
          sx={{
            width: "100%",
            padding: "16px",
            borderRadius: "16px",
            maxHeight: "80vh",
            overflowY: "auto",
          }}
        >
          {/* Overall progress summary */}
          {/* {files.length > limit && (
            <Card
              variant="outlined"
              sx={{
                width: "100%",
                backgroundColor: "background.paper",
                padding: "16px",
                borderRadius: "16px",
                boxShadow: theme.customShadows.lg,
                position: "relative",
                mb: 2,
              }}
            >
              <Typography variant="subtitle1" fontWeight={600} mb={1}>
                Overall Progress ({files.length} files)
              </Typography>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <LinearProgress
                  variant="determinate"
                  value={overallProgress}
                  sx={{
                    flexGrow: 1,
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: "#EAECF0",
                    "& .MuiLinearProgress-bar": {
                      backgroundColor: "#7F56D9",
                    },
                  }}
                />
                <Typography variant="body2" fontWeight={500}>
                  {overallProgress}%
                </Typography>
              </Box>
            </Card>
          )} */}

          {/* Individual file progress cards */}
          {/* {files.length < limit && ( */}
          <Stack spacing={2}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <Typography
                variant={"h1"}
                sx={{
                  flex: 2.12,
                  fontSize: "18px",
                  fontWeight: 600,
                  color: "text.secondary",
                }}
              >
                Confirmation
              </Typography>
              {/* <Typography
                variant={"h1"}
                sx={{
                  flex: 1,
                  fontSize: "14px",
                  fontWeight: 600,
                  color: "text.secondary",
                }}
              >
                Select Banner
              </Typography> */}
            </Box>
            {files.map((file, index) => (
              <Stack
                key={index}
                direction={"row"}
                spacing={"27px"}
                alignItems={"center"}
              >
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "12px",
                    flex: 1,
                  }}
                >
                  <Stack>
                    <UploadFileProgressCard
                      file={file}
                      index={index}
                      files={files}
                      progress={progress}
                      uploadSpeeds={uploadSpeeds}
                      handleCancelUpload={handleCancelUpload}
                    />
                  </Stack>
                </Box>
                {/* <Stack>
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "12px",
                      height: "100%",
                    }}
                  >
                    <Stack>
                      <Box
                        sx={{
                          padding: "",
                          display: "flex",
                          alignItems: "center",
                        }}
                      >
                        <FormControl
                          variant="filled"
                          sx={{
                            m: 1,
                            // minWidth: "150px",
                            borderRadius: "8px",
                            boxShadow: theme.customShadows.md,
                            backgroundColor: theme.palette.background.paper,
                            border: " 0.779px solid #D0D5DD",
                            overflow: "hidden",
                          }}
                          size="small"
                        >
                          <InputLabel id="demo-simple-select-standard-label">
                            Select Banner
                          </InputLabel>
                          <Select
                            labelId={`select-${index}-label`}
                            id={`select-${index}`}
                            value={selectedAges[index] || ""}
                            label="Age"
                            onChange={handleSelectChange(index)}
                            sx={{
                              minWidth: "183px",
                              backgroundColor: theme.palette.background.paper,
                            }}
                            endAdornment={
                              <SvgComponent
                                icon={"ExpandMore"}
                                style={{ fill: "currentcolor" }}
                              />
                            }
                          >
                            <MenuItem value="">
                              <em>None</em>
                            </MenuItem>
                            <MenuItem value={10}>ban-1</MenuItem>
                            <MenuItem value={20}>jump</MenuItem>
                            <MenuItem value={30}>Killed</MenuItem>
                          </Select>
                        </FormControl>
                      </Box>
                    </Stack>
                  </Box>
                </Stack> */}
              </Stack>
            ))}
            <Box>
              <FormControl sx={{
                display:'flex',
                flexDirection:'row',
                alignItems:'center',
                gap:'12px',
              }}>
                <FormLabel sx={{
                  fontSize:'16px',
                  fontWeight:600,
                  color:'text.secondary',
                }} id="demo-controlled-radio-buttons-group">
                  Select Category :
                </FormLabel>
                <RadioGroup
                  aria-labelledby="demo-controlled-radio-buttons-group"
                  name="controlled-radio-buttons-group"
                  value={policyType}
                  onChange={handleChange}
                  sx={{
                    display: "flex",
                    flexDirection:'row',
                    alignItems:'center',
                  }}
                >
                  <FormControlLabel
                    value="female"
                    control={<Radio />}
                    label="Allow"
                  />
                  <FormControlLabel
                    value="male"
                    control={<Radio />}
                    label="Deny"
                  />
                </RadioGroup>
              </FormControl>
            </Box>
          </Stack>
          {/* // )} */}
        </Box>
      </CommonModal>
    </Fragment>
  );
};

export default FileProgressBtn;
