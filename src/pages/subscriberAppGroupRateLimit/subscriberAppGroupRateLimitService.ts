import { SERVICE_URL } from "../../environment/api.enum";
import { HttpMethod } from "../../utils/constants";
import { makeApiCall } from "../../services/backendCommunicationService";
import type {
  getAppGroupPayload,
  getAppGroupsApiRes,
  getPaginationPayload,
  getPlanPolicyApiRes,
  getSubscriberApiRes,
  createPayload,
  getSubAppGrpRateLimitApiRes,
  getSubAppGrpRateLimitPayload,
  getDetailedSubRatelimitRes,
  getAppGroupsRes,
  updatePayload,
  deleteSubAppGrpRateLimitPayload,
} from "./subscriberAppGroupRateLimit.interface";

const baseUrl = SERVICE_URL.BASE_URL + "/subscriber/app-group-rate";

interface getSubscriberPayload {
  searchParam: string;
  page: number;
  chunkSize: number;
}

export const getSubscribers = (
  payload: getSubscriberPayload
): Promise<getSubscriberApiRes> => {
  const url =
    baseUrl +
    `/subscribers?chunkSize=${payload.chunkSize}&page=${payload.page}&searchParam=${payload.searchParam}`;
  const mockUrl =
    "https://879a3620-8036-45b7-910e-82a69c517cb4.mock.pstmn.io/" +
    `subscriber/app-group-rate/subscribers?chunkSize=${payload.chunkSize}&initialOffset=${payload.page}&searchParam=${payload.searchParam}`;
  const method = HttpMethod.GET;
  return makeApiCall(url, method);
};

export const getAppGroups = (
  payload: getAppGroupPayload
): Promise<getAppGroupsApiRes> => {
  let url =
    baseUrl +
    `/app-group?chunkSize=${payload.chunkSize}&page=${payload.page}&searchParam=${payload.searchParam}`;
  let mockUrl =
    "https://879a3620-8036-45b7-910e-82a69c517cb4.mock.pstmn.io/" +
    `subscriber/app-group-rate/app-group?chunkSize=${payload.chunkSize}&page=${payload.page}&searchParam=${payload.searchParam}`;
  if (payload.selectAllSubscribers) {
    url += `&selectAllSubscribers=${payload.selectAllSubscribers}`;
    mockUrl += `&selectAllSubscribers=${payload.selectAllSubscribers}`;
  }
  if (payload.subscriberIds) {
    url += `&subscriberIds=${payload.subscriberIds.join(",")}`;
    mockUrl += `&subscriberIds=${payload.subscriberIds.join(",")}`;
  }
  const method = HttpMethod.GET;
  return makeApiCall(url, method);
};

export const getRatePlans = (
  payload: getPaginationPayload
): Promise<getPlanPolicyApiRes> => {
  const url =
    baseUrl +
    `/plan-policy?chunkSize=${payload.chunkSize}&page=${payload.page}&searchParam=${payload.searchParam || ""}`;
  const mockUrl =
    "https://879a3620-8036-45b7-910e-82a69c517cb4.mock.pstmn.io/" +
    `subscriber/app-group-rate/plan-policy?chunkSize=${payload.chunkSize}&page=${payload.page}&searchParam=${payload.searchParam}`;
  const method = HttpMethod.GET;
  return makeApiCall(url, method);
};

export const createSubscriberAppGroupRateLimit = (
  payload: createPayload
): Promise<{ message: string }> => {
  const url = baseUrl;
  const method = HttpMethod.POST;
  return makeApiCall(url, method, payload);
};

// view sections services

export const getSubAppGrpRateLimit = (
  payload: getSubAppGrpRateLimitPayload
): Promise<getSubAppGrpRateLimitApiRes> => {
  const url =
    baseUrl +
    `/data?chunkSize=${payload.chunkSize}&page=${payload.page}&searchParam=${payload.searchParam}`;
  const method = HttpMethod.GET;
  return makeApiCall(url, method);
};

export const getDetailedSubRatelimit = (
  id: number,
  payload: getPaginationPayload
): Promise<getDetailedSubRatelimitRes> => {
  const url =
    baseUrl +
    `/subscriber?subscriberId=${id}&chunkSize=${payload.chunkSize}&page=${payload.page}&searchParam=${payload.searchParam}`;
  const method = HttpMethod.GET;
  return makeApiCall(url, method);
};

export const deleteSubAppGrpRateLimit = (
  payload: deleteSubAppGrpRateLimitPayload
): Promise<{ message: string }> => {
  let url = baseUrl + "/subscriber";
  if (payload.selectAllSubscribers) {
    url += `?selectAllSubscribers=${payload.selectAllSubscribers}`;
  }
  if (payload.subscriberIds) {
    url += `&subscriberIds=${payload.subscriberIds.join(",")}`;
  }
  const method = HttpMethod.DELETE;
  return makeApiCall(url, method);
};

// updating services

export const getAppGroupsForUpdate = (
  payload: getAppGroupPayload
): Promise<getAppGroupsRes> => {
  let url =
    baseUrl +
    `/subscriber/update?chunkSize=${payload.chunkSize}&page=${payload.page}`;
  if (payload.subscriberIds) {
    url += `&subscriberId=${payload.subscriberIds.join(",")}`;
  }
  if(payload.searchParam){
    url += `&searchParam=${payload.searchParam}`;
  }
  const method = HttpMethod.GET;
  return makeApiCall(url, method);
};

export const updateSubscriber = (
  payload: updatePayload
): Promise<{ message: string }> => {
  const url = baseUrl;
  const method = HttpMethod.PUT;
  return makeApiCall(url, method, payload);
};
