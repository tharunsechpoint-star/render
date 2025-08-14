import type { ButtonProps } from "@mui/material";
import type { ReactElement } from "react";

export interface ConfigGlobalObjectItem {
  path?: string;
  title: string;
  subItems?: ConfigGlobalObjectItem[];
}

interface AuthCcsResult {
  token: string;
  clientId: string;
  header: JwtHeader;
  content: JwtContent;
  signature: JwtSignature;
  signed: string;
}

interface JwtHeader {
  alg: string;
  typ: string;
  kid: string;
}

export interface JwtContent {
  exp: number;
  iat: number;
  jti: string;
  iss: string;
  aud: string[];
  sub: string;
  typ: string;
  azp: string;
  session_state: string;
  acr: string;
  realm_access: RealmAccess;
  resource_access: ResourceAccess;
  scope: string;
  sid: string;
  email_verified: boolean;
  name: string;
  preferred_username: string;
  given_name: string;
}

interface RealmAccess {
  roles: string[];
}

interface ResourceAccess {
  account: {
    roles: string[];
  };
}

interface JwtSignature {
  type: string;
  data: number[];
}

export interface AuthLoginCcs {
  result: AuthCcsResult;
  idleTimeout: string;
  data: {
    username: string;
    name: string;
  };
}

export interface MainHeaderProps {
  childrenTop: React.ReactNode;
  childrenBottom: React.ReactNode;
  moreChildren?: React.ReactNode;
  // childrenRight:  React.JSX.Element[];
}

export interface TablePaginationActionsProps {
  count: number;
  page: number;
  rowsPerPage: number;
  onPageChange: (
    event: React.MouseEvent<HTMLButtonElement>,
    newPage: number
  ) => void;
}

export type SubMenu =
  | "Config"
  | "Analysis"
  | "Alerts"
  | "Logs"
  | "Networks"
  | "settings"
  | "Monitor";

