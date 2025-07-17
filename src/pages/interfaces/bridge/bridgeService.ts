import { SERVICE_URL } from "../../../environment/api.enum";
import { makeApiCall } from "../../../services/backendCommunicationService";
import { HttpMethod } from "../../../utils/constants";
import type { Bridge, BridgeListResponse, BridgeRequestPayload } from "./bridgeInterfaces";

const bridgePath = SERVICE_URL.BASE_URL + "/bridge";

// Get all bridges
export const getBridges = async (): Promise<BridgeListResponse> => {
    const url = `${bridgePath}`;
    const method = HttpMethod.GET;
    return await makeApiCall(url, method);
};

export const isBridgeExists = async (bridgeId: string): Promise<{ existsStatus: boolean }> => {
    const url = `${bridgePath}/exists`;
    const method = HttpMethod.POST;
    const data = { bridgeId };
    return await makeApiCall(url, method, data);
};

// Create a new bridge
export const createBridge = async (data: BridgeRequestPayload): Promise<Bridge> => {
    const url = `${bridgePath}`;
    const method = HttpMethod.POST;
    return await makeApiCall(url, method, data);
};

// Update an existing bridge
export const updateBridge = async (data: BridgeRequestPayload): Promise<Bridge> => {
    const url = `${bridgePath}`;
    const method = HttpMethod.PATCH;
    return await makeApiCall(url, method, data);
};

// Delete a bridge
export const deleteBridge = async (data: Bridge): Promise<{msg: string}> => {
    const url = `${bridgePath}/delete`;
    const method = HttpMethod.POST;
    return await makeApiCall(url, method, data);
};