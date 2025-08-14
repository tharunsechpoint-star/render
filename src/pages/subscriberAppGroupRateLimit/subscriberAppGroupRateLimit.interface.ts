export interface GetSubscribersType {
  id: number;
  subscriberId: string;
  ipv4Count: number;
  ipv6Count: number;
}
export interface getSubscriberApiRes {
  message: string;
  data: {
    subscribers:GetSubscribersType[],
    totalPages: number;
    length: number;
    currentPage: number;
  };
}

export interface getAppGroupPayload{
  chunkSize:number;
  page:number;
  searchParam:string;
  selectAllSubscribers?:boolean;
  subscriberIds?:number[];
}

export interface GetAppGroupsType {
 id:number;
 appGroupName:string;   
}
export interface getAppGroupsApiRes {
    message:string;
    data:{
      appGroups:GetAppGroupsType[],
      totalPages: number;
      length: number;
      currentPage: number;
    };
}

export interface getPaginationPayload{
  chunkSize:number;
  page:number;
  searchParam?:string;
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

export interface createPayload {
  subscriberIds: number[];
  appGroupIds: number[];
  planPolicyId: number;
  selectAllSubscriber: boolean;
  selectAllAppGroup: boolean;
}


// view sections interfaces 

export interface getSubAppGrpRateLimitPayload {
  chunkSize: number;
  page: number;
  searchParam: string;
}

export interface getSubAppGrpRateLimitType {
  id: number;
  subscriberId: string;
  appGroupAttached: number;
  updatedAt: string;
}
export interface getSubAppGrpRateLimitApiRes {
  message: string;
  data: {
    subscribers: getSubAppGrpRateLimitType[];
    totalPages: number;
    length: number;
  };
}

export interface getDetailedSubRatelimit {
  id: number;
  appGroupName: string;
  planPolicyName: string;
  uploadLimit: string;
  downloadLimit: string;
}

export interface getDetailedSubRatelimitRes {
  message: string;
  data: {
    subscribers: getDetailedSubRatelimit[];
    length: number;
    totalPages: number;
    currentPage:1
  };
}

export interface deleteSubAppGrpRateLimitPayload {
  subscriberIds: number[];
  selectAllSubscribers: boolean;
}

// updating interfaces 

export interface getAppGroupsType {
  id: number;
  appGroupName: string;
  planPolicyId: number;
  planPolicyName: string;
  uploadLimit: string;
  downloadLimit: string;
}
export interface getAppGroupsRes {
  message: string;
  data: {
    appGroups: getAppGroupsType[];
    totalPages: number;
    length: number;
    currentPage: number;
  };
}

export interface updatePayload {
  subscriberId: number;
  updateAppGroupRate?: {
    appGroupId: number;
    planPolicyId: number;
  }[];
  deleteAppGroupRate?: number[];
  newAppGroupRate?: {
    appGroupId: number;
    planPolicyId: number;
  }[];
  deleteAllAppGroupRate?: boolean;
}