import React, { useState, useEffect } from "react";
import {
  Box,
  CircularProgress,
  Typography,
  Radio,
  FormControlLabel,
  Stack,
  Checkbox,
  Paper,
  IconButton,
  useTheme,
} from "@mui/material";
import type { AppGroup, DpiPolicy } from "../dpiPolicyInterfaces";
import SearchInputs from "../../../components/SearchInputs";
import SvgComponent from "../../../components/SvgComponent";
import CloseIcon from "@mui/icons-material/Close";
import { useToast } from "../../../components/snackBar/SnackBarComponent";

interface AppGroupBlockProps {
  selectedAppGroup: AppGroup | null;
  onAppGroupSelected: (appGroup: AppGroup | null) => void;
  isEditMode?: boolean;
  selectedDpiPolicy?: DpiPolicy | null;
  isAppGroupTabOpened: boolean;
  appGroupsData: {
    all: AppGroup[];
    selected: AppGroup | null;
    grayOut: AppGroup[];
  };
  isLoading: boolean;
  error: Error | null;
}

const AppGroupBlock: React.FC<AppGroupBlockProps> = ({
  selectedAppGroup,
  onAppGroupSelected,
  isEditMode = false,
  selectedDpiPolicy,
  isAppGroupTabOpened,
  appGroupsData,
  isLoading,
  error,
}) => {
  const theme = useTheme();
  const { showToast } = useToast();
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [filteredAppGroups, setFilteredAppGroups] = useState<AppGroup[]>([]);

  // Filter app groups based on search query
  useEffect(() => {
    if (!appGroupsData || !appGroupsData.all) return;

    if (searchQuery.trim() === "") {
      setFilteredAppGroups(appGroupsData.all);
    } else {
      const filtered = appGroupsData.all.filter((group) =>
        group.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredAppGroups(filtered);
    }
  }, [searchQuery, appGroupsData.all]);

  // When the tab is opened or app groups data changes, update the filtered app groups
  useEffect(() => {
    if (isAppGroupTabOpened && appGroupsData?.all) {
      setFilteredAppGroups(appGroupsData.all);
    }
  }, [isAppGroupTabOpened, appGroupsData.all]);

  // Show error in snackbar if API returns an error
  useEffect(() => {
    if (error) {
      // Handle different error formats
      let errorMessage = "Failed to fetch app groups";

      // First try standard error message
      if (error.message) {
        errorMessage = error.message;
      }

      // Then check for API-specific formats (using type assertion for TypeScript)
      const apiError = error as any;
      if (apiError && apiError.data && apiError.data.message) {
        // Handle API response format {data: {message: "error message"}}
        errorMessage = apiError.data.message;
      } else if (
        apiError &&
        apiError.response &&
        apiError.response.data &&
        apiError.response.data.message
      ) {
        // Handle Axios error format
        errorMessage = apiError.response.data.message;
      }

      showToast(errorMessage, "error");
    }
  }, [error, showToast]);

  const handleAppGroupSelect = (appGroup: AppGroup) => {
    onAppGroupSelected(appGroup);
  };

  const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(event.target.value);
  };

  const handleRemoveSelected = () => {
    onAppGroupSelected(null);
  };

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        padding: "8px",
        backgroundColor: "background.contentBgColor",
        gap: "4px",
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: "10px",
          backgroundColor: "#fff",
          padding: "16px",
          borderTopLeftRadius: "12px",
          borderTopRightRadius: "12px",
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
              fontFamily: "Montserrat",
              lineHeight: "100%",
              color: "#000000",
            }}
          >
            Select App Group
          </Typography>
          <Typography
            sx={{
              fontFamily: "Inter",
              fontSize: "12px",
              fontWeight: 400,
              lineHeight: "20px",
              color: "475467",
            }}
          >
            Select one App Group to configure based on your network policy
            needs.
          </Typography>
        </Box>
      </Box>

      <Box
        sx={{
          display: "flex",
          gap: "8px",
          flex: 1,
          overflow: "hidden",
          maxHeight: "calc(100vh - 320px)",
        }}
      >
        {isLoading ? (
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              width: "50%",
              height: "50%",
            }}
          >
            <CircularProgress />
          </Box>
        ) : (
          <Box
            sx={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
            }}
          >
            {/* Error is now shown in snackbar instead of here */}
            <Stack
              sx={{
                height: "52px",
                backgroundColor: "background.paper",
                padding: "6px 16px",
                marginBottom: "4px",
              }}
              direction="row"
              alignItems="center"
            >
              <Box sx={{ flex: 1 }}>
                <SearchInputs
                  placeholder="Search App Group"
                  value={searchQuery}
                  handleSearch={handleSearch}
                  onClear={() => setSearchQuery("")}
                />
              </Box>
            </Stack>
            <Box sx={{ flex: 1, overflowY: "auto" }}>
              {Array.isArray(filteredAppGroups) &&
                filteredAppGroups.length > 0 &&
                // First render all available app groups
                filteredAppGroups.map((appGroup) => (
                  <Paper
                    key={appGroup.name}
                    sx={{
                      height: "56px",
                      p: 2,
                      mb: "4px",
                      display: "flex",
                      alignItems: "center",
                      cursor: "pointer",
                    }}
                    elevation={0}
                    onClick={() => handleAppGroupSelect(appGroup)}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        width: "100%",
                      }}
                    >
                      <Radio
                        checked={selectedAppGroup?.id === appGroup.id}
                        onChange={() => handleAppGroupSelect(appGroup)}
                      />

                      <Typography variant="subtitle1" sx={{ flex: 1 }}>
                        {appGroup.name}
                      </Typography>
                    </Box>
                  </Paper>
                ))}

              {/* Then render all grayed out app groups */}
              {Array.isArray(appGroupsData.grayOut) &&
                appGroupsData.grayOut.length > 0 && (
                  <>
                    {appGroupsData.grayOut.map((appGroup) => (
                      <Paper
                        key={`grayed-${appGroup.name}`}
                        sx={{
                          height: "56px",
                          p: 2,
                          mb: "4px",
                          display: "flex",
                          alignItems: "center",
                          cursor: "not-allowed",
                          opacity: 0.6,
                          position: "relative",
                          "&::after": {
                            content: '"This app group is used in another plan"',
                            position: "absolute",
                            bottom: "-20px",
                            left: "50%",
                            transform: "translateX(-50%)",
                            backgroundColor: "rgba(0,0,0,0.7)",
                            color: "white",
                            padding: "4px 8px",
                            borderRadius: "4px",
                            fontSize: "12px",
                            opacity: 0,
                            transition: "opacity 0.2s",
                            zIndex: 1,
                            pointerEvents: "none",
                            width: "max-content",
                          },
                          "&:hover::after": {
                            opacity: 1,
                          },
                        }}
                      >
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            width: "100%",
                          }}
                        >
                          <Radio checked={false} disabled={true} />
                          <Typography variant="subtitle1" sx={{ flex: 1 }}>
                            {appGroup.name}
                          </Typography>
                        </Box>
                      </Paper>
                    ))}
                  </>
                )}
            </Box>
          </Box>
        )}

        <Box
          sx={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            backgroundColor: "background.bgColor",
          }}
        >
          <Paper sx={{ p: 2, mb: "4px", height: "52px" }} elevation={0}>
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
                Selected App Group
              </Typography>
            </Stack>
          </Paper>
          <Box
            sx={{
              flex: 1,
              overflowY: "auto",
              borderRadius: 2,
              // p: 1,
              gap: "4px",
            }}
          >
            {selectedAppGroup && (
              <Paper
                key={selectedAppGroup?.id}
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
                  sx={{ display: "flex", alignItems: "center", width: "100%" }}
                >
                  <SvgComponent icon="apps" style={{ fill: "#717171" }} />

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
                    {selectedAppGroup?.name}
                  </Typography>
                </Box>
                <IconButton size="small" onClick={() => handleRemoveSelected()}>
                  <CloseIcon />
                </IconButton>
              </Paper>
            )}
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default AppGroupBlock;
