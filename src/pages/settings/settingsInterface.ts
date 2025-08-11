
export enum CcsStatusEnum {
  REGISTRATION_PENDING = 'REGISTRATION_PENDING',
  REGISTRATION_ACCEPTED = 'REGISTRATION_ACCEPTED',
  DEREGISTRATION_PENDING = 'DEREGISTRATION_PENDING'
}

export interface ccsConfig {
  id: number;
  hostname: string | null;
  location: string | null;
  deviceSerialNumber: number | null;
  ccsStatus:
    | "NOT_REGISTERED"
    | "REGISTRATION_PENDING"
    | "REGISTRATION_ACCEPTED"
    | "DEREGISTRATION_PENDING";
  serverStatus: boolean;
  mgmtIpFirst: string;
  mgmtIpSecond: string | null;
  metadataIpFirst: string | null;
  metadataIpSecond: string | null;
  ipdrLowPort: string | null;
  ipdrHighPort: string | null;
  aigId: string | "AIG-477485";
  deviceCategory: string | "AIG_BETA";
  primaryCcsMgmtIp: string | null;
  primaryCcsMetadataIp: string | null;
  secondaryCcsMgmtIp: string | null;
  secondaryCcsMetadataIp: string | null;
}

export interface configPayload {
  mgmtIpFirst: string;
  primaryCcsMgmtIp: string;
  primaryCcsMetadataIp: string;
  secondaryCcsMgmtIp: string;
  secondaryCcsMetadataIp: string;
  mgmtIpSecond: string;
  metadataIpFirst: string;
  metadataIpSecond: string;
  ipdrLowPort: string;
  ipdrHighPort: string;
}
