export interface DpiPolicySubscriber {
    id: string;
    name: string;
    country: string;
    subscriberId: string;
    dpiPolicyId: number;
    createdAt: string;
    updatedAt: string;
    subscriberIps?: {id: string, ipaddress: string, ipType: string, subscriberId: string}[]
}

export interface DpiPolicyProfile {
    id: number;
    name: string;
    created_at: string;
    updated_at: string;
}

export interface AppGroupDpiPolicy {
    id: number;
    appGroupId: number;
    dpiPolicyId: number;
    planPolicyId: number;
    appGroup: {
        id: number;
        name: string;
    };
    planPolicy: {
        id: number;
        name: string;
        uploadLimit: number;
        downloadLimit: number;
        uploadLimitType: string;
        downloadLimitType: string;
        qosMode: string;
        createdAt: string;
        updatedAt: string;
    };
}

export interface AppGroupPlan{
    appGroup: string;
    appPlan: string;
}

export interface AppGroupBlock{
    id: number;
    appGroupId: number;
    dpiPolicyId: number;
    appGroup: AppGroup;
}

export interface DpiPolicy {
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
    basePlanPolicy: BasePlan | null;
    subscribers: DpiPolicySubscriber[];
    profile: DpiPolicyProfile;
    appGroupDpiPolicies: AppGroupDpiPolicy[];
    appGroupBlocks: AppGroupBlock[];
    subscriberCount?: number;
    appGroupDpiPolicyCount?: number;
    appGroupBlocksCount?: number;
}

export interface DpiPolicyTable{
    id: number;
    name: string;
    status: string;
    profile: {name: string};
    basePlanPolicy: {name: string};
    subscriberCount: number;
    appGroupDpiPolicyCount: number;
}




export interface DpiPolicyUpdatePayload {
    name: string;
    subscribers?: string[];
    profile?: string;
    appGroup?: string[];
    basePlan?: string;
    appGroupPlan?: {
        appGroup: string;
        appPlan: string;
    }[];
    
}

export interface DpiPolicyResponse {
    message: string;
    data?: DpiPolicy; // Optional for when returning a single policy
}

export interface DpiPolicyListResponse {
    message: string;
    data: DpiPolicy[];
    length: number;
}

export interface DpiPolicySubscribersResponse {
    message: string;
    data: {
        all: DpiPolicySubscriber[];
        selected: DpiPolicySubscriber[];
    };
}

export interface DpiPolicyProfilesResponse {
    message: string;
    data: {
        all: DpiPolicyProfile[];
        selected: DpiPolicyProfile[];
        isShuntingProfileAttached: boolean;
    };
}

export interface SubscriberSearchParams {
    searchString: string;
    chunkSize: number;
    initialOffset: number;
}

export interface AppGroup {
    id: number;
    name: string;
}

export interface AppGroupBlockData {
    all: AppGroup[];
    selected: AppGroup[];
    grayOut: AppGroup[];
}

export interface AppGroupBlockResponse {
    message: string;
    data: AppGroupBlockData;
}

export interface BasePlan {
    id: number;
    name: string;
    uploadLimit: number;
    downloadLimit: number;
    uploadLimitType: string;
    downloadLimitType: string;
    qosMode: string;
    createdAt: string;
    updatedAt: string;
}

export interface BasePlanPolicyData {
    all: BasePlan[];
    selected: BasePlan[];
    grayOut: BasePlan[];
}

export interface BasePlanPolicyResponse {
    message: string;
    data: BasePlanPolicyData;
}

export interface AppGroupWithPlanResponse {
    message: string;
    data: AppGroupWithPlanData;
}

export interface AppGroupWithPlanData {
    all: {
        appGroups: AppGroup[];
        plans: Plan[];
    };
    selected: SelectedAppGroupWithPlan[];
    grayOut: {
        appGroups: AppGroup[];
    };
}

export interface AppGroupDpiPolicy{
    id: number;
    appGroupId: number;
    dpiPolicyId: number;
    planPolicyId: number;
    appGroup: AppGroup;
    planPolicy: Plan;
}

export interface Plan {
    id: number;
    name: string;
    uploadLimit: number;
    downloadLimit: number;
    uploadLimitType: string;
    downloadLimitType: string;
    qosMode: string;
    createdAt: string;
    updatedAt: string;
}

export interface SelectedAppGroupWithPlan {
    appGroups: AppGroup;
    plans: Plan;
}

export interface CheckDpiPolicyExistsResponse {
    message: string;
    data: {
        isExists: boolean;
    };
}

export interface DpiPolicyCreateRequest {
    name: string;
    subscribers: string[];
    profile: string;
    appGroup: string[];
    basePlan: string;
    appGroupPlan: {
        appGroup: string;
        appPlan: string;
    }[];
}