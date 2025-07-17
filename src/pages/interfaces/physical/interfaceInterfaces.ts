// Interface structure definitions for API responses related to network interfaces

// Bridge interface structure
export interface Bridge {
  id: number;
  name: string;
  bridgeId: number;
}

// Schema structure for ACL data
export interface SchemaObject {
  data: Record<string, any>;
  meta: Record<string, any>;
}

// IPv4 ACL structure
export interface Ipv4Acl {
  data: any[];
  length: number;
  keys: string[];
  schema: SchemaObject;
}

// Individual interface object structure
export interface Interface {
  id: number;
  displayName: string;
  name: string;
  interfaceIndex: number;
  adminState: boolean;
  bridge?: Bridge;
  datapathTag?: string;
  ipdrEnable: boolean;
  ipv4Acl: Ipv4Acl;
  ipv4Address: string | null;
  ipv6Address: string | null;
  ipv6Enable: boolean;
  linkSpeed: string;
  linkState: boolean;
  mtu: number;
  networkSpeed: number;
  networkSpeedType: string;
  portMode: string;
  staticRoutes: any[];
}

// Main response interface for interface list API
export interface InterfaceListResponse {
  count: number;
  data: Interface[];
}

export interface PayloadInterface{
  portMode?: string;
  // linkSpeed?: string;
  mtu?: number;
  networkSpeed?: number;
  networkSpeedType?: string;
  ipdrEnable?: boolean;
  datapathTag?: string;
  ipv4Address?: string | null;
  ipv6Address?: string | null;
  ipv6Enable?: boolean;
}