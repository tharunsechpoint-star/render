import { SERVICE_URL } from "../../../environment/api.enum";
import { makeApiCall } from "../../../services/backendCommunicationService";
import { HttpMethod } from "../../../utils/constants";
import type { InterfaceListResponse, PayloadInterface } from "./interfaceInterfaces";

const interfacePath = SERVICE_URL.BASE_URL + "/interface";

// Get all DPI policies
export const getInterfaces = async (): Promise<InterfaceListResponse> => {
    const url = `${interfacePath}`;
    const method = HttpMethod.GET;
    return await makeApiCall(url, method);
};

// Live interface syncing with DB.
export const liveInterface = async(): Promise<InterfaceListResponse> => {
    const url = `${interfacePath}/live-interface`;
    const method = HttpMethod.GET;
    return await makeApiCall(url, method);
};


// Update interface admin state
export const updateInterfaceAdminState = async (
    interfaceId: number,
    adminState: "UP" | "DOWN"
): Promise<{ msg: string }> => {
    const url = `${interfacePath}/admin-state`;
    const method = HttpMethod.PUT;
    const data = {
        _id: interfaceId,
        adminState: adminState
    };
    return await makeApiCall(url, method, data);
};

// Update inteface ip v6 enable state
export const updateInterfaceIPv6Enable = async (
    interfaceId: number,
    v6State: boolean
): Promise<{ msg: string }> => {
    const url = `${interfacePath}/ipv6-enable`;
    const method = HttpMethod.PUT;
    const data = {
        _id: interfaceId,
        ipv6Enable: v6State
    };
    return await makeApiCall(url, method, data);
};

// Update interface data. 
export const updateInterface = async (
    interfaceIndex: number,
    payload: PayloadInterface
  ): Promise<{ msg: string }> => {
    const url = `${interfacePath}`;
    const method = HttpMethod.PUT;
    const data = { interfaceIndex, ...payload };
  
    return await makeApiCall(url, method, data);
  };
  

