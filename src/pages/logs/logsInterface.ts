export type AccountingLogsCcs = {
  data: AccountingCcs[];
  length: number;
};
export type AccountingLogsAigTable = {
  id: string;
  log_time: string;
  device_id: string;
  user_name: string;
  tag: string;
  duration: string;
  message: string;
};
export type AccountingLogsCcsTable = {
  id: string;
  log_time: string;
  user_name: string;
  tag: string;
  duration: string;
  message: string;
};

export enum AuditModule {
  ACL = 'acl',
  APP_GROUP = 'appGroup',
  APP_GROUP_POLICY = 'appGroupPolicy',
  APP_GROUP_RATE_LIMIT = 'appGroupRateLimit',
  BANNER = 'banner',
  BRIDGE = 'bridge',
  BULK_SUBSCRIBER = 'bulkSubscriber',
  CCS = 'ccs',
  DNS_SEARCH = 'dnsSearch',
  DOWNLOAD = 'download',
  DPI_POLICY = 'dpiPolicy',
  FILE_CATEGORY = 'fileCategory',
  FIREWALL = 'firewall',
  GMS = 'gms',
  INDEX = 'index',
  INTERFACE = 'interface',
  PCAP = 'pcap',
  PLAN_POLICY = 'planpolicy',
  POLICY_STATUS_UPDATE = 'policyStatusUpdate',
  PROFILE = 'profile',
  RESYNC = 'resync',
  SHUNTING_POLICY = 'shuntingPolicy',
  STATIC_ROUTE = 'staticRoute',
  SUBSCRIBER = 'subscriber',
  SUBSCRIBER_APP_GROUP_BLOCKING = 'subscriberAppGroupBlocking',
  SUBSCRIBER_APP_GROUP_RATE_LIMIT = 'subscriberAppGroupRateLimit',
  SUBSCRIBER_PROFILE = 'subscriberProfile',
  SUBSCRIBER_RATE_LIMIT = 'subscriberRateLimit',
  UPGRADE = 'upgrade',
}
export type LogsTimeFrameType =
  | "Last 5 Minutes"
  | "Last 1 Hour"
  | "Last 3 Hours"
  | "Last 6 Hours"
  | "Last 12 Hours"
  | "Last 24 Hours"
  | "Last 7 days"
  | "Last 14 days"
  | "Custom";

export type CategoryItems = {
  [key: string]: string[];
};

export interface LogsGlobalFilterProps {
  open: boolean;
  onClose: () => void;
  initialCategories: CategoryItems | undefined;
  setInitialCategories: React.Dispatch<
    React.SetStateAction<CategoryItems | undefined>
  >;
  onApply: (output: { [key: string]: string[] }) => void;
  selectedItems: { [key: string]: string[] };
  isAccounting?: boolean;
  selectedCategory: string | null;
  setSelectedCategory: React.Dispatch<React.SetStateAction<string | null>>;
  activeAccounting?: number;
  isAuth?: boolean;
  activeAuth?: number;
  setSelectedItems: React.Dispatch<
    React.SetStateAction<{ [key: string]: string[] }>
  >;
  isSystem?: boolean;
  activeSystemItem?: number;
  onlyOneDevice?: boolean;
}

export interface AccountingsFilter {
  Users: string[];
  Tag: string[];
  Method: string[];
  "Response Status Code": string[];
}
export interface CcsSysLogs {
  _id: string;
  hostname: string;
  serviceName: string;
  tag: string;
  logLevel: string;
  message: string;
  logType: string;
  productName: string;
  timestamp: number;
  time: string;
}
export interface AigSysLogs {
  _id: string;
  hostname: string;
  serviceName: string;
  tag: string;
  logLevel: string;
  message: string;
  logType: string;
  productName: string;
  timestamp: number;
  deviceId: string;
  time: string;
}
export interface AigNetworkSysLogs {
  deviceId: string;
  hostname: string;
  logDate: string;
  logLevel: string;
  message: string;
  logTime: string;
  logType: string;
  processName: string;
  timestamp: number;
  tag: string;
  time: string;
  _id: string;
}

export interface AccountingAigNetwork {
  deviceId: string;
  message: string;
  logType: string;
  timestamp: number;
  time: string;
  _id: string;
}

export interface AccountingAig {
  _id: string;
  hostname: string;
  serviceName: string;
  url: string;
  tag: string;
  method: string;
  payload: string;
  logLevel: string;
  message: string;
  logType: string;
  responseStatusCode: number;
  responseBody: string;
  logId: string;
  logName: string;
  productName: string;
  duration: number;
  ipAddress: string;
  timestamp: number;
  userAgent: string;
  userAgentDetails: string;
  userName: string;
  userRole: string;
  sessionId: string;
  localPort: number;
  deviceId: string;
  time: string;
}

export type AccountingCcs = {
  _id: string;
  sessionId: string;
  duration: number;
  ipAddress: string;
  logId: string;
  logLevel: string;
  logName: string;
  logType: string;
  message: string;
  method: string;
  payload: string;
  port: number;
  productName: string;
  responseBody: string;
  responseStatusCode: number;
  serviceName: string;
  tag: string;
  timestamp: number;
  url: string;
  userAgent: string;
  userAgentDetails: string;
  userName: string;
  userRole: string;
};

export interface AuthAig {
  _id: string;
  sessionId: string;
  deviceId: string;
  endTime: number;
  ipAddress: string;
  message: string;
  payload: string; // Assuming the payload is a JSON string
  port: number;
  sessionStatus: "Active" | "Inactive"; // Assuming session status can be either 'Active' or 'Inactive'
  startTime: number;
  userAgent: string;
  userAgentDetails: string;
  userName: string;
  userRole: string; // Could be further detailed if there's a limited set of roles
}

export interface AuthCcs {
  _id: string;
  sessionId: string;
  endTime: number; // Assuming 0 can signify an unset or ongoing status
  ipAddress: string;
  location: string; // Added field for location
  message: string;
  payload: string; // JSON string of credentials, consider more secure handling
  port: number;
  sessionStatus: "Active" | "Inactive"; // Assuming these are the two possible statuses
  startTime: number;
  userAgent: string;
  userAgentDetails: string;
  userName: string;
  userRole: string; // This could be enhanced with more specific typing if needed
}
export interface SysAigLogs {
  deviceId: string[];
  hostName: string[];
  tag: string[];
  logLevel: string[];
  processName: string[];
  serviceName: string[];
}
export interface aigNetworkSysFilterParams {
  deviceId: string[];
  hostName: string[];
  tag: string[];
  logLevel: string[];
  processName: string[];
}
export interface aigAccountFilterParms {
  userName: string[];
  Tag: string[];
  Method: string[];
  deviceId: string[];
  responseStatusCode: string[];
}

export interface aigAuthFilterParms {
  ipAddress: string[];
  port: string[];
  userAgent: string[];
  userName: string[];
  deviceId: string[];
  sessionStatus: string[];
}
