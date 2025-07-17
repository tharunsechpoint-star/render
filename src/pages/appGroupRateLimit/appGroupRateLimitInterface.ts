export interface getAppGroupPayload {
  chunkSize: number;
  page: number;
  searchParam: string;
}

export interface GetAppGroupsType {
  id: number;
  name: string;
}
export interface getAppGroupsApiRes {
  message: string;
  data: GetAppGroupsType[];
  totalPages: number;
  total: number;
  currentPage: number;
}

export interface getPaginationPayload {
  chunkSize: number;
  page: number;
  searchParam: string;
}

export interface getRatePlanType {
  id: number;
  name: string;
  uploadLimit: string;
  downloadLimit: string;
}
export interface getPlanPolicyApiRes {
  message: string;
  data: {
    planPolicyDetails: getRatePlanType[];
    totalPages: number;
    length: number;
    currentPage: number;
  };
}

export interface getAppGroupRateLimitPayload {
  id?: number;
  name?: string;
  planPolicyId: number;
  appGroupIds: number[];
  selectAll: boolean;
}

//view app group rate limit interface
export interface getAppGroupRateLimitType {
  id: number;
  name: string;
  planPolicyId: number;
  createdAt: string;
  updatedAt: string;
  planPolicyName:string;
  appGroupCount:number;
}

export interface getAppGroupRateLimitApiRes {
  data: getAppGroupRateLimitType[];
  total: number;
}

export interface deleteAppGroupRateLimitPayload {
  ids: number[];
  selectAll: boolean;
}

// update app group rate limit interface
export interface selectedAppGroupRateLimitType {
  id: number;
  name: string;
  planPolicy: {
    id: number;
    name: string;
    uploadLimit: number;
    downloadLimit: number;
    uploadLimitType: string;
    downloadLimitType: string;
    qosMode: string;
  };
  createdAt: string;
  updatedAt: string;
  appGroupNames: GetAppGroupsType[];
}
