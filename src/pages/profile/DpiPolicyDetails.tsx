import React, { useMemo, useState } from "react";
import type { DpiPolicy } from "./profileInterface";
import {
  Box,
  Paper,
  Typography,
  useTheme,
} from "@mui/material";
import SearchInputs from "../../components/SearchInputs";

type Props = {
  DpiPolicies: DpiPolicy[];
};

const DpiPolicyDetails = ({ DpiPolicies }: Props) => {
  const theme = useTheme();
  const [searchText, setSearchText] = useState<string>("");

  const filteredDpiPolicies = useMemo(() => {
    return DpiPolicies.filter(
      (policy) =>
        policy.name.toLowerCase().includes(searchText.toLowerCase())
    );
  }, [searchText, DpiPolicies]);

  return (
    <Box
      sx={{
        width: "100%",
        display: "flex",
        flexDirection: "column",
        gap: "8px",
        padding: "8px",
      }}
    >
      <Paper
        sx={{
          padding: "6px 10px",
        }}
      >
        <SearchInputs
          placeholder="Search DPI Policies"
          value={searchText}
          handleSearch={(e: any) => {
            setSearchText(e.target.value);
          }}
          colorBlue
        />
      </Paper>
      <Paper
        sx={{
          padding: "8px",
          transition: "0.4s height ease-in-out",
          transitionDelay: "0.1s",
        }}
      >
        <Box sx={{ display: "flex", flexDirection: "column", gap: "2px" }}>
          {filteredDpiPolicies && filteredDpiPolicies.length > 0 ? (
            filteredDpiPolicies.map((policy) => (
              <Box 
                key={policy.id}
                sx={{
                  padding: "6px 12px",
                  borderRadius: "4px",
                  backgroundColor: theme.palette.background.default,
                  boxShadow: theme.customShadows.sm,
                  display: "flex",
                  alignItems: "center",
                  height: "40px",
                  "&:hover": {
                    backgroundColor: theme.palette.action.hover,
                  }
                }}
              >
                <Typography variant="body2" fontWeight={500} sx={{ flex: 1 }}>
                  {policy.name}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  ID: {policy.id}
                </Typography>
              </Box>
            ))
          ) : (
            <Box sx={{ textAlign: "center", padding: "12px 0" }}>
              <Typography color="text.secondary" variant="body2">
                {searchText ? "No matching DPI policies found" : "No DPI policies available"}
              </Typography>
            </Box>
          )}
        </Box>
      </Paper>
    </Box>
  );
};

export default DpiPolicyDetails;
