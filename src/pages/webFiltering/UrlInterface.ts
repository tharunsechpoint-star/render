import type { DeviceGroupBlock } from "../../utils/types";

export interface UrlFile {
  id: number;
  backupFileName: string;
  domains: string[];
  ipAddressWithPorts: string[];
  ipAddressWithSubnet: string[];
  duplicateUrisInSameFile: string[];
  duplicateUrisInOtherFile: string[];
  invalidDomains: string[];
  ipAddress: string[];
  rejectedUris: string[];
  whiteListedIps: string[];
  whiteListedDomains: string[];
  createdAt: string;
  updatedAt: string;
}

interface UriFileData {
  id: number;
  fileName: string;
  fileType: string;
  count: number;
  group: string;
  createdAt: string;
  updatedAt: string;
}

export interface AllUrlFiles {
  id: number;
  name: string;
  uriFiles: UriFileData[];
  numberOfClassifiedFiles: number;
  uploadTime: string;
  uriGroup: string[];
}

export interface UrlFileTableData {
  id: number;
  fileName: string;
  domainsCount: number;
  ipAddressCount: number;
  whitelistCount: number;
  ipPortCount: number;
  uploadTime: string;
  uriGroup: string[];
}

export interface SourceUrlFileDetails {
  file: {
    id?: number;
    fileName: string;
    fileType: string;
    count?: number;
    createdAt?: string;
    updatedAt?: string;
  };
  count: number;
  uris: (string | { uri: string; count: number })[];
}

export interface SourceUrlFile {
  id: number;
  name: string;
  uriFiles: SourceUrlFileDetails[];
  numberOfClassifiedFiles: number;
}

export interface whiteListAddUrlsProps {
  uris: string[] | null;
  type: "whiteListedDomains" | "whiteListedIps";
  isGlobal: false;
  file: File | undefined;
}

export interface UrlOrIpAddedResponse {
  invalidUris: string[];
  duplicateUris: string[];
  message: string;
}

