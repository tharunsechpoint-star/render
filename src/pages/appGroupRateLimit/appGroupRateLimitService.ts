import type {
  deleteAppGroupRateLimitPayload,
  getAppGroupPayload,
  getAppGroupRateLimitApiRes,
  getAppGroupRateLimitPayload,
  getAppGroupsApiRes,
  getPaginationPayload,
  getPlanPolicyApiRes,
  selectedAppGroupRateLimitType,
} from "./appGroupRateLimitInterface";
import { SERVICE_URL } from "../../environment/api.enum";
import { HttpMethod } from "../../utils/constants";
import { makeApiCall } from "../../services/backendCommunicationService";

const baseUrl = SERVICE_URL.BASE_URL + "/subscriber/app-group-rate";
const appGroupRateLimitUrl = SERVICE_URL.BASE_URL + "/app-group-rate-limit";

export const isAppGroupRateLimitExist = async (
  name: string
): Promise<{
  data: { exists: boolean };
  message: string;
}> => {
  const url = appGroupRateLimitUrl + `/exists?name=${name}`;
  const method = HttpMethod.GET;
  const response: {
    exists: { exists: boolean };
    message: string;
  } = await makeApiCall(url, method);
  return {
    data: response.exists,
    message: response.message,
  };
};

export const getAppGroups = (
  payload: getAppGroupPayload
): Promise<getAppGroupsApiRes> => {
  let url =
    appGroupRateLimitUrl +
    `/unbound-app-groups?size=${payload.chunkSize}&offset=${payload.page}&searchParam=${payload.searchParam}`;
  const method = HttpMethod.GET;
  return makeApiCall(url, method);
};

export const getRatePlans = (
  payload: getPaginationPayload
): Promise<getPlanPolicyApiRes> => {
  const url =
    baseUrl +
    `/plan-policy?chunkSize=${payload.chunkSize}&page=${payload.page}&searchParam=${payload.searchParam}`;
  const method = HttpMethod.GET;
  return makeApiCall(url, method);
};

export const createAppGroupRateLimit = (payload: getAppGroupRateLimitPayload): Promise<{ message: string }> => {
  const url = appGroupRateLimitUrl;
  const method = payload.id ? HttpMethod.PUT : HttpMethod.POST;
  return makeApiCall(url, method, payload);
};


//view app group rate limit service

export const getAppGroupRateLimits = (
  searchParam?: string
): Promise<getAppGroupRateLimitApiRes> => {
  const url = appGroupRateLimitUrl + `?searchParam=${searchParam}`;
  const method = HttpMethod.GET;
  return makeApiCall(url, method);
};

export const deleteAppGroupRateLimit = (
  payload: deleteAppGroupRateLimitPayload
): Promise<{ message: string }> => {
  const url = appGroupRateLimitUrl;
  const method = HttpMethod.DELETE;
  return makeApiCall(url, method, payload);
};

// update app group rate limit service

export const getSelectedAppGroupRateLimit = (id: number): Promise<selectedAppGroupRateLimitType> => {
  const url = appGroupRateLimitUrl + `/get-policy/${id}`;
  const method = HttpMethod.GET;
  return makeApiCall(url, method);
}