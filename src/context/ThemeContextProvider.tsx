import React, { useEffect, useState } from "react";
import { ThemeProvider } from "@mui/material";
import {
  DEVICEVIEWBY_GROUP,
  LOGSVIEWBY_GROUP,
  TIMEFRAME_ARRAY,
  VIEWBY_GROUP,
} from "../utils/constants";
import type { AuthLoginCcs } from "../utils/types";
import { defaultDarkTheme, defaultLightTheme } from "../theme/DefaultTheme";
import { ThemeContext } from "./ThemeContext";
import type {
  Interface,
  InterfaceListResponse,
} from "../pages/interfaces/physical/interfaceInterfaces";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getInterfaces } from "../pages/interfaces/physical/physicalInterfaceService";
import { useCcsConfig } from "../hooks/useCcsConfig";
import { useZustandStore } from "./zustandStore";

type Props = {
  children: React.ReactNode;
};

const ThemeContextProvider = ({ children }: Props) => {
  const [viewBy, setViewBy] = useState(VIEWBY_GROUP.GRID_VIEW);
  const [deviceViewBy, setDeviceViewBy] = useState(
    DEVICEVIEWBY_GROUP.GRID_VIEW
  );
  const [logsViewBy, setLogsViewBy] = useState(LOGSVIEWBY_GROUP.TABLE_VIEW);
  const [mode, setMode] = useState<string>("DEFAULT_LIGHT_THEME");
  const [headerGrid, setHeaderGrid] = useState<number>(0);
  const [deviceHeaderGrid, setDeviceHeaderGrid] = useState<number>(0);
  const [logsHeaderGrid, setLogsHeaderGrid] = useState<number>(1);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [deviceRequestsDrawerOpen, setDeviceRequestsDrawerOpen] = useState<
    boolean
  >(false);
  const [deviceHeaderTitle, setDeviceHeaderTitle] = useState<string>(
    "All Devices"
  );
  const [openGlobalSnackBar, setOpenGlobalSnackBar] = useState<string>("");
  const currentTheme = (mode: string) => {
    let responseTheme =
      mode === "DEFAULT_LIGHT_THEME" ? defaultLightTheme : defaultDarkTheme;
    switch (mode) {
      case "DEFAULT_LIGHT_THEME":
        responseTheme = defaultLightTheme;
        return responseTheme;
      case "DEFAULT_DARK_THEME":
        responseTheme = defaultDarkTheme;
        return responseTheme;
      case "SECOND_LIGHT_THEME":
        responseTheme = defaultLightTheme;
    }
    return responseTheme;
  };
  const [user, setUser] = useState<AuthLoginCcs | null>(null);
  const [token, setToken] = useState<string | null>("");
  const { setIsCCsConnected} = useZustandStore();

    const {
      data: ccsConfig,
      isLoading: ccsLoading,
      isError: ccsError,
      error,
      refetch: refetchCcs,
    } = useCcsConfig();

    useEffect(() => {
      if (ccsConfig?.ccsStatus === "REGISTRATION_ACCEPTED" || ccsConfig?.ccsStatus === "DEREGISTRATION_PENDING") {
        setIsCCsConnected(true);
      } else {
        setIsCCsConnected(false);
      }
    }, [ccsConfig]);

  useEffect(() => {
    const sessionToken = sessionStorage.getItem("token");
    // const content = sessionStorage.getItem("content");
    setToken(sessionToken);
    // setUser(JSON.parse(content?.toString() || "{}"));
  }, []);

  

  // header methods
  const [headerIconSwitchView, setHeaderIconSwitchView] = useState<number>(0);

  return (
    <ThemeContext.Provider
      value={{
        mode,
        setMode,
        headerGrid,
        setHeaderGrid,
        deviceHeaderGrid,
        setDeviceHeaderGrid,
        logsViewBy,
        setLogsViewBy,
        logsHeaderGrid,
        setLogsHeaderGrid,
        viewBy,
        setViewBy,
        drawerOpen,
        setDrawerOpen,
        deviceViewBy,
        setDeviceViewBy,
        deviceRequestsDrawerOpen,
        setDeviceRequestsDrawerOpen,
        setDeviceHeaderTitle,
        deviceHeaderTitle,
        openGlobalSnackBar,
        setOpenGlobalSnackBar,
        user,
        setUser,
        token,
        setToken,
        // header methods
        headerIconSwitchView,
        setHeaderIconSwitchView,
      }}
    >
      <ThemeProvider theme={currentTheme(mode)}>{children}</ThemeProvider>
    </ThemeContext.Provider>
  );
};

export default ThemeContextProvider;
