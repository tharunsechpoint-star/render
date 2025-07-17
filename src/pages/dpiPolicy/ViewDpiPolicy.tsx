import {
  Box,
  Button,
  CircularProgress,
  FormControl,
  FormHelperText,
  Grid,
  OutlinedInput,
  Stack,
  Typography,
  useTheme,
} from "@mui/material";
import React, { Fragment, useEffect, useMemo, useRef, useState } from "react";
import AccordianTab from "../../components/AccordiaonTab";
import PanelItem from "../../components/PanelItem";
import { useQuery } from "@tanstack/react-query";
import { getDpiPolicyByName } from "./dpiPolicyService";
import SubscribersList from "./view/SubscribersList";
import ProfilesList from "./view/ProfilesList";
import AppGroupBlockList from "./view/AppGroupBlockList";
import AppGroupPlan from "./view/AppGroupPlan";

type ViewDpiPolicyProps = {
  name: string;
};

const ViewDpiPolicy = ({ name }: ViewDpiPolicyProps) => {
  const [value, setValue] = useState<number>(0);

  const {
    data: dpiPolicyData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["dpiPolicy", name],
    queryFn: () => getDpiPolicyByName(name),
    retry: (failureCount, error) => {
      if (!navigator.onLine) return false;
      return failureCount < 1;
    },
  });

  if (error) {
    return <div>Error loading DPI policy</div>;
  }

  const { basePlanPolicy, profile, subscribers, appGroupDpiPolicies, appGroupBlocks } =
    dpiPolicyData?.data || {};

  const tabsArr = [
    {
      label: "Subscriber List",
      value: 0,
      selectCount: 0,
    },
    {
      label: "Profile",
      value: 1,
      selectCount: 0,
    },
    {
      label: "App Group",
      value: 2,
      selectCount: 0,
    },
    {
      label: "Basic Plan Policy",
      value: 3,
      selectCount: 0,
    },
    {
      label: "App Group Plan Policy",
      value: 4,
      selectCount: 0,
    },
  ];

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };

  return isLoading ? (
    <Box sx = {{
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      height: "100%",
      width: "100%",
    }}>
      <CircularProgress />
    </Box>
  ) :(
    <Box
      sx={{
        p: "16px",
        display: "flex",
        flexDirection: "column",
        height: "100%",
        width: "100%",
        // overflowY: "auto",
      }}
    >
      <AccordianTab
        value={value}
        handleTabChange={handleTabChange}
        tabs={tabsArr}
        color="primary.main"
      />
      <Box
        sx={{
          backgroundColor: "background.paper",
          padding: "8px",
          borderRadius: "8px",
          flex: 1,
          height: "100%",
          overflowY: "auto",
        }}
      >
        <PanelItem value={value} index={0}>
          <Box
            sx={{
              flex: 1,
              height: "100%",
              backgroundColor: "background.paper",
              borderRadius: "8px",
            }}
          >
            <SubscribersList
              subscribers={dpiPolicyData?.data?.subscribers || []}
            />
          </Box>
        </PanelItem>
        <PanelItem value={value} index={1}>
          <Box
            sx={{
              flex: 1,
              height: "100%",
              backgroundColor: "background.paper",
              borderRadius: "8px",
            }}
          >
            <ProfilesList profiles={profile ? [profile] : []} />
          </Box>
        </PanelItem>
        <PanelItem value={value} index={2}>
          <Box
            sx={{
              flex: 1,
              height: "100%",
              backgroundColor: "background.paper",
              borderRadius: "8px",
            }}
          >
            <AppGroupBlockList
              appGroupBlocks={appGroupBlocks || []}
            />
          </Box>
        </PanelItem>
        <PanelItem value={value} index={3}>
          <Box
            sx={{
              backgroundColor: "background.contentBgColor",
              height: "100%",
              borderRadius: "8px",
              padding: "12px",
            }}
          >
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
                <strong>{basePlanPolicy?.name}</strong>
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
                  {basePlanPolicy?.uploadLimit}{" "}
                  {basePlanPolicy?.uploadLimitType}
                </strong>{" "}
                Download:{" "}
                <strong>
                  {basePlanPolicy?.downloadLimit}{" "}
                  {basePlanPolicy?.downloadLimitType}
                </strong>
              </Typography>
            </Box>
          </Box>
        </PanelItem>

        <PanelItem value={value} index={4}>
            <AppGroupPlan appGroupDpiPolicies={appGroupDpiPolicies || []} />
        </PanelItem>
      </Box>
    </Box>
  );
};

export default ViewDpiPolicy;
