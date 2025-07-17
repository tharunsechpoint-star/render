// Bridge Interface Interface (reusing the structure similar to physical interfaces)
export interface Interface {
  id: number;
  displayName: string;
  name: string;
  interfaceIndex: number;
  adminState: boolean;
  linkState: boolean;
  mtu: number;
  ipv4Address: string | null;
  ipv6Address: string | null;
  linkSpeed: string;
  networkSpeed: number;
  networkSpeedType: string;
  portMode: string;
  ipdrEnable: boolean;
  ipv6Enable: boolean;
  datapathTag: string | null;
}

// Bridge Interface
export interface Bridge {
  id: number;
  name: string;
  bridgeId: number;
  interfaces: Interface[];
}

// Bridge List Response
export interface BridgeListResponse {
  data: Bridge[];
  count: number;
}

// Interface for create/update bridge request payload
export interface BridgeRequestPayload {
    id?: number;
    bridgeId: number;
    name?: string;
    interfaces: number[];
}