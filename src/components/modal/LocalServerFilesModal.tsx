import {
  Box,
  Checkbox,
  CircularProgress,
  Collapse,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Paper,
  Stack,
  Typography,
  useTheme,
} from "@mui/material";
import { TransitionGroup } from "react-transition-group";
import { useState, useEffect, useMemo } from "react";
import SvgComponent from "../SvgComponent";
import SearchInputs from "../SearchInputs";
import CustomFormControlLabel from "../CustomFormControlLabel";
import DotComponent from "../DotComponent";
import CommonModal from "./CommonModal";
import { byteToUnitConverter } from "../../common/helper/helper";

export interface LocalServerFile {
  fileName: string;
  fileSize: number;
}

interface LocalServerFilesModalProps {
  open: boolean;
  handleClose: () => void;
  handleSave: () => void;
  apiLoading: boolean;
  localServerFiles: LocalServerFile[] | undefined;
  localServerFilesLoading: boolean;
  selectedLocalFiles: LocalServerFile[];
  setSelectedLocalFiles: React.Dispatch<
    React.SetStateAction<LocalServerFile[]>
  >;
  title?: string;
}

const LocalServerFilesModal = ({
  open,
  handleClose,
  handleSave,
  apiLoading,
  localServerFiles,
  localServerFilesLoading,
  selectedLocalFiles,
  setSelectedLocalFiles,
  title = "Local Server",
}: LocalServerFilesModalProps) => {
  const theme = useTheme();
  const [searchLocalFiles, setSearchLocalFiles] = useState<string>("");

  // Derived state
  const isChecked =
    (selectedLocalFiles.length > 0 &&
      selectedLocalFiles.length === localServerFiles?.length) ||
    false;
  const isLocalServerIndeterminate =
    (selectedLocalFiles.length > 0 &&
      localServerFiles &&
      selectedLocalFiles.length < localServerFiles.length) ||
    false;

  // Filtered files based on search
  const filteredLocalServerFiles = useMemo(() => {
    if (localServerFiles) {
      return localServerFiles.filter((files) =>
        files.fileName.toLowerCase().includes(searchLocalFiles.toLowerCase())
      );
    }
    return [];
  }, [localServerFiles, searchLocalFiles]);

  // Handle select all files
  const handleSelectAllServerFiles = () => {
    if (selectedLocalFiles.length === localServerFiles?.length) {
      // Uncheck all files
      setSelectedLocalFiles([]);
    } else {
      // Check all files
      if (localServerFiles) {
        setSelectedLocalFiles(localServerFiles);
      }
    }
  };

  // Handle select/deselect individual file
  const handleSelectLocalServerFile = (file: LocalServerFile) => {
    setSelectedLocalFiles((prevSelected) => {
      const isSelected = prevSelected.some(
        (selectedFile) => selectedFile.fileName === file.fileName
      );

      if (isSelected) {
        // Remove the file if already selected
        return prevSelected.filter(
          (selectedFile) => selectedFile.fileName !== file.fileName
        );
      } else {
        // Add the file if not selected
        return [...prevSelected, file];
      }
    });
  };

  return (
    <CommonModal
      open={open}
      handleClose={handleClose}
      dilogMaxWidth="807px"
      handleSave={handleSave}
      btntitle="Save"
      apiLoading={apiLoading}
    >
      <Stack
        sx={{
          backgroundColor: theme.palette.background.paper,
          padding: "6px 24px 8px 24px",
          gap: "12px",
        }}
      >
        <Stack
          direction={"row"}
          justifyContent={"space-between"}
          alignItems={"center"}
        >
          <Typography
            variant="h1"
            sx={{
              fontSize: "16px",
              fontWeight: 600,
              lineHeight: "28px",
              color: "text.secondary",
            }}
          >
            {title}
          </Typography>
          <IconButton
            sx={{
              transition: "transform 250ms ease-in-out",
              ":hover": {
                transform: "rotate(90deg)",
              },
            }}
            onClick={handleClose}
          >
            <SvgComponent icon="close" style={{ fill: "currentcolor" }} />
          </IconButton>
        </Stack>
        <Stack
          direction={"row"}
          sx={{
            height: "285px",
            padding: "6px",
            backgroundColor: "background.contentBgColor",
            gap: "6px",
          }}
        >
          <Stack
            sx={{
              flex: 1,
              height: "100%",
              overflow: "auto",
              border: "4px solid",
              borderColor: "background.paper",
              borderRadius: "0px 0px 8px 8px",
              gap: "2px",
            }}
          >
            <Paper
              sx={{
                padding: "6px 12px",
                display: "flex",
                gap: "4px",
                alignItems: "center",
                boxShadow: theme.customShadows.md,
                borderRadius: "4px",
              }}
            >
              <CustomFormControlLabel
                label={"Select All"}
                controlProps={{
                  checked: isChecked,
                  indeterminate: isLocalServerIndeterminate,
                }}
                onChange={() => handleSelectAllServerFiles()}
              />
              <Paper
                sx={{
                  flex: 1,
                  boxShadow: theme.customShadows.md,
                  padding: "2px 6px",
                }}
              >
                <SearchInputs
                  value={searchLocalFiles}
                  handleSearch={(e) => setSearchLocalFiles(e.target.value)}
                  placeholder="Search file names"
                  colorBlue
                  onClear={() => setSearchLocalFiles("")}
                />
              </Paper>
            </Paper>
            <List
              sx={{
                flex: 1,
                gap: "1px",
                bgcolor: "background.paper",
                overflowY: "auto",
              }}
            >
              {localServerFilesLoading ? (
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
                filteredLocalServerFiles?.map((file, index) => {
                  const isSelected = !!selectedLocalFiles.find(
                    (x) => x.fileName === file.fileName
                  );
                  const labelId = `checkbox-list-label-${index}`;
                  return (
                    <ListItem
                      key={`${file.fileName} ${index}`}
                      sx={{
                        borderRadius: "8px",
                        boxShadow: theme.customShadows.md,
                      }}
                      disablePadding
                      secondaryAction={
                        <Typography
                          sx={{
                            color: "text.secondary",
                            fontSize: "13px",
                            fontStyle: "italic",
                            fontWeight: 500,
                          }}
                        >
                          {byteToUnitConverter(file.fileSize)}
                        </Typography>
                      }
                    >
                      <ListItemButton
                        role={undefined}
                        onClick={() => handleSelectLocalServerFile(file)}
                      >
                        <ListItemIcon
                          sx={{
                            minWidth: "fit-content",
                          }}
                        >
                          <Checkbox
                            edge="start"
                            checked={isSelected}
                            tabIndex={-1}
                            disableRipple
                            aria-labelledby={labelId}
                          />
                        </ListItemIcon>
                        <ListItemText
                          sx={{
                            fontWeight: 500,
                            fontSize: "14px",
                          }}
                          id={labelId}
                          primary={file.fileName}
                          slotProps={{
                            primary: {
                              sx: {
                                fontWeight: 500,
                                fontSize: "14px",
                                textOverflow: "ellipsis",
                                overflow: "hidden",
                                maxWidth: "222px",
                                whiteSpace: "pre",
                              },
                            },
                          }}
                        />
                      </ListItemButton>
                    </ListItem>
                  );
                })
              )}
              {filteredLocalServerFiles?.length === 0 &&
                !localServerFilesLoading && (
                  <Box
                    sx={{
                      width: "100%",
                      height: "100%",
                      display: "grid",
                      placeItems: "center",
                    }}
                  >
                    <Typography>No Files</Typography>
                  </Box>
                )}
            </List>
          </Stack>
          <Stack
            sx={{
              flex: 1,
              height: "100%",
              overflow: "auto",
              border: "4px solid",
              borderColor: "background.paper",
              borderRadius: "0px 0px 8px 8px",
              gap: "4px",
            }}
          >
            <Stack
              direction={"row"}
              alignItems={"center"}
              sx={{
                padding: "16px",
                gap: "8px",
                borderRadius: "4px",
                backgroundColor: "background.paper",
              }}
            >
              <DotComponent />
              <Typography
                variant="h1"
                sx={{ fontSize: "15px", fontWeight: "600" }}
              >
                Selected Files
              </Typography>
            </Stack>
            <Stack
              sx={{
                overflowY: "auto",
              }}
            >
              <TransitionGroup
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "4px",
                }}
              >
                {selectedLocalFiles.map((file, index) => (
                  <Collapse key={index}>
                    <Paper
                      key={index + file.fileName}
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        width: "100%",
                        justifyContent: "space-between",
                        padding: "8px 16px",
                        gap: "8px",
                        textOverflow: "ellipsis",
                        overflow: "hidden",
                        boxShadow:theme.customShadows.md
                      }}
                    >
                      <Typography
                        sx={{
                          flex: 1,
                        }}
                      >
                        {file.fileName}
                      </Typography>
                      <IconButton
                        onClick={() => handleSelectLocalServerFile(file)}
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
            </Stack>
          </Stack>
        </Stack>
      </Stack>
    </CommonModal>
  );
};

export default LocalServerFilesModal;
