import { createContext } from "react";
import type { AuthLoginCcs, LineDataType } from "../utils/types";

interface ThemeContextType {
  mode: string;
  setMode: (mode: string) => void;
  headerGrid: number;
  setHeaderGrid: (headerGrid: number) => void;
  viewBy: string;
  setViewBy: (viewBy: string) => void;
  deviceHeaderGrid: number;
  setDeviceHeaderGrid: (deviceHeaderGrid: number) => void;
  logsViewBy: string;
  setLogsViewBy: (logsViewBy: string) => void;
  logsHeaderGrid: number;
  setLogsHeaderGrid: (logsHeaderGrid: number) => void;
  deviceViewBy: string;
  setDeviceViewBy: (deviceViewBy: string) => void;
  drawerOpen: boolean;
  setDrawerOpen: (drawerOpen: boolean) => void;
  deviceRequestsDrawerOpen: boolean;
  setDeviceRequestsDrawerOpen: (DeviceRequestsDrawerOpen: boolean) => void;
  deviceHeaderTitle: string;
  setDeviceHeaderTitle: (text: string) => void;
  openGlobalSnackBar: string;
  setOpenGlobalSnackBar: (text: string) => void;
  user: AuthLoginCcs | null;
  setUser: (user: AuthLoginCcs | null) => void;
  token: string | null;
  setToken: (user: string) => void;

  // header methods
  headerIconSwitchView: number;
  setHeaderIconSwitchView: (value: number) => void;
}

export const ThemeContext = createContext<ThemeContextType>({
  mode: "",
  setMode: (mode: string) => {},
  headerGrid: 0,
  setHeaderGrid: (headerGrid: number) => {},
  viewBy: "",
  setViewBy: (viewBy: string) => {},
  deviceViewBy: "",
  setDeviceViewBy: (deviceViewBy: string) => {},
  deviceHeaderGrid: 0,
  setDeviceHeaderGrid: (deviceHeaderGrid: number) => {},
  logsViewBy: "",
  setLogsViewBy: (logsViewBy: string) => {},
  logsHeaderGrid: 0,
  setLogsHeaderGrid: (logsHeaderGrid: number) => {},
  drawerOpen: false,
  setDrawerOpen: (drawerOpen: boolean) => {},
  deviceRequestsDrawerOpen: false,
  setDeviceRequestsDrawerOpen: (DeviceRequestsDrawerOpen: boolean) => {},
  deviceHeaderTitle: "All Devices",
  setDeviceHeaderTitle: (text: string) => {},
  openGlobalSnackBar: "",
  setOpenGlobalSnackBar: (text: string) => {},
  user: null,
  setUser: () => {},
  token: "",
  setToken: (user: string) => "",

  // header methods
  headerIconSwitchView: 0,
  setHeaderIconSwitchView: (value: number) => {},
});
