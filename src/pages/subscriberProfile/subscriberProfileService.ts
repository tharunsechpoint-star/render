import { SERVICE_URL } from "../../environment/api.enum";
import { makeApiCall } from "../../services/backendCommunicationService";
import { HttpMethod } from "../../utils/constants";
import type {
  SubscriberProfileResponse,
  UpdateSubscriberProfilePayload,
  PaginationParams,
  ProfileListResponse,
  SubscriberListResponse,
} from "./subscriberProfileInterface";
import type { Response } from "../subscriberRateLimit/subscriberRateLimitInterface";

const BASE_URL = `${SERVICE_URL.BASE_URL}/subscriber/profile`;

/**
 * Fetches a paginated list of subscriber profiles
 */
export const getAllSubscriberProfiles = async (
  params: PaginationParams
): Promise<SubscriberProfileResponse<ProfileListResponse>> => {
  const { chunkSize, initialOffset, searchParam = "" } = params;
  let url = `${BASE_URL}/data?chunkSize=${chunkSize}&initialOffset=${initialOffset}`;

  if (searchParam) {
    url += `&searchParam=${encodeURIComponent(searchParam)}`;
  }

  const response = await makeApiCall<
    SubscriberProfileResponse<ProfileListResponse>
  >(url, HttpMethod.GET);

  return response;
};

/**
 * Fetches subscribers associated with a specific profile
 */
export const getProfileSubscribers = async (
  profileId: number,
  params: Omit<PaginationParams, "profileId">
): Promise<SubscriberProfileResponse<SubscriberListResponse>> => {
  const { chunkSize, initialOffset, searchParam = "" } = params;
  let url = `${BASE_URL}/subscriber?profileId=${profileId}&chunkSize=${chunkSize}&initialOffset=${initialOffset}`;

  if (searchParam) {
    url += `&searchParam=${encodeURIComponent(searchParam)}`;
  }

  const response = await makeApiCall<
    SubscriberProfileResponse<SubscriberListResponse>
  >(url, HttpMethod.GET);

  return response;
};

/**
 * Fetches all subscribers with their association status to a profile
 */
export const getProfileSubscribersWithStatus = async (
  profileId: number,
  params: Omit<PaginationParams, "profileId">
): Promise<SubscriberProfileResponse<SubscriberListResponse>> => {
  const { chunkSize, initialOffset, searchParam = "" } = params;
  let url = `${BASE_URL}?profileId=${profileId}&chunkSize=${chunkSize}&initialOffset=${initialOffset}`;

  if (searchParam) {
    url += `&searchParam=${encodeURIComponent(searchParam)}`;
  }

  const response = await makeApiCall<
    SubscriberProfileResponse<SubscriberListResponse>
  >(url, HttpMethod.GET);

  return response;
};

/**
 * Updates the subscribers associated with a profile
 */
export const updateProfileSubscribers = (
  profileId: number,
  payload: UpdateSubscriberProfilePayload
): Promise<Response> => {
  const url = `${SERVICE_URL.BASE_URL}/subscriber/subscriber-profile?profileId=${profileId}`;
  return makeApiCall(url, HttpMethod.PUT, payload);
};
