import React from "react";
import {
  Paper,
  Box,
  Typography,
  Radio,
  Divider,
  FormControlLabel,
  useTheme,
} from "@mui/material";
import type { DeviceWithPolicies } from "../pages/webFiltering/UrlInterface";

interface DeviceViewCardProps {
  group: DeviceWithPolicies;
  isActive: boolean;
  index: number;
  allActiveType: "deviceGroups" | "devices";
  handleDeviceOrGroupClick: (
    group: DeviceWithPolicies | any,
    index: number,
    selectedType: "deviceGroups" | "devices"
  ) => void;
}

const DeviceViewCard: React.FC<DeviceViewCardProps> = ({
  group,
  isActive,
  allActiveType,
  index,
  handleDeviceOrGroupClick,
}) => {
  const theme = useTheme();
  return (
    <Paper
      key={group.id}
      sx={{
        cursor: "pointer",
        display: "flex",
        flexDirection: "column",
        gap: "8px",
        padding: "12px 10px",
        justifyContent: "space-between",
        alignItems: "center",
        borderRadius: "8px",
        textTransform: "capitalize",
        boxShadow: isActive ? theme.customShadows.md : theme.customShadows.sm,
        backgroundColor: isActive ? "initial" : theme.palette.action.selected,
        border: "1.5px solid",
        borderColor: isActive ? "primary.main" : "transparent",
        transition: "all 200ms ease-in",
        zIndex: 1,
      }}
      onClick={() => {
        handleDeviceOrGroupClick(group, index, allActiveType);
      }}
    >
      <Box
        sx={{
          width: "100%",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <FormControlLabel
          value={true}
          control={
            <Radio
              size="small"
              defaultChecked={true}
              color={group.applied ? "success" : "secondary"}
              sx={{
                padding: 0,
                marginRight: "4px",
              }}
            />
          }
          sx={{
            margin: "0px",
          }}
          slotProps={{
            typography: {
              color: "text.secondary",
              fontSize: "15px",
              fontWeight: "600",
              fontFamily: "Montserrat",
            },
          }}
          label={group.name}
        />
        {allActiveType === "deviceGroups" && (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 600,
              color: "text.secondary",
            }}
            noWrap
          >
            {group.deviceCount}
            <Typography
              component={"span"}
              sx={{
                fontSize: "12px",
                fontWeight: 500,
                color: "text.secondary",
                marginLeft: "4px",
              }}
            >
              Devices
            </Typography>
          </Typography>
        )}
      </Box>
      <Divider sx={{ width: "100%" }} />
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          width: "100%",
        }}
      >
        <Typography
          sx={{
            fontSize: "12px",
            fontWeight: 500,
            color: "text.secondary",
          }}
        >
          Blocking Policies
        </Typography>
        <Typography
          variant="h1"
          sx={{
            fontSize: "12px",
            fontWeight: 600,
            color: "text.primary",
          }}
        >
          {group.policyCount} Policies
        </Typography>
      </Box>
    </Paper>
  );
};

export default DeviceViewCard;
