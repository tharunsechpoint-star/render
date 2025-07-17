export type profilePayload = {
  name: string;
  fileNames: string[];
  isSafeSearchEnabled: boolean;
};

export type profileFile = {
  id: number;
  fileCategoriesId: number;
  name: string;
  size: string;
  count: number;
  status: "inprogress" | "uploaded" | "deleting" | "deleted";
  fileType: "allow" | "deny";
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type subscriber = {
  id: string;
  name: string;
  country: string;
  subscriberId: string;
  dpiPolicyId: number;
  createdAt: string;
  updatedAt: string;
  subscriberIps: {
    id: string;
    ipaddress: string;
    ipType: string;
    subscriberId: string;
  }[];
};

export type profileFileObj = {
  id: number;
  ligatoFileId: number;
  fileType:
    | "hashed_allow"
    | "hashed_deny"
    | "url_deny"
    | "ipv4_deny"
    | "ipv6_deny"
    | "http";
  fileCount: number;
  files: profileFile[];
};

export type CategoryFile = {
  id: number;
  fileCategoriesId: number;
  name: string;
  size: string;
  count: number;
  status: "inprogress" | "uploaded" | "deleting" | "deleted";
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  fileType?: "allow" | "deny";
  fileCategory: {
    id: number;
    ligatoFileId: number;
    fileType: string;
    fileCount: number;
  };
};

export type DpiPolicy = {
  id: number;
  name: string;
  profileId: number;
  basePlanPolicyId: number | null;
  status: string | null;
  isActive: boolean;
  startTime: string | null;
  endTime: string | null;
  createdAt: string;
  updatedAt: string;
};

export type profileObj = {
  id: number;
  name: string;
  created_at: string;
  updated_at: string;
  files: {
    hashed_deny?: CategoryFile[];
    hashed_allow?: CategoryFile[];
    url_deny?: CategoryFile[];
    ipv4_deny?: CategoryFile[];
    ipv6_deny?: CategoryFile[];
  };
  isSafeSearchEnabled: boolean;
  subscribers: subscriber[];
  dpiPolicies: DpiPolicy[];
};
