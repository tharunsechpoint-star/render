import {
  Box,
  IconButton,
  Paper,
  Stack,
  Tooltip,
  Typography,
  useTheme,
} from "@mui/material";
import React, { useCallback, useEffect, useState } from "react";
import type { IconName, MenuType } from "../../utils/types";
import { v4 as uuidv4 } from "uuid";
import SvgComponent from "../../components/SvgComponent";
// import ALertMenu from "../../components/alerts/ALertMenu";
// import ALertListItem from "../../components/alerts/ALertListItem";
import { deleteNotifications, getNotificationsData } from "./sideNavService";
import { formatFullTimestamp } from "../../common/helper/helper";
// import { useNotifications } from "../../globalServices/NotifocationContext";

type Props = {
  open: boolean;
};

interface INotificationList {
  id: string;
  details: string;
  title: string;
  time: string;
}

const Alerts = ({ open }: Props) => {
  const theme = useTheme();
  // const { notifications, fetchNotifications }: any = useNotifications();
  const [anchorEl, setAnchorEl] = useState<Element | null>(null);
  const [selectedFilter, setSelectedFilter] = useState<MenuType>({
    id: uuidv4(),
    title: "Unread",
  });
  const [notificationList, setNotificationList] = useState<INotificationList[]>(
    []
  );
  const handleFilterMenu = (
    e: React.MouseEvent<HTMLButtonElement, MouseEvent>
  ) => {
    e.stopPropagation();
    clearAlerts();
    // setAnchorEl(e.currentTarget);
  };

  // useEffect(() => {
  //   fetchNotifications();
  // }, []);

  useEffect(() => {
    handleClose();
  }, [open]);

  useEffect(() => {
    // getNotificationApiCall();
    // const intervalId = setInterval(() => {
    //   getNotificationApiCall();
    // }, 10000);
    // return () => clearInterval(intervalId);
  }, []);

  const handleClose = () => {
    setAnchorEl(null);
  };
  const clearAlerts = async () => {
    const {data, msg} = await deleteNotifications();
    if (msg === "success") {
      getNotificationApiCall();
      sessionStorage.setItem("alertCount", data.length);
    }
  };
  const getNotificationApiCall = async () => {
    try {
      const { data, msg } = await getNotificationsData();
      // if (data.length) {
      //   data.length && sessionStorage.setItem("alertCount", data.length);
      // }
      if (msg === "success") {
        sessionStorage.setItem("alertCount", data.length);
        const newData = data.map((item: any) => ({
          id: item._id,
          details: item.details,
          title: item.title,
          time: formatFullTimestamp(item.timestamp),
        }));
        setNotificationList(newData);
      }
    } catch (error) {}
  };
  // const MenuItemsArray: MenuType[] = [
  //   {
  //     id: uuidv4(),
  //     title: "Unread and Read",
  //   },
  //   {
  //     id: uuidv4(),
  //     title: "Unread",
  //   },
  //   {
  //     id: uuidv4(),
  //     title: "Archived",
  //   },
  //   {
  //     id: uuidv4(),
  //     title: "Performance",
  //   },
  //   {
  //     id: uuidv4(),
  //     title: "Security",
  //   },
  //   {
  //     id: uuidv4(),
  //     title: "critical @Severity",
  //   },
  //   {
  //     id: uuidv4(),
  //     title: "Warning @Severity",
  //   },
  // ];
  // const notificationAlerts = [
  //   {
  //     id: uuidv4(),
  //     icon: "devices" as IconName,
  //     title: "Device Requests",
  //     time: "1 day ago",
  //     content: "Check device Requests for the Device /n management.",
  //     color: "primary.light",
  //   },
  //   {
  //     id: uuidv4(),
  //     icon: "speed" as IconName,
  //     title: "Network Performance",
  //     time: "yeturday 2:30pm",
  //     content: "Check device Requests for the Device /n management.",
  //     color: "secondary.light",
  //   },
  // ];
  return (
    <Stack
      direction={"column"}
      sx={{
        padding: "24px",
        height: "100%",
        overflowY: "hidden",
      }}
      spacing={"16px"}
    >
      <Stack
        direction="row"
        justifyContent={"space-between"}
        alignItems={"center"}
      >
        <Typography
          sx={{
            fontFamily: "Montserrat",
            fontWeight: "500",
            fontSize: "20px",
          }}
        >
          Alerts
        </Typography>
        <Box>
          <Tooltip title="Clear Notifications">
            <IconButton onClick={(e) => handleFilterMenu(e)}>
              <SvgComponent icon="clear" style={{ fill: "currentcolor" }} />
            </IconButton>
          </Tooltip>
          {/* <ALertMenu
            handleClose={handleClose}
            anchorEl={anchorEl}
            MenuItemsArray={MenuItemsArray}
            selectedFilter={selectedFilter}
            setSelectedFilter={setSelectedFilter}
          /> */}
        </Box>
      </Stack>

      {/* <Stack direction={"column"} spacing={"1px"} flex={1}>
        {notificationAlerts.map((item) => (
          <ALertListItem
            key={item.id}
            icon={item.icon}
            title={item.title}
            time={item.time}
            content={item.content}
            bgColor={item.color}
          />
        ))}
      </Stack> */}
      <Stack
        direction="column"
        spacing="1px"
        flex={1}
        sx={{ maxWidth: "420px", overflowY: "auto" }}
        gap={1}
      >
        {notificationList.length === 0 && (
          <Typography sx={{ fontWeight: "500", color: "text.secondary" }}>
            No Alerts
          </Typography>
        )}
        {notificationList.map((notification) => (
          <Paper key={notification.id} sx={{ padding: "16px" }}>
            <Box
              display="flex"
              justifyContent="space-between"
              sx={{
                // backgroundColor: "background.bgColor",
                // boxShadow: theme.customShadows.sm,
                fontFamily: "Montserrat",
                fontWeight: "500",
                // padding: "16px",
                marginBottom: "12px",
              }}
              // p={1}
            >
              <Box
                sx={{
                  display: "flex",
                  gap: "8px",
                  color: "text.primary",
                  fontWeight: "600",
                  fontSize: "15px",
                }}
              >
                <SvgComponent icon="devices" style={{ fill: "currentcolor" }} />
                {notification.title}
              </Box>
              <Box
                sx={{
                  fontWeight: "500",
                  fontFamily: "Inter",
                  fontSize: "12px",
                  color: "text.secondary",
                }}
              >
                {notification.time}
              </Box>
            </Box>
            <Box display="flex">
              <Box flex={1}>
                <Box
                  sx={{
                    fontWeight: "400",
                    fontFamily: "Montserrat",
                    fontSize: "14px",
                  }}
                >
                  {notification.details}
                </Box>
              </Box>
            </Box>
          </Paper>
        ))}
      </Stack>
    </Stack>
  );
};

export default Alerts;
