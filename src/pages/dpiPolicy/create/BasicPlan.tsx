import React, { useEffect, useState } from "react";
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
import type { BasePlan, DpiPolicy } from "../dpiPolicyInterfaces";
import SearchInputs from "../../../components/SearchInputs";
import SvgComponent from "../../../components/SvgComponent";
import CloseIcon from "@mui/icons-material/Close";
import { useToast } from "../../../components/snackBar/SnackBarComponent";

interface BasicPlanProps {
  selectedBasePlan: BasePlan | null;
  onBasicPlanSelected: (plan: BasePlan | null) => void;
  isEditMode?: boolean;
  selectedDpiPolicy?: DpiPolicy | null;
  isBasicPlanTabOpened: boolean;
  basicPlansData: {
    all: BasePlan[];
    selected: BasePlan | null;
    grayOut: BasePlan[];
  };
  isLoading: boolean;
  error: Error | null;
}

const BasicPlan: React.FC<BasicPlanProps> = ({
  selectedBasePlan,
  onBasicPlanSelected,
  isEditMode = false,
  selectedDpiPolicy,
  isBasicPlanTabOpened,
  basicPlansData,
  isLoading,
  error,
}) => {
  const { showToast } = useToast();
  const theme = useTheme();
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [filteredPlans, setFilteredPlans] = useState<BasePlan[]>([]);

  // Filter plans based on search query
  useEffect(() => {
    if (!basicPlansData || !basicPlansData.all) return;

    if (searchQuery.trim() === "") {
      setFilteredPlans(basicPlansData.all);
    } else {
      const filtered = basicPlansData.all.filter((plan) =>
        plan.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredPlans(filtered);
    }
  }, [searchQuery, basicPlansData.all]);

  // When the tab is opened or plans data changes, update the filtered plans
  useEffect(() => {
    if (isBasicPlanTabOpened && basicPlansData?.all) {
      setFilteredPlans(basicPlansData.all);

      // Show message in snackbar if no plans are available
      if (basicPlansData.all.length === 0 && !isLoading && !error) {
        showToast("No plans available.", "info");
      }
    }
  }, [isBasicPlanTabOpened, basicPlansData.all, isLoading, error, showToast]);

  // Show error in snackbar if API returns an error
  useEffect(() => {
    if (error) {
      // Handle different error formats
      let errorMessage = "Failed to fetch plans";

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

  const handlePlanSelect = (plan: BasePlan) => {
    onBasicPlanSelected(plan);
  };

  const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(event.target.value);
  };

  const handleRemoveSelected = () => {
    onBasicPlanSelected(null);
  };

  // No longer needed as we'll render lists separately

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
            Select Basic Plan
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
            Select one plan policy based on your network needs.
          </Typography>
        </Box>
      </Box>

      <Box sx={{ display: "flex", gap: "8px", flex: 1, overflow: "hidden" }}>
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
                  placeholder="Search Plan"
                  value={searchQuery}
                  handleSearch={handleSearch}
                  onClear={() => setSearchQuery("")}
                />
              </Box>
            </Stack>
            <Box sx={{ flex: 1, overflowY: "auto" }}>
              {Array.isArray(filteredPlans) &&
                filteredPlans.length > 0 &&
                // First render all available plans
                filteredPlans.map((plan) => (
                  <Paper
                    key={plan.name}
                    sx={{
                      height: "56px",
                      p: 2,
                      mb: "4px",
                      display: "flex",
                      alignItems: "center",
                      cursor: "pointer",
                      boxShadow: theme.customShadows.sm,
                      position: "relative",
                    }}
                    onClick={() => handlePlanSelect(plan)}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        width: "100%",
                      }}
                    >
                      <Radio
                        checked={selectedBasePlan?.id === plan.id}
                        onChange={() => handlePlanSelect(plan)}
                      />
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
                            fontWeight: 400,
                            fontFamily: "Montserrat",
                            lineHeight: "100%",
                            color: "475467",
                          }}
                        >
                          <strong>{plan.name}</strong>
                        </Typography>
                        <Typography
                          sx={{
                            fontFamily: "Inter",
                            fontSize: "12px",
                            fontWeight: 400,
                            lineHeight: "20px",
                            color: "475467",
                            textTransform: "capitalize",
                          }}
                        >
                          Upload:{" "}
                          <strong>
                            {plan.uploadLimit}{" "}
                            <span style={{ textTransform: "capitalize" }}>
                              {plan.uploadLimitType}
                            </span>
                          </strong>{" "}
                          Download:{" "}
                          <strong>
                            {plan.downloadLimit}{" "}
                            <span style={{ textTransform: "capitalize" }}>
                              {plan.downloadLimitType}
                            </span>
                          </strong>
                        </Typography>
                      </Box>
                    </Box>
                  </Paper>
                ))}

              {/* Then render all grayed out plans */}
              {Array.isArray(basicPlansData.grayOut) &&
                basicPlansData.grayOut.length > 0 && (
                  <>
                    {basicPlansData.grayOut.map((plan) => (
                      <Paper
                        key={`grayed-${plan.name}`}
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
                            content: '"This plan is used in another app group"',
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
                          <Radio checked={false} disabled={true} />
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
                                fontWeight: 400,
                                fontFamily: "Montserrat",
                                lineHeight: "100%",
                                color: "475467",
                              }}
                            >
                              <strong>{plan.name}</strong>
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
                              Upload:{" "}
                              <strong>
                                {plan.uploadLimit}{" "}
                                <span style={{ textTransform: "capitalize" }}>
                                  {plan.uploadLimitType}
                                </span>
                              </strong>{" "}
                              Download:{" "}
                              <strong>
                                {plan.downloadLimit}{" "}
                                <span style={{ textTransform: "capitalize" }}>
                                  {plan.downloadLimitType}
                                </span>
                              </strong>
                            </Typography>
                          </Box>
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
                Selected Plan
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
            {selectedBasePlan && (
              <Paper
                key={selectedBasePlan?.id}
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
                    {selectedBasePlan?.name}
                  </Typography>

                  <Typography variant="body2" sx={{ flex: 1 }}>
                    <strong>Upload:</strong> {selectedBasePlan?.uploadLimit}{" "}
                    <span
                      style={{
                        textTransform: "capitalize",
                        marginRight: "8px",
                      }}
                    >
                      {selectedBasePlan?.uploadLimitType}
                    </span>{" "}
                    <strong>Download:</strong> {selectedBasePlan?.downloadLimit}{" "}
                    <span style={{ textTransform: "capitalize" }}>
                      {selectedBasePlan?.downloadLimitType}
                    </span>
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

export default BasicPlan;
