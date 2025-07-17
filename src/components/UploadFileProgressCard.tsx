import {
  Box,
  Card,
  CardContent,
  IconButton,
  LinearProgress,
  Typography,
} from "@mui/material";
import React from "react";
import SvgComponent from "./SvgComponent";

type Props = {
  file: File;
  index: number;
  progress: number[];
  uploadSpeeds: string[];
  files: File[];
  handleCancelUpload: (index: number) => void;
};

const UploadFileProgressCard = ({
  file,
  index,
  progress,
  uploadSpeeds,
  files,
  handleCancelUpload,
}: Props) => {
  const getFileExtension = (filename: string): string => {
    return filename.split(".").pop() || "";
  };
  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };
  return (
    <Card
      key={`${file.name}-${index}`}
      variant="outlined"
      sx={{
        width: "100%",
        backgroundColor: "background.paper",
        display: "flex",
        alignItems: "center",
        gap: 2,
        padding: "12px",
        borderRadius: "12px",
        // boxShadow: theme.customShadows.lg,
        position: "relative",
      }}
    >
      <CardContent
        sx={{
          flexGrow: 1,
          padding: "0 !important",
          display: "flex",
          alignItems: "flex-start",
          gap: "20px",
        }}
      >
        <Box sx={{ position: "relative" }}>
          <Typography
            sx={{
              fontSize: "10px",
              fontWeight: "bold",
              color: "#FFF",
              backgroundColor: "#D32F2F",
              padding: "2px 4px",
              borderRadius: "2px",
              position: "absolute",
              bottom: "5px",
              left: "-2px",
              maxWidth: "50px",
              overflowX: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "pre",
            }}
          >
            .{getFileExtension(file.name)}
          </Typography>
          <SvgComponent icon="page" />
        </Box>
        <Box
          sx={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
          }}
        >
          <Box
            sx={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              gap: 1,
            }}
          >
            <Box
              sx={{
                flex: 1,
                display: "flex",
                alignItems: "center",
              }}
            >
              <Typography variant="body2" fontWeight={600} sx={{ flex: 1 }}>
                {file.name}
              </Typography>
              <Typography variant="caption" color="textSecondary">
                {formatFileSize(file.size)}
              </Typography>
            </Box>
            <Typography
              sx={{
                visibility: "hidden",
                fontSize: "12px",
                fontWeight: 500,
                lineHeight: "20px",
              }}
              variant="caption"
            >
              {progress[index] || 0}%
            </Typography>
          </Box>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              // mt: 1,
            }}
          >
            <LinearProgress
              variant="determinate"
              value={progress[index] || 0}
              sx={{
                flexGrow: 1,
                height: 6,
                borderRadius: 4,
                backgroundColor: "#EAECF0",
                "& .MuiLinearProgress-bar": {
                  backgroundColor: "#7F56D9",
                },
              }}
            />
            <Typography
              sx={{
                fontSize: "12px",
                fontWeight: 500,
                lineHeight: "20px",
              }}
              variant="caption"
            >
              {progress[index] || 0}%
            </Typography>
          </Box>
          {progress[index] < 100 ||
            (progress[index] > 0 && (
              <Typography
                sx={{
                  fontWeight: "400",
                  fontSize: "12px",
                  color: "text.secondary",
                }}
                variant="body2"
              >
                {uploadSpeeds[index] || "0 Mbps"}
              </Typography>
            ))}
        </Box>
      </CardContent>
      {files.length > 0 && (
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            mt: 2,
          }}
        >
          <IconButton
            onClick={() => {
              if (progress.every((p) => p === 100)) {
                return;
              }
              handleCancelUpload(index);
            }}
            size="small"
            sx={{
              position: "absolute",
              top: "0",
              right: "0",
            }}
          >
            {progress.every((p) => p === 100) ? (
              <SvgComponent
                icon="check"
                style={{
                  fill: "currentcolor",
                  width: "18px",
                  height: "18px",
                }}
              />
            ) : (
              <SvgComponent
                icon="delete"
                style={{
                  fill: "currentcolor",
                  width: "20px",
                  height: "20px",
                }}
              />
            )}
          </IconButton>
        </Box>
      )}
    </Card>
  );
};

export default UploadFileProgressCard;
