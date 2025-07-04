import React, { useEffect, useState, useCallback } from "react";
import {
  Box,
  CircularProgress,
  Typography,
  Radio,
  Paper,
  Stack,
  IconButton,
} from "@mui/material";
import type { AppGroup, Plan, DpiPolicy } from "../dpiPolicyInterfaces";
import SearchInputs from "../../../components/SearchInputs";
import SvgComponent from "../../../components/SvgComponent";
import CloseIcon from "@mui/icons-material/Close";
import CustomAccordion from "../../../components/CustomAccordion";
import { useTheme } from "@mui/material/styles";
import { useToast } from "../../../components/snackBar/SnackBarComponent";
// Removed react-transition-group import to fix compatibility issues with React 18

const AppGroupPlan: React.FC<{
  selectedAppGroup: AppGroup | null;
  selectedBasePlan: Plan | null;
  isEditMode?: boolean;
  selectedDpiPolicy?: DpiPolicy | null;
  appGroupsWithPlansData: {
    all: {
      appGroups: AppGroup[];
      plans: Plan[];
    };
    selected: any[];
    grayOut: AppGroup[] | any;
  };
  isLoadingAppGroupsWithPlans: boolean;
  isErrorAppGroupsWithPlans: boolean;
  appGroupsWithPlansError: Error | null;
  handleAppGroupPlanPolicySelection: (policy: {
    [key: string]: { appGroup: AppGroup; plan: Plan };
  }) => void;
}> = ({
  selectedAppGroup,
  selectedBasePlan,
  isEditMode = false,
  selectedDpiPolicy,
  appGroupsWithPlansData,
  isLoadingAppGroupsWithPlans,
  isErrorAppGroupsWithPlans,
  appGroupsWithPlansError,
  handleAppGroupPlanPolicySelection,
}) => {
  const theme = useTheme();
  const { showToast } = useToast();
  // Initialize with data from localStorage if available, otherwise empty object
  const [selectedAppGroupState, setSelectedAppGroupState] = useState<{
    [key: string]: { appGroup: AppGroup; plan: Plan };
  }>(() => {
    try {
      const savedState = localStorage.getItem("selectedAppGroupPlanPolicy");
      if (savedState) {
        const parsedState = JSON.parse(savedState);
        if (Object.keys(parsedState).length > 0) {
          return parsedState;
        }
      }
    } catch (error) {
      console.error("Error loading initial app group plan state:", error);
    }
    return {};
  });
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [expandedAccordion, setExpandedAccordion] = useState<string | false>(
    false
  );

  // Using data passed from parent instead of making API call
  const isLoading = isLoadingAppGroupsWithPlans;
  const isError = isErrorAppGroupsWithPlans;
  const error = appGroupsWithPlansError;

  // Not tracking initialization from API anymore

  const handleAccordionChange = (appGroupId: string) => {
    setExpandedAccordion((prev) => (prev === appGroupId ? false : appGroupId));
  };

  const handlePlanSelect = useCallback((appGroup: AppGroup, plan: Plan) => {
    setSelectedAppGroupState((prev) => {
      const newState = { ...prev, [appGroup.id]: { appGroup, plan } };
      return newState;
    });
  }, []);

  // Effect to update parent when selectedAppGroupState changes
  useEffect(() => {
    // Always store in localStorage and update parent - even when empty
    // This ensures that when the last app group is removed, an empty object is passed to the parent
    localStorage.setItem(
      "selectedAppGroupPlanPolicy",
      JSON.stringify(selectedAppGroupState)
    );

    // Always notify the parent of state changes, including when it becomes empty
    handleAppGroupPlanPolicySelection(selectedAppGroupState);
  }, [selectedAppGroupState, handleAppGroupPlanPolicySelection]);

  const handleRemoveSelected = useCallback((appGroupId: string) => {
    setSelectedAppGroupState((prev) => {
      const newState = { ...prev };
      delete newState[appGroupId];
      return newState;
    });
  }, []);

  const handleSearch = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setSearchQuery(event.target.value);
    },
    []
  );

  // No need to refetch as parent manages API calls

  // Show error in snackbar if API returns an error
  useEffect(() => {
    if (appGroupsWithPlansError) {
      // Handle different error formats
      let errorMessage = "Failed to fetch app group plans";

      // First try standard error message
      if (appGroupsWithPlansError.message) {
        errorMessage = appGroupsWithPlansError.message;
      }

      // Then check for API-specific formats (using type assertion for TypeScript)
      const apiError = appGroupsWithPlansError as any;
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
  }, [appGroupsWithPlansError, showToast]);

  // Removed API initialization logic - only using localStorage

  // This useEffect has been moved and combined with the parent update effect above

  // Initial loading from localStorage is now handled in the useState initialization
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
            Select Application Group Plan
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
            Choose application groups from the list to apply the DPI policy.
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
        {isLoadingAppGroupsWithPlans ? (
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
                  placeholder="Search Application Groups"
                  value={searchQuery}
                  handleSearch={handleSearch}
                  onClear={() => setSearchQuery("")}
                />
              </Box>
            </Stack>
            <Box
              sx={{
                flex: 1,
                overflowY: "auto",
                // overflowX: "hidden",
                // maxHeight: "calc(100vh - 280px)", // Reduced height to ensure navigation buttons are visible
                // msOverflowStyle: "none", // Hide scrollbar in IE/Edge
                // scrollbarWidth: "none", // Hide scrollbar in Firefox
                // "&::-webkit-scrollbar": { display: "none" }, // Hide scrollbar in Chrome/Safari
              }}
            >
              {Array.isArray(appGroupsWithPlansData?.all?.appGroups) &&
                appGroupsWithPlansData.all.appGroups.map(
                  (appGroup: AppGroup) => (
                    <CustomAccordion
                      key={appGroup.id}
                      expanded={expandedAccordion === String(appGroup.id)}
                      onChange={() =>
                        handleAccordionChange(String(appGroup.id))
                      }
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
                              gap: "8px",
                              flex: 1,
                            }}
                          >
                            <SvgComponent
                              icon="apps"
                              style={{
                                fill: theme.palette.primary.main,
                              }}
                            />
                            <Typography>{appGroup.name}</Typography>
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
                          }}
                        >
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              padding: "0px 8px 2px 8px",
                              gap: "6px",
                            }}
                          ></Box>
                          <Box>
                            {Array.isArray(
                              appGroupsWithPlansData?.all?.plans
                            ) &&
                              appGroupsWithPlansData.all.plans.map(
                                (plan: Plan) => (
                                  <Paper
                                    key={`${appGroup.id}-${plan.id}`}
                                    sx={{
                                      display: "flex",
                                      alignItems: "center",
                                      padding: "8px",
                                      marginBottom: "4px",
                                      cursor: "pointer",
                                      transition: "all 0.3s ease", // Add transition for smoother UI
                                      boxShadow: "5px 5px 5px 5px #717171",
                                    }}
                                    onClick={() =>
                                      handlePlanSelect(appGroup, plan)
                                    }
                                  >
                                    <Radio
                                      checked={
                                        !!selectedAppGroupState[appGroup.id] &&
                                        selectedAppGroupState[appGroup.id].plan
                                          .id === plan.id
                                      }
                                    />
                                    <Box sx={{ flex: 1 }}>
                                      <Typography variant="body1">
                                        {plan.name}
                                      </Typography>
                                      <Typography variant="body2">
                                        Upload: {plan.uploadLimit}{" "}
                                        <span
                                          style={{
                                            textTransform: "capitalize",
                                          }}
                                        >
                                          {plan.uploadLimitType}
                                        </span>{" "}
                                        Download: {plan.downloadLimit}{" "}
                                        <span
                                          style={{
                                            textTransform: "capitalize",
                                          }}
                                        >
                                          {plan.downloadLimitType}
                                        </span>
                                      </Typography>
                                    </Box>
                                  </Paper>
                                )
                              )}
                          </Box>
                        </Box>
                      }
                    />
                  )
                )}

              {/* Grayed out app groups section - rendered directly below regular app groups with visual distinction */}
              {appGroupsWithPlansData?.grayOut &&
                Array.isArray(appGroupsWithPlansData.grayOut) &&
                appGroupsWithPlansData.grayOut.length > 0 && (
                  <>
                    {appGroupsWithPlansData.grayOut.map(
                      (appGroup: AppGroup) => (
                        <CustomAccordion
                          key={`grayed-${appGroup.id}`}
                          sx={{
                            opacity: 0.6,
                            pointerEvents: "none",
                            cursor: "not-allowed",
                            position: "relative",
                            // marginBottom: '4px'
                          }}
                          accordionSummary={
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                width: "100%",
                                paddingRight: "8px",
                              }}
                            >
                              <Box
                                sx={{
                                  width: "100%",
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "8px",
                                  flex: 1,
                                }}
                              >
                                <SvgComponent
                                  icon="apps"
                                  style={{
                                    fill: theme.palette.primary.main,
                                  }}
                                />
                                <Typography>{appGroup.name}</Typography>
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
                              }}
                            >
                              <Box
                                sx={{
                                  display: "flex",
                                  alignItems: "center",
                                  padding: "0px 8px 2px 8px",
                                  gap: "6px",
                                }}
                              ></Box>
                              <Box>
                                {Array.isArray(
                                  appGroupsWithPlansData?.all?.plans
                                ) &&
                                  appGroupsWithPlansData.all.plans.map(
                                    (plan: Plan) => (
                                      <Paper
                                        key={`grayed-${appGroup.id}-${plan.id}`}
                                        sx={{
                                          display: "flex",
                                          alignItems: "center",
                                          padding: "8px",
                                          marginBottom: "4px",
                                          cursor: "not-allowed",
                                          transition: "all 0.3s ease", // Add transition for smoother UI
                                        }}
                                      >
                                        <Radio
                                          checked={false}
                                          disabled={true}
                                          sx={{ opacity: 0.6 }}
                                        />
                                        <Box sx={{ flex: 1 }}>
                                          <Typography variant="body1">
                                            {plan.name}
                                          </Typography>
                                          <Typography variant="body2">
                                            Upload: {plan.uploadLimit}{" "}
                                            <span
                                              style={{
                                                textTransform: "capitalize",
                                              }}
                                            >
                                              {plan.uploadLimitType}
                                            </span>{" "}
                                            Download: {plan.downloadLimit}{" "}
                                            <span
                                              style={{
                                                textTransform: "capitalize",
                                              }}
                                            >
                                              {plan.downloadLimitType}
                                            </span>
                                          </Typography>
                                        </Box>
                                      </Paper>
                                    )
                                  )}
                              </Box>
                            </Box>
                          }
                        />
                      )
                    )}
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
                Selected Application Groups
              </Typography>
            </Stack>
          </Paper>
          <Box
            sx={{
              flex: 1,
              overflowY: "auto",
            }}
          >
            {Object.entries(selectedAppGroupState).map(
              ([appGroupId, { appGroup, plan }]) => (
                <Paper
                  key={appGroupId}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    padding: "8px",
                    marginBottom: "4px",
                    width: "100%",
                    justifyContent: "space-between",
                  }}
                  elevation={0}
                >
                  <Box
                    sx={{
                      width: "100%",
                      display: "flex",
                      alignItems: "center",
                      gap: "30px",
                      flex: 1,
                    }}
                  >
                    <SvgComponent
                      icon="apps"
                      style={{
                        fill: theme.palette.primary.main,
                      }}
                    />
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        flex: 1,
                        gap: "8px",
                      }}
                    >
                      <Typography variant="body1">{appGroup.name}</Typography>
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: "20px",
                        }}
                      >
                        <Typography variant="body1">{plan.name}</Typography>
                        <Typography variant="body2">
                          Upload: {plan.uploadLimit}{" "}
                          <span style={{ textTransform: "capitalize" }}>
                            {plan.uploadLimitType}
                          </span>
                        </Typography>

                        <Typography variant="body2">
                          Download: {plan.downloadLimit}{" "}
                          <span style={{ textTransform: "capitalize" }}>
                            {plan.downloadLimitType}
                          </span>
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                  <IconButton onClick={() => handleRemoveSelected(appGroupId)}>
                    <CloseIcon />
                  </IconButton>
                </Paper>
              )
            )}
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default AppGroupPlan;