export interface HeaderBtnProp {
  title: string;
  disabled?: boolean;
  icon?: IconName;
  bgcolor?: any;
  color?: ButtonProps["color"];
  // handleOnclick?: () => void;
  btnType?: "button" | "submit" | "reset";
  handleOnclick?: (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => void;
  apiLoading?: boolean;
  progressColor?: string;
  fontSize?: string;
  sx?: ButtonProps["sx"]; // Use ButtonProps['sx'] for styling
  // Allow any other ButtonProps to be passed
  buttonProps?: ButtonProps;
  iconVariant?: boolean;
  btnTitleElement?: ReactElement;
}

export interface HeaderIconBtnProp {
  // icon: JSX.Element;
  icon: IconName;
  title?: string;
  toolTip?: string;
  handleOnclick?: () => void;
}

export interface HeaderBtnGroupProps {
  icons: {
    // icon: React.JSX.Element;
    icon: IconName;
    toolTip: string;
    view: string;
  }[];
  handleOnClick: (Item: groupBtnIconProps, i: number) => void;
  color: "primary" | "secondary";
  header: number;
}
export interface groupBtnIconProps {
  // icon: React.JSX.Element;
  icon: IconName;
  toolTip: string;
  view: string;
}

export interface DrawerOpen {
  isOpen: boolean;
}

export interface DrawerMenuItemProps {
  title: string;
  icon: IconName;
  children?: (
    open: boolean,
    setOpen: (open: boolean) => void
  ) => React.ReactNode;
  active: boolean;
  handleMenuClick: () => void;
  iconColor?: string;
  textColor?: string;
  isAnalysis?: boolean;
  badge?: boolean;
}

export interface InsiteStatProps {
  title: string;
  value: number;
  unit: string;
  tooltip: string;
  trendUp: boolean;
  handleClick: () => void;
  selected: boolean;
}

export interface LinearStatProps {
  title: string;
  value: number;
  unit: string;
  progressValue: number;
}

export interface MenuItemProp {
  image?: boolean;
  icon?: IconName;
  link?: string;
  title?: string;
  active?: boolean;
  children?: React.ReactNode;
  logout?: boolean;
  handleLogout?: () => void;
  hasRadius?: boolean;
  handleClick?: () => void;
  iconColor?: string;
  textColor?: string;
}

export interface SummaryCardProp {
  title: string;
  trendingUp?: boolean;
  value: number;
}
export interface SummaryCardWithGridProps {
  summaryData: (
    | { title: string; trendingUp: boolean; value: number | string }
    | { title: string; value: number | string; trendingUp?: undefined }
  )[];
}

export interface TrendingIconProps {
  trendingUp?: boolean;
  width: number;
  height: number;
}

export interface MenuDrawerProps {
  open: boolean;
  children: React.ReactNode;
  handleClose: () => void;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

export interface FilterBottomProps {
  selectedTimeframe: string;
  onChangeHandle: (index: number) => void;
}

export interface ApiResponse {
  msg: string;
  data: Metric[];
}

export interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

export interface LineChartProps {
  myWidth: number;
  myHeight: number;
  selectedTimeframe: string;
}

export type LineDataType = {
  date: Date;
  dateTime: number;
  metric1: number;
  metric2: number;
};

export interface StackedBar {
  date?: Date;
  dateTime: string;
  actualSize: number;
  compressedSize: number;
  compressionRatio: number;
}

export interface TotalIpdr {
  date?: Date;
  timestamp: number;
  ipdrSessions: number;
}
export interface urlCount {
  date?: Date;
  timestamp: number;
  urlBlockedSessions: number;
}
export interface CompressionData {
  actualSize: number;
  compressedSize: number;
  compressionRatio: number;
  dateTime: string;
}

export interface Metric {
  timestamp: number; // Ensure this matches the type you intend to use in your chart
  ipdrCountCcs: number;
  ipdrCountAig?: number;
  date?: Date;
}

export interface AreaChartWithRechartProps {
  selectedTimeframe: string;
  width: number;
  height: number;
}

export interface Dimensions {
  width: number;
  height: number;
}

export type IconName =
  | "transactionTime"
  | "retransmission"
  | "blockedSessions"
  | "windowSize"
  | "jitter"
  | "txBytes"
  | "rxBytes"
  | "latency"
  | "latency"
  | "packetLoss"
  | "throughput"
  | "clear"
  | "checkCircle"
  | "storage"
  | "mainLogo"
  | "personSearch"
  | "restart"
  | "eventNote"
  | "download_2"
  | "public"
  | "widgets"
  | "account"
  | "lastPage"
  | "firstPage"
  | "arrowLeft"
  | "arrowRight"
  | "list"
  | "upload"
  | "description"
  | "draft"
  | "manageAccounts"
  | "logout"
  | "fluentRequest"
  | "fluentResponse"
  | "speed"
  | "devices"
  | "globeUser"
  | "home"
  | "dashboard"
  | "settings"
  | "config"
  | "reports"
  | "notifications"
  | "light_mode"
  | "dark_mode"
  | "logs"
  | "table_chart_view"
  | "grid_view"
  | "filter_list"
  | "edit"
  | "more_vert"
  | "sharp_edge"
  | "rounded_edge"
  | "fullscreen"
  | "infoOutline"
  | "keyboard_arrow_up"
  | "keyboard_arrow_down"
  | "settingsInputHdmi"
  | "add_circle"
  | "insertChart"
  | "folder"
  | "top_panel_open"
  | "syncAlt"
  | "top_panel_close"
  | "map"
  | "app_registration"
  | "settingsBrightness"
  | "visibility"
  | "visiblityOff"
  | "search"
  | "warning"
  | "info"
  | "chevronRight"
  | "chevronLeft"
  | "critical"
  | "HealthAndSaftey"
  | "arrowForwardIos"
  | "ExpandMore"
  | "dropDown"
  | "close"
  | "save"
  | "modalSpiral"
  | "apps"
  | "threshold"
  | "ipAddress"
  | "shiledAndPerson"
  | "add"
  | "preliminary"
  | "pace"
  | "bell"
  | "acute"
  | "sync"
  | "check"
  | "hub"
  | "attachFiles"
  | "security"
  | "filter_alt"
  | "syncProblem"
  | "maximize"
  | "minimize"
  | "arrowDropDown"
  | "rule"
  | "send"
  | "actionKey"
  | "encrypted"
  | "bolt"
  | "gppBad"
  | "verifiedUser"
  | "stepInto"
  | "radiobuttonchecked"
  | "radiobuttonRed"
  | "radiobuttonGreen"
  | "radiobuttoncheckedDefault"
  | "shield"
  | "radiobuttonCofy"
  | "leftPanelClose"
  | "leftPanelOpen"
  | "generic"
  | "tunel"
  | "mobile"
  | "networkmanagement"
  | "web"
  | "sharehosting"
  | "healthandfitness"
  | "finance"
  | "booksmagazines"
  | "m2miot"
  | "organizers"
  | "browsers"
  | "wallet"
  | "smarthome"
  | "fooddrink"
  | "peerToPeer"
  | "business"
  | "messaging"
  | "remotecontrol"
  | "database"
  | "conference"
  | "deprecated"
  | "advertisementanalyticservice"
  | "cloucdnservice"
  | "traveltransportation"
  | "audioentertainment"
  | "devicesecurity"
  | "enterpriseservices"
  | "removed"
  | "certificateauthority"
  | "developmenttoolsservices"
  | "gaming"
  | "ecommerce"
  | "streaming"
  | "mail"
  | "filetransfer"
  | "social"
  | "industrial"
  | "news"
  | "navigation"
  | "pornography"
  | "education"
  | "multimediaservices"
  | "appStoresupdates"
  | "moved"
  | "virtualaugmentedreality"
  | "searchengine"
  | "dateRange"
  | "delete"
  | "golf"
  | "loginBg"
  | "user"
  | "userGroup"
  | "guide"
  | "bolt"
  | "dragindicator"
  | "rule"
  | "inputHdmi"
  | "nat"
  | "tcpSyn"
  | "deployedCode"
  | "bolt"
  | "trendingUp"
  | "trendingDown"
  | "cards"
  | "laptopMac"
  | "webTraffic"
  | "personBook"
  | "bugsReports"
  | "menu"
  | "shieldLock"
  | "systemUpdate"
  | "image"
  | "trendingFlat"
  | "upload"
  | "arrowUpward"
  | "urlFile"
  | "facebook"
  | "flickr"
  | "instagram"
  | "netflix"
  | "spotify"
  | "tiktok"
  | "tinder"
  | "twitch"
  | "vimeo"
  | "youtube"
  | "voip"
  | "noDataLogo"
  | "webFilter"
  | "straightUpwards"
  | "arrowBack"
  | "location"
  | "viewMore"
  | "page"
  | "profile"
  | "dpiPolicy"
  | "refresh"
  | "tableRows"
  | "alarm"
  | "manufacturing"
  | "powerSettings"
  | "file07"
  | "shunting"
  | "uploadFile"
  | "annotationAlerts"
  | "lock"
  | "taskAlt"
  | "schedule"
  | "pcapGenerator"
  | "playArrow"
  | "stop"
  | "monitor"
  | "cached"
  | "container"
  | "signalCellular"
  | "terminal"
  | "penSize"
  | "pause"
  | "descriptionOutline";

export interface DeviceGroupCardProps {
  deviceGroupName: string;
  deviceGroupCount: number;
  status: IconName;
  deviceGroupHealthScore: number;
  numberOfNotifications: number;
}
export interface Column {
  id: "host_name" | "ip_address" | "location" | "sync_status" | "reachability";
  label: string;
  minWidth?: number;
  align?: "right" | "left" | "center";
}

export interface DeviceGroupColumn {
  id: "Device Group Name" | "Count" | "Score" | "sync_status" | "Traffic Stats";
  label: string;
  minWidth?: number;
  align?: "right" | "left" | "center";
}

export interface DeviceViewData {
  _id: number;
  deviceGroupName: string;
  deviceGroupCount: number;
  status: IconName;
  deviceGroupHealthScore: number;
  numberOfNotifications: number;
}
export interface DeviceViewTableData {
  _id: number;
  deviceGroupName: string;
  deviceGroupCount: number;
  deviceHealth: string;
  sync: IconName;
  stats: string;
}

export interface Data {
  id?: string;
  host_name: string;
  ip_address: string;
  location: string;
  sync_status: IconName;
  stage: string;
  reachability: string;
}

export interface DeviceGroupCardDataProps {
  deviceGroupName: string;
  deviceGroupCount: number;
  status: "info" | "warning" | "critical";
  deviceGroupHealthScore: number;
  numberOfNotifications: number;
}

export type DeviceRequestTableData = {
  host_name: string;
  ip_address: string;
  location: string;
  id?: string;
  aig_id?: string;
};
export type MenuType = {
  id: string;
  title: string;
};

export type DeviceListData = {
  discoveredTimestamp: number;
  hostname: string;
  ip_address: string;
  isDeleted: boolean;
  location: string;
  aig_id: string;
  stage: "WRITE_ERASING" | "SYSTEM_RESTARTING" | "BOOTING_UP";
  reachability: string;
  reachabilityStatus: number;
  registeredTimestamp: number;
  secIpAddress: string;
  status: number;
  _id: string;
};

export interface Config {
  devices: DeviceListData[];
  status: boolean;
}
export interface Chunks {
  init: string;
  afterInit: string;
}

export interface Device {
  _id: string;
  aig_id: string;
  hostname: string;
  ip_address: string;
  location: string;
  status: number;
  discoveredTimestamp: number;
  secIpAddress: string;
  isDeleted: boolean;
  __v: number;
  registeredTimestamp: number;
}

export interface MockSctpPolicy {
  idDeleted: boolean;
  _id: string;
  deviceGroupId: string;
  name: string;
  description: string;
  sourceIp: string;
  destinationIp: string;
  sourcePort: number;
  destinationPort: number;
  natSourceIp: string;
  natDestinationIp: string;
  __v: number;
  initChunks: any[]; // You can specify a more precise type if you know what initChunks contains
}

export interface SctpPolicy {
  _id: string;
  deviceGroupId: string;
  name: string;
  description: string;
  sourceIp: string;
  destinationIp: string;
  sourcePort: number;
  destinationPort: number;
  natSourcePort: number;
  natDestinationPort: number;
  deleted: boolean;
  natSourceIp: string;
  natDestinationIp: string;
  initChunks: Chunks[]; // Specify the type if you know the structure of the chunks
  initAckChunks: Chunks[];
  appliedDevices: Device[];
  unAppliedDevices: Device[];
  totalDevices: number;
}

export interface DeviceBlock {
  id: number;
  applied: boolean;
  name: string;
}

export interface DeviceGroupBlock {
  id: number;
  name: string;
  applied: boolean;
  devices: DeviceBlock[];
}

export interface DeviceGroupsList {
  devices: DeviceBlock[];
  deviceGroups: DeviceGroupBlock[];
}
