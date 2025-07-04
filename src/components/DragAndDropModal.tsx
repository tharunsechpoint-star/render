import {
  Box,
  Button,
  FormHelperText,
  Stack,
  styled,
  Typography,
} from "@mui/material";
import React, { useCallback, useEffect, useRef, useState } from "react";
import CommonModal from "./modal/CommonModal";
import type { ValidatedFiles } from "../pages/dpiUpgrade/dpiUploadInterface";
import SvgComponent from "./SvgComponent";
import { useToast } from "./snackBar/SnackBarComponent";
import { useMutation } from "@tanstack/react-query";
import UploadFileProgressCard from "./UploadFileProgressCard";

type Props = {
  openModal: boolean;
  uploadFunction: (
    files: File[],
    onProgress: React.Dispatch<React.SetStateAction<number[]>>,
    onSpeedUpdate: React.Dispatch<React.SetStateAction<string[]>>,
    signal: AbortSignal
  ) => Promise<any>;
  handleSuccess: (success: boolean) => void;
  handleCloseModal: () => void;
};

const DragAndDropModal = ({
  openModal,
  uploadFunction,
  handleSuccess,
  handleCloseModal,
}: Props) => {
  const { showToast } = useToast();
  const [files, setFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [progress, setProgress] = useState<number[]>([]);
  const [uploadSpeeds, setUploadSpeeds] = useState<string[]>([]);
  const abortController = useRef<AbortController | null>(null);
  const [error, setError] = useState<string>("");

  const isSaveDisabled = !(
    files.some((file) => file.name.endsWith(".so")) &&
    files.some((file) => file.name.endsWith(".a")) &&
    files.length <= 3
  );
  const validateUploadFiles = (
    currentFiles: File[],
    newFiles: File[]
  ): ValidatedFiles => {
    const fileMap = new Map<string, File>();

    // Start with existing files
    for (const file of currentFiles) {
      const ext = file.name.split(".").pop()?.toLowerCase();
      if (
        ext &&
        !fileMap.has(ext) &&
        [".so", ".a", ".json"].includes("." + ext)
      ) {
        fileMap.set(ext, file);
      }
    }

    // Add new files, if not already present
    for (const file of newFiles) {
      const ext = file.name.split(".").pop()?.toLowerCase();
      if (
        ext &&
        !fileMap.has(ext) &&
        [".so", ".a", ".json"].includes("." + ext)
      ) {
        fileMap.set(ext, file);
      }
    }

    const hasSO = fileMap.has("so");
    const hasA = fileMap.has("a");

    const error = !hasSO || !hasA ? "Both .so and .a files are required." : "";

    return {
      validFiles: Array.from(fileMap.values()),
      error,
    };
  };
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    const { validFiles, error } = validateUploadFiles(files, selectedFiles);
    if (validFiles.length > 0) {
      setFiles(validFiles);
      setProgress(validFiles.map(() => 0));
      setUploadSpeeds(validFiles.map(() => "0 Mbps"));
      setError(error);
    } else {
      setError(error);
    }
  };
  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);

      const dropTarget = e.currentTarget;
      const actualTarget = e.target as HTMLElement;
      if (!dropTarget.contains(actualTarget)) {
        return null;
      }

      const droppedFiles = Array.from(e.dataTransfer.files);
      const { validFiles, error } = validateUploadFiles(files, droppedFiles); // pass current and new files

      setFiles(validFiles);
      setProgress(validFiles.map(() => 0));
      setUploadSpeeds(validFiles.map(() => "0 Mbps"));
      setError(error);
    },
    [files]
  );

  useEffect(() => {
    const preventDefault = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
    };

    if (openModal) {
      window.addEventListener("dragover", preventDefault);
      window.addEventListener("drop", preventDefault);
    }

    return () => {
      window.removeEventListener("dragover", preventDefault);
      window.removeEventListener("drop", preventDefault);
    };
  }, [openModal]);

  useEffect(() => {
    const handleWindowDragOver = (e: DragEvent) => {
      const dropBox = document.getElementById("upload-drop-box");
      if (!dropBox || !dropBox.contains(e.target as Node)) {
        e.preventDefault(); // prevent default browser behavior
        e.dataTransfer!.dropEffect = "none"; // no visual feedback
      }
    };

    window.addEventListener("dragover", handleWindowDragOver);
    return () => window.removeEventListener("dragover", handleWindowDragOver);
  }, []);

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = "copy"; // This sets the visual feedback
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const { mutate, isPending, reset } = useMutation({
    mutationFn: async () => {
      abortController.current = new AbortController();
      return uploadFunction(
        files,
        setProgress,
        setUploadSpeeds,
        abortController.current.signal
      );
    },
    onSuccess: (data) => {
      // Set all files to 100% complete
      setProgress(files.map(() => 100));
      setTimeout(() => {
        showToast("Uploaded successfully", "success");
        setFiles([]);
      }, 500);
      handleSuccess(true);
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
        setFiles([]);
        setProgress([]);
      }
    },
  });

  const handleCancelUpload = (index: number) => {
    if (abortController.current && isPending) {
      abortController.current.abort();
      reset();
    }

    setFiles((prevFiles) => prevFiles.filter((_, i) => i !== index));
    setProgress((prevProgress) => prevProgress.filter((_, i) => i !== index));
    setUploadSpeeds((prevSpeeds) => prevSpeeds.filter((_, i) => i !== index));
  };

  useEffect(() => {
    if (files.length === 0) {
      setError("");
    } else {
      const fileMap = new Map<string, File>();
      for (const file of files) {
        const ext = file.name.split(".").pop()?.toLowerCase();
        if (
          ext &&
          !fileMap.has(ext) &&
          [".so", ".a", ".json"].includes("." + ext)
        ) {
          fileMap.set(ext, file);
        }
      }
      const hasSO = fileMap.has("so");
      const hasA = fileMap.has("a");
      const error =
        !hasSO || !hasA ? "Both .so and .a files are required." : "";
      setError(error);
    }
  }, [files]);

  const VisuallyHiddenInput = styled("input")({
    clip: "rect(0 0 0 0)",
    clipPath: "inset(50%)",
    height: 1,
    overflow: "hidden",
    position: "absolute",
    bottom: 0,
    left: 0,
    whiteSpace: "nowrap",
    width: 1,
  });
  const handleSaveFiles = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    mutate();
  };

  const handleClose = () => {
    setFiles([]);
    setError("");
    handleCloseModal();
  };
  return (
    <CommonModal
      open={openModal}
      handleClose={handleClose}
      btnType="submit"
      btntitle="Upload"
      btnIcon="upload"
      disabledSave={!!error || isSaveDisabled}
      slotProps={{
        paper: {
          component: "form",
          onSubmit: handleSaveFiles,
        },
      }}
    >
      <Stack
        sx={{
          gap: "14px",
          paddingBottom: "12px",
        }}
      >
        <Stack
          gap="4px"
          sx={{
            padding: "24px",
            backgroundColor: "background.paper",
          }}
        >
          <Typography
            sx={{
              fontSize: "18px",
              fontWeight: 600,
              lineHeight: "28px",
            }}
          >
            DPI Dynamic Upgrade
          </Typography>
          <Typography
            sx={{
              color: "text.secondary",
              fontSize: "14px",
              fontWeight: "400",
              lineHeight: "20px",
            }}
          >
            Upload the .so and .a as well .json files to start the DPI upgrade.
            These files are needed to apply the new version.
          </Typography>
        </Stack>
        <Stack
          sx={{
            paddingX: "38px",
          }}
        >
          <Box
            id="upload-drop-box"
            sx={{
              paddingY: "6px",
              width: "100%",
              height: "190px",
              borderRadius: "12px",
              border: "1px dashed rgba(33, 150, 243, 0.40)",
              background: "rgba(33, 150, 243, 0.06)",
              boxShadow: "0px 0.631px 1.262px 0px rgba(16, 24, 40, 0.05)",
              transition: "border 0.2s ease-in-out",
              position: "relative",
              cursor: isDragging ? "copy" : "no-drop",
            }}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <Stack
              gap={"5px"}
              alignItems={"center"}
              justifyContent={"center"}
              sx={{ height: "100%",color:"text.secondary" }}
            >
              <SvgComponent
                icon="uploadFile"
                style={{ fill: "currentcolor" }}
              />
              <Typography
                variant="body1"
                sx={{ display: "flex", alignItems: "center" }}
              >
                Drag & drop or{" "}
                <Button
                  variant="text"
                  role="undefined"
                  tabIndex={-1}
                  component="label"
                  color="primary"
                  sx={{
                    background: "none",
                    textTransform: "inherit",
                    fontWeight: 500,
                    fontSize: "14px",
                    lineHeight: "22px",
                    ":hover": {
                      backgroundColor: "none",
                    },
                  }}
                >
                  browse
                  <VisuallyHiddenInput
                    type={"file"}
                    onChange={handleFileSelect}
                    accept=".so,.a,.json"
                    multiple
                  />
                </Button>
              </Typography>
              <Typography
                color="text.secondary"
                sx={{
                  fontSize: "14px",
                  fontWeight: 400,
                  lineHeight: "20px",
                }}
              >
                supported: <strong>.so</strong>, <strong>.a</strong>,{" "}
                <strong>.json</strong>
              </Typography>
            </Stack>
          </Box>
          <FormHelperText error={!!error}>{error}</FormHelperText>
        </Stack>
        {files.length > 0 && (
          <Stack
            sx={{
              backgroundColor: "background.contentBgColor",
              gap: "8px",
              borderRadius: "8px",
              padding: "24px",
            }}
          >
            {files.map((file, index) => (
              <UploadFileProgressCard
                file={file}
                index={index}
                files={files}
                progress={progress}
                uploadSpeeds={uploadSpeeds}
                handleCancelUpload={handleCancelUpload}
              />
            ))}
          </Stack>
        )}
      </Stack>
    </CommonModal>
  );
};

export default DragAndDropModal;
