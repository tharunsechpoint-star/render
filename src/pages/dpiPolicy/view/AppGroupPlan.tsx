import React from "react";
import {
  Box,
  Typography,
} from "@mui/material";
import type {
  AppGroupDpiPolicy,
} from "../dpiPolicyInterfaces";

const AppGroupPlan: React.FC<{
  appGroupDpiPolicies: AppGroupDpiPolicy[];
}> = ({ appGroupDpiPolicies }) => {
  return (
    <>
      <Box
        sx={{
          backgroundColor: "background.contentBgColor",
          height: "100%",
          borderRadius: "8px",
          padding: "12px",
          gap: "12px",
        }}
      >
        {appGroupDpiPolicies?.map((appGroupDpiPolicy) => (
          <Box
            sx={{
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              gap: "12px",
              marginBottom: "12px",
              backgroundColor: "background.paper",
              borderRadius: "8px",
              padding: "12px",
            }}
          >
            <Box
              sx={{
                border: "1px solid #E0E0E0",
                borderRadius: "8px",
                backgroundColor: "background.paper",
                padding: "12px",
              }}
            >
              <Typography>{appGroupDpiPolicy?.appGroup?.name}</Typography>
            </Box>
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                gap: "12px",
                backgroundColor: "background.paper",
                padding: "12px",
                borderRadius: "8px",
              }}
            >
              <Typography
                variant="h1"
                sx={{
                  fontSize: "20px",
                  fontWeight: 400,
                  fontFamily: "Montserrat",
                  lineHeight: "100%",
                  color: "475467",
                }}
              >
                <strong>{appGroupDpiPolicy?.planPolicy?.name}</strong>
              </Typography>
              <Typography
                sx={{
                  fontFamily: "Inter",
                  fontSize: "17px",
                  fontWeight: 400,
                  lineHeight: "20px",
                  color: "475467",
                }}
              >
                Upload:{" "}
                <strong>
                  {appGroupDpiPolicy?.planPolicy?.uploadLimit}{" "}
                  {appGroupDpiPolicy?.planPolicy?.uploadLimitType}
                </strong>{" "}
                Download:{" "}
                <strong>
                  {appGroupDpiPolicy?.planPolicy?.downloadLimit}{" "}
                  {appGroupDpiPolicy?.planPolicy?.downloadLimitType}
                </strong>
              </Typography>
            </Box>
          </Box>
        ))}
      </Box>
    </>
  );
};

export default AppGroupPlan;
