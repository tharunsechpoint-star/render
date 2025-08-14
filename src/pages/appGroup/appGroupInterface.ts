export interface IAttrList {
  id: number;
  name: string;
  checkedStatus?: string;
}

export interface ICategory {
  checkedStatus: string;
  id: number;
  name: string;
  list: IAttrList[];
}

export type AppGrpSummary = {
  appGrpId: number;
  appGrpName: string;
  applications: string;
  protocols: string;
  appAttr: string;
  protoAttr: string;
  applicationCat: string;
  protocolCat: string;
  ioMappings: string;
  appGroupBlocks: string;
};

type App = Record<string, string[]>;

export type IoMapping = {
  id: number;
  inbound: number;
  outbound: number;
  subscriberId: number;
};

export type AppGrpDetails = {
  appList: App[];
  protoList: App[];
  appCatList: string[];
  protoCatList: string[];
  appAttrList: string[];
  protoAttrList: string[];
  ioMappings: IoMapping[];
};
