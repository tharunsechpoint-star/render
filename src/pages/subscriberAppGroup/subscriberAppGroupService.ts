import { SERVICE_URL } from "../../environment/api.enum";
import { makeApiCall } from "../../services/backendCommunicationService";
import { HttpMethod } from "../../utils/constants";
import type {
  AppGroupListResponse,
  AppGroupResponse,
  PaginationParams,
  SubscriberListResponse,
  UpdateAppGroupPayload,
} from "./subscriberAppGroupInterface";


const BASE_URL = SERVICE_URL.BASE_URL + "/subscriber/block";

/**
 * Fetches a paginated list of app groups
 */
export const getAllAppGroups = async (
  params: PaginationParams
): Promise<AppGroupResponse<AppGroupListResponse>> => {
  const { chunkSize, initialOffset, searchParam = "" } = params;
  let url = `${BASE_URL}/data?chunkSize=${chunkSize}&initialOffset=${initialOffset}`;

  if (searchParam) {
    url += `&searchParam=${encodeURIComponent(searchParam)}`;
  }

  return makeApiCall<AppGroupResponse<AppGroupListResponse>>(
    url,
    HttpMethod.GET
  );
};

/**
 * Fetches subscribers for a specific app group
 */
export const getAppGroupSubscribers = async (
  appGroupId: number,
  params: Omit<PaginationParams, "appGroupId">
): Promise<AppGroupResponse<SubscriberListResponse>> => {
  const { chunkSize, initialOffset, searchParam = "" } = params;
  let url = `${BASE_URL}/subscriber?appGroupId=${appGroupId}&chunkSize=${chunkSize}&initialOffset=${initialOffset}`;

  if (searchParam) {
    url += `&searchParam=${encodeURIComponent(searchParam)}`;
  }

  return makeApiCall<AppGroupResponse<SubscriberListResponse>>(
    url,
    HttpMethod.GET
  );
};

/**
 * Fetches all subscribers with their association status for an app group
 */
export const getAppGroupSubscribersWithStatus = async (
  appGroupId: number,
  params: Omit<PaginationParams, "appGroupId">
): Promise<AppGroupResponse<SubscriberListResponse>> => {
  const { chunkSize, initialOffset, searchParam = "" } = params;
  let url = `${BASE_URL}?appGroupId=${appGroupId}&chunkSize=${chunkSize}&initialOffset=${initialOffset}`;

  if (searchParam) {
    url += `&searchParam=${encodeURIComponent(searchParam)}`;
  }

  return makeApiCall<AppGroupResponse<SubscriberListResponse>>(
    url,
    HttpMethod.GET
  );
};

/**
 * Updates subscriber associations for an app group
 */
export const updateAppGroupSubscribers = async (
  appGroupId: number,
  payload: UpdateAppGroupPayload
): Promise<{ message: string }> => {
  const url = `${SERVICE_URL.BASE_URL}/subscriber/subscriber-block?appGroupId=${appGroupId}`;
  return makeApiCall<{ message: string }>(url, HttpMethod.PUT, payload);
};
