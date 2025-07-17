import React, { useCallback, useEffect, useRef, useState } from "react";
import { useToast } from "../../components/snackBar/SnackBarComponent";
import {
  Box,
  Button,
  FormHelperText,
  Stack,
  styled,
  Typography,
} from "@mui/material";
import { useMutation } from "@tanstack/react-query";
import { multiUploadDpiUpgradeFiles } from "./dpiService";
import type { ValidatedFiles } from "./dpiUploadInterface";
import SvgComponent from "../../components/SvgComponent";
import UploadFileProgressCard from "../../components/UploadFileProgressCard";
import HeaderBtn from "../../components/header/HeaderBtn";

type Props = {
  handleSuccess: (success: boolean) => void;
};

const NoUpgrades = ({ handleSuccess }: Props) => {
  const { showToast } = useToast();
  const [files, setFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [progress, setProgress] = useState<number[]>([]);
  const [uploadSpeeds, setUploadSpeeds] = useState<string[]>([]);
  const abortController = useRef<AbortController | null>(null);
  const [error, setError] = useState<string>("");

  const validateUploadFiles = (
    currentFiles: File[],
    newFiles: File[]
  ): ValidatedFiles => {
    const fileMap = new Map<string, File>();

    const isSO = (name: string) => /\.so(\.\d+)*$/i.test(name);
    const isA = (name: string) => /\.a(\.\d+)*$/i.test(name);
    const isJSON = (name: string) => /\.json$/i.test(name);

    const typeKey = (name: string) => {
      if (isSO(name)) return "so";
      if (isA(name)) return "a";
      if (isJSON(name)) return "json";
      return "";
    };

    const allFiles = [...currentFiles, ...newFiles];

    for (const file of allFiles) {
      const key = typeKey(file.name);
      if (key && !fileMap.has(key)) {
        fileMap.set(key, file);
      }
    }

    const hasSO = fileMap.has("so");
    const hasA = fileMap.has("a");

    const error =
      !hasSO || !hasA
        ? "Both .so and .a files are required (any version)."
        : "";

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
    window.addEventListener("dragover", preventDefault);
    window.addEventListener("drop", preventDefault);

    return () => {
      window.removeEventListener("dragover", preventDefault);
      window.removeEventListener("drop", preventDefault);
    };
  }, []);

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
      return multiUploadDpiUpgradeFiles(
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

  // useEffect(() => {
  //   if (files.length === 0) {
  //     setError("");
  //   } else {
  //     const fileMap = new Map<string, File>();
  //     for (const file of files) {
  //       const ext = file.name?.toLowerCase();
  //       if (
  //         ext &&
  //         [".so", ".a", ".json"].includes(".")
  //       ) {
  //         fileMap.set(ext, file);
  //       }
  //     }
  //     const hasSO = fileMap.has("so");
  //     const hasA = fileMap.has("a");
  //     const error =
  //       !hasSO || !hasA ? "Both .so and .a files are required." : "";
  //     setError(error);
  //   }
  // }, [files]);
  useEffect(() => {
    if (files.length === 0) {
      setError("");
      return;
    }

    const fileMap = new Map<string, File>();

    for (const file of files) {
      const filename = file.name.toLowerCase();

      // Match .so or .so.* (e.g., .so.6.0.3)
      if (filename.match(/\.so(\.\d+)*$/)) {
        fileMap.set("so", file);
      }
      // Match .a or .a.* (if versioned .a is expected)
      else if (filename.match(/\.a(\.\d+)*$/)) {
        fileMap.set("a", file);
      }
      // Match .json
      else if (filename.endsWith(".json")) {
        fileMap.set("json", file);
      }
    }

    const hasSO = fileMap.has("so");
    const hasA = fileMap.has("a");

    const error = !hasSO || !hasA ? "Both .so and .a files are required." : "";
    setError(error);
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
  const handleSaveFiles = () => {
    mutate();
    handleSuccess(true);
  };

  return (
    <Stack
      sx={{
        gap: "14px",
        paddingBottom: "12px",
        height: "100%",
        overflowY: "auto",
      }}
    >
      <Stack
        gap="4px"
        sx={{
          padding: "24px",
          backgroundColor: "background.paper",
          justifyContent: "center",
          textAlign: "center",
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
            sx={{ height: "100%", color: "text.secondary" }}
          >
            <SvgComponent icon="uploadFile" style={{ fill: "currentcolor" }} />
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
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          paddingX: "38px",
        }}
      >
        <HeaderBtn
          title="Upload Files"
          icon="upload"
          handleOnclick={handleSaveFiles}
          apiLoading={isPending}
          disabled={files.length === 0 || error !== "" }
          buttonProps={{
            size: "medium",
          }}
        />
      </Box>
    </Stack>
  );
};

export default NoUpgrades;