export interface GetWhiteList {
  id: number;
  type: "whiteListedDomains" | "whiteListedIps";
  uri: string;
  isGlobal: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UrlListResult {
  id: number;
  domain: string;
  noOfUri: number;
  fileName: string;
  updatedAt: string; // You can use Date if you plan to convert this string to a Date object
  resolvedAddress: any[]; // Specify the type inside if you have a known structure for resolvedAddress
  resolvedNetwork: any[]; // Specify the type inside if you have a known structure for resolvedNetwork
}

export interface UrlListResponse {
  result: { data: UrlListResult[]; count: number };
  message: string;
}

export interface UriFilesList {
  detachedURIFiles: string[];
  selectedURIFiles: string[];
}

export interface BannerList {
  id: number;
  name: string;
  custom_text: string;
  createdAt: string;
  updatedAt: string;
}

export interface BannerDetails {
  id: number;
  name: string;
  customText: string;
  createdAt: string;
  updatedAt: string;
  uriGroups: boolean;
}

export interface UrlGroupPayload {
  uriGroupName: string;
  uriGroupDetails: {
    banner: string;
    uriFiles?: string[];
    deviceIds?: number[];
    deviceGroupIds?: number[];
    startTime?: string;
    endTime?: string;
    apply: boolean;
  };
}

export interface GroupUrlFile {
  id: number;
  fileName: string;
  fileType: string;
  count: number;
  createdAt: string;
  updatedAt: string;
}

export interface GroupUrlBanner {
  id: number;
  name: string;
  custom_text: string;
  createdAt: string;
  updatedAt: string;
}

export interface UrlMenuTab {
  id: number;
  name: string;
  updatedAt: string; // ISO string for date
  count: number;
  type?: string;
}

export interface UrlAllMenuTabs {
  sourceFile: UrlMenuTab;
  urlList: UrlMenuTab;
  whiteListedUrl: UrlMenuTab;
  whiteListedIps: UrlMenuTab;
}

export interface UrlGroup {
  id: number;
  name: string;
  banner: string;
  status: string | null;
  fileCount: number;
  uriFiles: UriFile[];
  createdAt: string;
  updatedAt: string;
  applied: boolean;
  devices: Devices;
  devGroups: DevGroups;
}
export interface UrlGroupTableData {
  id: number;
  fileName: string;
  noOfUris: number;
  // domain: number;
  // ipAddress: number;
  updatedAt: string;
  status?: boolean;
}

export interface ParticularUrlGroup {
  id: number;
  name: string;
  banner: string;
  detachedURIFiles: string[];
  selectedURIFiles: string[];
  allDeviceGroups: DeviceGroupBlock[];
  selectedDeviceGroups: DeviceGroupBlock[];
}

export interface UrlBlockPayload {
  name: string;
  applied: false;
  deviceGroupIds: number[] | undefined;
  deviceIds: number[] | undefined;
  templateIds: number[] | undefined;
  templateType: "uriGroup";
  startTime?: string;
  endTime?: string;
}

interface UriFile {
  id: number;
  fileName: string;
  fileType: string;
  count: number;
  createdAt: string;
  updatedAt: string;
}

export interface DeviceStatus {
  id: number;
  name: string;
  applied: boolean;
  createdAt?: string;
  updatedAt?: string;
}

interface Devices {
  count: string;
  applied: boolean;
  status: DeviceStatus[];
}

export interface DeviceGroupStatus {
  id: number;
  name: string;
  applied: boolean;
  createdAt: string;
  updatedAt: string;
  devices: DeviceStatus[];
}

interface DevGroups {
  count: string;
  applied: boolean;
  status: DeviceGroupStatus[]; // Adjust based on the actual type of status objects if needed
}

export interface GroupPolicy {
  id: number;
  name: string;
  applied: boolean;
  count: number | string;
  createdAt: string;
  updatedAt: string;
  devices?: DeviceStatus[]; // Optional because policies under 'devices' don't have 'devices' field
  statusCount: string;
}

export interface DeviceWithPolicies {
  id: number;
  name: string;
  applied: boolean;
  policyCount: number;
  deviceCount: number;
  policies: GroupPolicy[];
}

export interface DevicesView {
  devGroups: DeviceWithPolicies[];
  devices: DeviceWithPolicies[];
}

export type DeviceTableType = {
  id: number;
  name: string;
  fileCount: number | string;
  devicesCount: string | undefined;
  status: boolean;
};

export type NonClassifiedCategory = {
  id: number;
  category:
    | "hashed"
    | "url"
    | "ipv4"
    | "ipv6";
  fileName: string | null;
  numberOfFile: number;
  updatedAt: string | null;
};
export type CategoryFile = {
  id: number;
  fileCategoriesId: number;
  name: string;
  size: string;
  count: number;
  status: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  isAttached: boolean;
  fileCategory: {
    id: number;
    ligatoFileId: number;
    fileType: string;
    fileCount: number;
  };
};

export type SingleFile = {
  id: number;
  fileCategoriesId: number;
  name: string;
  size: string;
  count: number;
  status: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  profiles: {
    id: number;
    name: string;
    created_at: string;
    updated_at: string;
  }[];
};

export interface SourceUrlFile {
  id: number;
  name: string;
  uriFiles: SourceUrlFileDetails[];
  numberOfClassifiedFiles: number;
}

export interface UrlFileTableData {
  id: number;
  fileName: string;
  domainsCount: number;
  ipAddressCount: number;
  whitelistCount: number;
  ipPortCount: number;
  uploadTime: string;
  uriGroup: string[];
}

export interface localServerFile {
  fileName: string;
  fileSize: number;
}
export interface payloadLocalServerFiles {
  type: "redirect" | "hashed" | "url" | "ipv4" | "ipv6";
  fileName: string[];
}

