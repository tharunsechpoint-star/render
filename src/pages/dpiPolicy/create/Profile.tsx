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
import type { DpiPolicy, DpiPolicyProfile } from "../dpiPolicyInterfaces";
import SearchInputs from "../../../components/SearchInputs";
import SvgComponent from "../../../components/SvgComponent";
import CloseIcon from "@mui/icons-material/Close";

interface ProfileProps {
  handleProfileSelection: (profile: DpiPolicyProfile | null) => void;
  isEditMode?: boolean;
  selectedDpiPolicy?: DpiPolicy | null;
  isProfileTabOpened: boolean;
  profilesData?: { all: DpiPolicyProfile[]; selected: DpiPolicyProfile[] };
  isLoading?: boolean;
  error?: Error | null;
}

const Profile: React.FC<ProfileProps> = ({
  handleProfileSelection,
  isEditMode = false,
  selectedDpiPolicy,
  isProfileTabOpened,
  profilesData = { all: [], selected: [] },
  isLoading = false,
  error = null,
}) => {
  const theme = useTheme();
  // Initialize selectedProfile state using the logic provided by the parent or from localStorage
  const [
    selectedProfile,
    setSelectedProfile,
  ] = useState<DpiPolicyProfile | null>(() => {
    // Try to get from localStorage first
    try {
      const storedProfile = localStorage.getItem("selectedProfile");
      if (storedProfile && storedProfile !== "null") {
        const parsed = JSON.parse(storedProfile);
        if (parsed && parsed.id) {
          return parsed;
        }
      } else {
        return null;
      }
    } catch (e) {
      console.error("Error parsing profile from localStorage during init:", e);
    }

    // If we don't have localStorage data but we're in edit mode with a policy, use that
    if (isEditMode && selectedDpiPolicy?.profile) {
      return selectedDpiPolicy.profile;
    }

    return null;
  });

  // When tab is opened or changes, check for updated localStorage data
  useEffect(() => {
    if (isProfileTabOpened) {
      try {
        const storedProfile = localStorage.getItem("selectedProfile");
        if (storedProfile && storedProfile !== "null") {
          // We have a non-null profile in localStorage
          const parsed = JSON.parse(storedProfile);
          if (parsed && parsed.id) {
            setSelectedProfile(parsed);
            handleProfileSelection(parsed);
          }
        } else {
          setSelectedProfile(null);
        }
      } catch (error) {
        console.error(
          "Error parsing profile from localStorage on tab switch:",
          error
        );
      }
    }
  }, [isProfileTabOpened]);

  const [searchQuery, setSearchQuery] = useState<string>("");

  // // Using profiles data from props instead of making API call
  const profiles =
    selectedDpiPolicy?.name === "SHUNTING Policy"
      ? profilesData?.selected || []
      : profilesData?.all || [];
  const isError = !!error;

  // Removed the useEffect that updates localStorage on selectedProfile changes
  // Now we only update localStorage explicitly when a profile is selected or removed
  const handleProfileSelect = (profile: DpiPolicyProfile) => {
    // Log only essential information

    // Create a clean copy to ensure we don't have reference issues
    const cleanProfile = { ...profile };

    // Update in this order to ensure consistency: state, parent, localStorage
    setSelectedProfile(cleanProfile);
    handleProfileSelection(cleanProfile);
    localStorage.setItem("selectedProfile", JSON.stringify(cleanProfile));
  };

  const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(event.target.value);
  };

  const handleRemoveSelected = () => {
    setSelectedProfile(null);
    handleProfileSelection(null);
    // Use null directly instead of JSON.stringify(null) to make debugging clearer
    localStorage.removeItem("selectedProfile");
  };

  // Notify parent of initial state on mount
  useEffect(() => {
    // Ensure parent knows our initial state
    handleProfileSelection(selectedProfile);
  }, []); // Empty dependency array = run once on mount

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
        {/* This is just for UI appearance, always checked */}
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
            Select Profile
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
            Select one Profile Group to configure the profile based on your
            network policy needs.
          </Typography>
        </Box>
      </Box>

      <Box sx={{ display: "flex", gap: "8px", flex: 1, overflow: "hidden" }}>
        {/* Left column: Application Groups */}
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
            {isError && (
              <Typography color="error">
                {error?.message || "Failed to fetch profiles"}
              </Typography>
            )}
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
                  placeholder="Search Profile"
                  value={searchQuery}
                  handleSearch={handleSearch}
                />
              </Box>
            </Stack>
            <Box sx={{ flex: 1, overflowY: "auto" }}>
              {profiles.map((profile) => (
                <Paper
                  key={profile.name}
                  sx={{
                    height: "52px",
                    p: 2,
                    mb: "4px",
                    display: "flex",
                    alignItems: "center",
                    cursor: "pointer",
                  }}
                  elevation={0}
                  onClick={() => handleProfileSelect(profile)}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      width: "100%",
                    }}
                  >
                    <Radio
                      checked={
                        !!selectedProfile &&
                        (selectedProfile?.name === profile.name ||
                          selectedProfile?.id === profile?.id ||
                          String(selectedProfile?.id) === String(profile?.id))
                      }
                      onChange={() => handleProfileSelect(profile)}
                    />
                    {/* Move debug logging to useEffect instead of in JSX */}

                    <Typography variant="subtitle1" sx={{ flex: 1 }}>
                      {profile.name}
                    </Typography>
                  </Box>
                </Paper>
              ))}
            </Box>
          </Box>
        )}

        {/* Right column: Selected Application Groups */}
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
                Selected Profile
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
            {selectedProfile && (
              <Paper
                key={selectedProfile?.id}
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
                    {selectedProfile?.name}
                  </Typography>
                </Box>
                <IconButton
                  size="small"
                  disabled={selectedDpiPolicy?.name === "SHUNTING Policy"}
                  onClick={() => handleRemoveSelected()}
                >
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

export default Profile;
