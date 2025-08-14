import { SERVICE_URL } from "../../environment/api.enum";
import { makeApiCall } from "../../services/backendCommunicationService";
import { HttpMethod } from "../../utils/constants";
import type {
    DpiPolicy,
    DpiPolicyResponse,
    DpiPolicyListResponse,
    DpiPolicyUpdatePayload,
    DpiPolicySubscribersResponse,
    DpiPolicyProfilesResponse,
    AppGroupBlockResponse,
    BasePlanPolicyResponse,
    AppGroupWithPlanResponse,
    CheckDpiPolicyExistsResponse,
    DpiPolicyCreateRequest,
    SubscriberSearchParams
} from "./dpiPolicyInterfaces";

const dpiPolicyPath = SERVICE_URL.BASE_URL + "/dpi-policy";

// Get all DPI policies
export const getAllDpiPolicies = async (searchParam?:string): Promise<DpiPolicyListResponse> => {
    const url = `${dpiPolicyPath}/all?searchParam=${searchParam}`;
    const method = HttpMethod.GET;
    return await makeApiCall(url, method);
};

// Get a single DPI policy by name
export const getDpiPolicyByName = async (name: string): Promise<DpiPolicyResponse> => {
    const url = `${dpiPolicyPath}/?name=${encodeURIComponent(name)}`;
    const method = HttpMethod.GET;
    return await makeApiCall(url, method);
};

// Create new DPI policy
export const createDpiPolicy = async (payload: DpiPolicyCreateRequest): Promise<DpiPolicyResponse> => {
    const url = dpiPolicyPath+'/';
    const method = HttpMethod.POST;
    return await makeApiCall(url, method, payload);
};

// Update DPI policy
export const updateDpiPolicy = async (payload: DpiPolicyUpdatePayload): Promise<DpiPolicyResponse> => {
    const url = `${dpiPolicyPath}/?name=${encodeURIComponent(payload.name)}`;
    const method = HttpMethod.PUT;
    
    // Create a new payload without name
    const { name, ...payloadWithoutName } = payload;
    
    return await makeApiCall(url, method, payloadWithoutName);
};

// Delete DPI policy (single or multiple policies)
export const deleteDpiPolicy = async (names: string | string[]): Promise<DpiPolicyResponse> => {
    // Convert a single name to an array if needed
    const namesArray = Array.isArray(names) ? names : [names];
    
    // Always use the names parameter with JSON array format
    const namesJSON = JSON.stringify(namesArray);
    const url = `${dpiPolicyPath}/?names=${encodeURIComponent(namesJSON)}`;
    
    const method = HttpMethod.DELETE;
    return await makeApiCall(url, method);
};

// Get subscribers with optional name filter
export const getSubscribers = async (params: SubscriberSearchParams, name?: string): Promise<DpiPolicySubscribersResponse> => {
    const { searchString = "", chunkSize, initialOffset } = params;
    
    let url = `${dpiPolicyPath}/subscribers?chunkSize=${chunkSize}&initialOffset=${initialOffset}`;
    if (searchString) {
        url += `&searchParam=${encodeURIComponent(searchString)}`;
    }
    if (name) {
        url += `&name=${encodeURIComponent(name)}`;
    }
    
    const method = HttpMethod.GET;
    return await makeApiCall(url, method);
};

// Get DPI policy profiles with optional name filter
export const getDpiPolicyProfiles = async (name?: string): Promise<DpiPolicyProfilesResponse> => {
    let url = `${dpiPolicyPath}/profiles`;
    
    // Append name parameter to the URL if provided
    if (name) {
        url += `?name=${encodeURIComponent(name)}`;
    }
    
    const method = HttpMethod.GET;
    return await makeApiCall(url, method);
};

// Get App Group Block with optional name filter
// export const getAppGroupBlock = async (name?: string): Promise<AppGroupBlockResponse> => {
//     let url = `${dpiPolicyPath}/app-group-block`;
    
//     // Append name parameter to the URL if provided
//     if (name) {
//         url += `?name=${encodeURIComponent(name)}`;
//     }
    
//     const method = HttpMethod.GET;
//     return await makeApiCall(url, method);
// };

// Get Base Plan Policy with optional name filter
// export const getBasePlanPolicy = async (name?: string): Promise<BasePlanPolicyResponse> => {
//     let url = `${dpiPolicyPath}/base-plan`;
    
//     // Append name parameter to the URL if provided
//     if (name) {
//         url += `?name=${encodeURIComponent(name)}`;
//     }
    
//     const method = HttpMethod.GET;
//     return await makeApiCall(url, method);
// };

export const getAppGroupBlock = async (appGroups: string[], name?: string): Promise<AppGroupBlockResponse> => {
    const params = new URLSearchParams();

    if (appGroups.length === 0) {
        params.append('appGroups', '[]');
    } else {
        appGroups.forEach(appGroup => {
            params.append('appGroups[]', appGroup);
        });
    }

    if (name) {
        params.append('name', name);
    }
    
    let url = `${dpiPolicyPath}/app-groups-gray-out?${params.toString()}`;
    
    const method = HttpMethod.GET;
    return await makeApiCall(url, method);
};

export const getBasePlanPolicy = async (plans: string[], name?: string): Promise<BasePlanPolicyResponse> => {
    
    const params = new URLSearchParams();
    
    // if (plans.length === 0) {
    //     params.append('plans[]', '');
    // } else {
    //     plans.forEach(plan => {
    //         params.append('plans[]', plan);
    //     });
    // }

        plans.forEach(plan => {
            params.append('plans[]', plan);
        });
    
    if (name) {
        params.append('name', name);
    }
    
    const url = `${dpiPolicyPath}/plans-gray-out?${params.toString()}`;
    const method = HttpMethod.GET;
    return await makeApiCall(url, method);
};

// Fetch App Groups with Plans
export const getAppGroupsWithPlans = async (
    name?: string,
    appGroupBlock?: string,
    basePlan?: string
): Promise<AppGroupWithPlanResponse> => {
    let url = `${dpiPolicyPath}/app-group-with-plan-gray-out`;
    const params = new URLSearchParams();
    if (name) params.append('name', name);
    if (appGroupBlock) params.append('appGroupBlock[]', appGroupBlock);
    if (basePlan) params.append('basePlan', basePlan);
    if (params.toString()) url += `?${params.toString()}`;
    const method = HttpMethod.GET;
    return await makeApiCall(url, method);
};

// Function to check if a DPI policy exists
export const checkDpiPolicyExists = async (name: string): Promise<CheckDpiPolicyExistsResponse> => {
  const url = `${dpiPolicyPath}/exists?name=${encodeURIComponent(name)}`;
  const method = HttpMethod.GET;
  return await makeApiCall(url, method);
};
