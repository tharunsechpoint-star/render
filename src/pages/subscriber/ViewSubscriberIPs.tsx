import React, { useEffect, useMemo, useState } from "react";
import type { ChangeEvent } from "react";
import {
  Box,
  Drawer,
  Typography,
  IconButton,
  Tabs,
  Tab,
  TextField,
  List,
  ListItem,
  ListItemText,
  InputAdornment,
  Divider,
  Paper,
  alpha,
  useTheme,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import SvgComponent from "../../components/SvgComponent";
import type { Subscriber } from "./subscriberInterfaces";
import SearchInputs from "../../components/SearchInputs";
import { useQuery } from "@tanstack/react-query";
import { getSubscriberDetails } from "./subscriberService";

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`ip-tabpanel-${index}`}
      aria-labelledby={`ip-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ pt: 2 }}>{children}</Box>}
    </div>
  );
}

interface ViewSubscriberIPsProps {
  isDrawerOpen: boolean;
  changeDrawerStatus: (status: boolean) => void;
  subscriber: Subscriber;
}

const ViewSubscriberIPs: React.FC<ViewSubscriberIPsProps> = ({
  isDrawerOpen,
  changeDrawerStatus,
  subscriber,
}) => {
  const theme = useTheme();
  const [searchQuery, setSearchQuery] = useState("");

  const { data: subscriberDetails } = useQuery({
    queryKey: ["getSubscriberDetails", subscriber?.id],
    queryFn: () => getSubscriberDetails(Number(subscriber?.id)),
    select: (data) => data.data,
    enabled: !!subscriber?.id,
    retry: false,
  });

  // Handle search input change
  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(event.target.value);
  };

  const filteredIp = useMemo(() => {
    return (
      subscriberDetails?.ips.filter((ip) => {
        return ip.toLowerCase().includes(searchQuery.toLowerCase());
      }) || []
    );
  }, [subscriberDetails, searchQuery]);

  return (
    <Drawer
      anchor="right"
      open={isDrawerOpen}
      onClose={() => changeDrawerStatus(false)}
      PaperProps={{
        sx: {
          width: { xs: "100%", sm: 400 },
          height: "100%",
          borderTopLeftRadius: "8px",
          borderBottomLeftRadius: "8px",
        },
      }}
    >
      <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
        {/* Header */}
        <Paper
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "10px 16px",
            borderRadius: 0,
            boxShadow: theme.customShadows?.sm,
            zIndex: 2,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <Box
              sx={{
                borderRadius: "50%",
                width: "36px",
                height: "36px",
                backgroundColor: alpha("#00BCD4", 0.16),
                color: "#00BCD4",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <SvgComponent
                icon="visibility"
                style={{ fill: "currentcolor" }}
              />
            </Box>
            <Box>
              <Typography
                variant="h6"
                sx={{ fontWeight: 600, fontSize: "16px" }}
              >
                {subscriber?.subscriberId}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {subscriber?.name}
              </Typography>
            </Box>
          </Box>
          <IconButton onClick={() => changeDrawerStatus(false)} size="small">
            <CloseIcon />
          </IconButton>
        </Paper>

        {/* Content */}
        <Box
          sx={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
          }}
        >
          <Box sx={{ p: 2, overflow: "auto", flex: 1 }}>
            <SearchInputs
              placeholder="Search"
              value={searchQuery}
              handleSearch={handleSearchChange}
              colorBlue
              onClear={() => setSearchQuery("")}
            />
            {/* <TextField
              fullWidth
              placeholder="Search"
              value={searchQuery}
              onChange={handleSearchChange}
              variant="outlined"
              size="small"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                ),
              }}
              sx={{ mb: 2 }}
            /> */}
            <List disablePadding>
              {filteredIp.length > 0 ? (
                filteredIp.map((ip, index) => (
                  <ListItem key={index} divider={index < filteredIp.length - 1}>
                    <ListItemText primary={ip} />
                  </ListItem>
                ))
              ) : (
                <Typography variant="body2" sx={{ py: 2, textAlign: "center" }}>
                  {searchQuery
                    ? "No matching IPv4 addresses found"
                    : "No IPv4 addresses available"}
                </Typography>
              )}
            </List>
          </Box>
        </Box>
      </Box>
    </Drawer>
  );
};

export default ViewSubscriberIPs;
