import React, { type ReactNode } from "react";
import type { Subscriber } from "./subscriberInterfaces";
import AppDrawer from "../../components/AppDrawer";
import { Divider, Paper, Stack, Typography, useTheme } from "@mui/material";
import DotComponent from "../../components/DotComponent";
import { useNavigate } from "react-router-dom";

interface SectionProps {
  title: string;
  defaultComponent: ReactNode;
}

const Section = ({ title, defaultComponent }: SectionProps) => {
  const theme = useTheme();
  return (
    <Stack
      sx={{
        height: "inherit",
        borderRadius: "0px 0px 8px 8px",
        flex: 1,
      }}
    >
      <Paper
        sx={{
          padding: 2,
          borderRadius: "8px 8px 0px 0px",
          display: "flex",
          alignItems: "center",
          boxShadow: theme.customShadows.sm,
          justifyContent: "space-between",
          position: "relative",
          zIndex: 100,
        }}
      >
        <Stack direction={"row"} gap={1} alignItems={"center"}>
          <DotComponent />
          <Typography
            variant="h1"
            sx={{
              fontSize: "15px",
              fontWeight: 600,
            }}
          >
            {title}
          </Typography>
        </Stack>
        <Divider sx={{ zIndex: 1 }} />
      </Paper>

      <Stack
        sx={{
          // backgroundColor: "background.paper",
          height: "100%",
          flex: 1,
          borderRadius: "0px 0px 8px 8px",
          overflow: "hidden",
        }}
      >
        {defaultComponent}
      </Stack>
    </Stack>
  );
};

const BasicInfoKeys = ({
  keys,
  isLink,
  url,
}: {
  keys: string[];
  isLink?: boolean;
  url?: string;
}) => {
  const navigate = useNavigate();
  const theme = useTheme();
  return (
    <Stack
      sx={{
        minWidth: "150px",
        alignItems: "start",
        gap: 2,
        justifyContent: "space-between",
      }}
    >
      {keys.map((key, index) => {
        return (
          <Stack key={index} sx={{ minWidth: "150px", alignItems: "start" }}>
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: 600,
                color: isLink ? theme.palette.info.main : "text.secondary",
                textDecoration: isLink ? "underline" : "none",
                textTransform: "capitalize",
                cursor: isLink ? "pointer" : "default",
              }}
              onClick={isLink && url ? () => navigate(url) : undefined}
            >
              {key}
            </Typography>
          </Stack>
        );
      })}
    </Stack>
  );
};

const BasicInfoValues = ({ values }: { values: string[] }) => {
  return (
    <Stack
      sx={{
        minWidth: "150px",
        alignItems: "start",
        gap: 2,
        justifyContent: "space-between",
      }}
    >
      {values.map((value, index) => {
        return (
          <Stack key={index} sx={{ minWidth: "150px", alignItems: "start" }}>
            <Typography sx={{ fontSize: "15px", fontWeight: 500 }}>
              : {value}
            </Typography>
          </Stack>
        );
      })}
    </Stack>
  );
};

interface ViewSubscriberDetailsProps {
  isDrawerOpen: boolean;
  changeDrawerStatus: () => void;
  subscriber: Subscriber;
}

const ViewSubscriberDetails = ({
  isDrawerOpen,
  changeDrawerStatus,
  subscriber,
}: ViewSubscriberDetailsProps) => {
  const theme = useTheme();
  const basicInfoKeys = ["Sub ID", "Location", "IPv4", "IPv6"];
  const attachedFilesKeys = [
    "Profile Name",
    "DNS Safe Search",
    "URL File Attached",
  ];
  const assignedPlanKeys = ["Plan Name", "Download / Upload", "Applied On"];
  const appGroupBlockedKeys = ["App Groups"];

  const basicInfoValues = [
    subscriber.subscriberId,
    subscriber.country,
    subscriber.subscriberIps
      .filter((ip) => ip.ipType === "ipv4")
      .map((ip) => ip.ipaddress)
      .join(","),
    subscriber.subscriberIps
      .filter((ip) => ip.ipType === "ipv6")
      .map((ip) => ip.ipaddress)
      .join(","),
  ];
  const attachedFilesValues = ["Jaadu", "No", "John doe"];
  const assignedPlanValues = ["Jaadu", "100mbps", "John doe"];
  const appGroupBlockedValues = ["Jaadu"];

  return (
    <AppDrawer
      drawerOpen={isDrawerOpen}
      handleDrawerClose={changeDrawerStatus}
      title={`Sub ID: ${subscriber.subscriberId}` || "Subscriber Details"}
      content={
        <Stack gap={1} sx={{ width: "100%", height: "100%" }}>
          <Stack direction={"row"} gap={1} flexWrap={"wrap"}>
            {/* <Section
              title="Basic Information"
              defaultComponent={
                <Paper
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 2,
                    padding: 2,
                    borderRadius: "8px",
                    boxShadow: theme.customShadows.md,
                  }}
                >
                  <Stack direction={"row"} gap={1}>
                    <BasicInfoKeys
                      keys={basicInfoKeys}
                      url={`/subscriber/${subscriber.subscriberId}`}
                    />
                    <BasicInfoValues values={basicInfoValues} />
                  </Stack>
                </Paper>
              }
            /> */}
            <Section
              title="Attached Profile"
              defaultComponent={
                <Paper
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 2,
                    padding: 2,
                    borderRadius: "8px",
                    boxShadow: theme.customShadows.md,
                  }}
                >
                  <Stack direction={"row"} gap={1}>
                    <BasicInfoKeys
                      keys={attachedFilesKeys}
                      url={`/subscriber/${subscriber.subscriberId}`}
                    />
                    <BasicInfoValues values={attachedFilesValues} />
                  </Stack>
                </Paper>
              }
            />
          </Stack>
          <Stack direction={"row"} gap={1} flexWrap={"wrap"}>
            <Section
              title="Assigned Plan-Rate limiting"
              defaultComponent={
                <Paper
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 2,
                    padding: 2,
                    borderRadius: "8px",
                    boxShadow: theme.customShadows.md,
                  }}
                >
                  <Stack direction={"row"} gap={1}>
                    <BasicInfoKeys
                      keys={assignedPlanKeys}
                      url={`/subscriber/${subscriber.subscriberId}`}
                    />
                    <BasicInfoValues values={assignedPlanValues} />
                  </Stack>
                </Paper>
              }
            />
            <Section
              title="App Group Blocked"
              defaultComponent={
                <Paper
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 2,
                    padding: 2,
                    borderRadius: "8px",
                    boxShadow: theme.customShadows.md,
                    height: "100%",
                  }}
                >
                  <Stack direction={"row"} gap={1}>
                    <BasicInfoKeys
                      keys={appGroupBlockedKeys}
                      isLink={true}
                      url={`/app-group`}
                    />
                    <BasicInfoValues values={appGroupBlockedValues} />
                  </Stack>
                </Paper>
              }
            />
          </Stack>
        </Stack>
      }
    />
  );
};

export default ViewSubscriberDetails;
