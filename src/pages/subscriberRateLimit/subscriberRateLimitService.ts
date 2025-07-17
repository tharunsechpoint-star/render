import { makeApiCall } from "../../services/backendCommunicationService";
import { HttpMethod } from "../../utils/constants";
import { SERVICE_URL } from "../../environment/api.enum";
import type {
  PaginationParams,
  RateLimitResponse,
  RatePlanListResponse,
  Response,
  SubscriberListResponse,
  UpdateSubscriberPlanPayload,
} from "./subscriberRateLimitInterface";

const BASE_URL = `${SERVICE_URL.BASE_URL}/subscriber/rate`;

/**
 * Fetches a paginated list of rate limit plans
 */
export const getAllRateLimitPlans = async (
  params: PaginationParams
): Promise<RateLimitResponse<RatePlanListResponse>> => {
  const { chunkSize, initialOffset, searchParam = "" } = params;
  let url = `${BASE_URL}/data?chunkSize=${chunkSize}&initialOffset=${initialOffset}`;

  if (searchParam) {
    url += `&searchParam=${encodeURIComponent(searchParam)}`;
  }

  return makeApiCall<RateLimitResponse<RatePlanListResponse>>(url, HttpMethod.GET);
};

/**
 * Fetches subscribers for a specific rate limit plan
 */
export const getPlanSubscribers = async (
  planPolicyId: number,
  params: Omit<PaginationParams, 'planPolicyId'>
): Promise<RateLimitResponse<SubscriberListResponse>> => {
  const { chunkSize, initialOffset, searchParam = "" } = params;
  let url = `${BASE_URL}/subscriber?planPolicyId=${planPolicyId}&chunkSize=${chunkSize}&initialOffset=${initialOffset}`;

  if (searchParam) {
    url += `&searchParam=${encodeURIComponent(searchParam)}`;
  }

  return makeApiCall<RateLimitResponse<SubscriberListResponse>>(url, HttpMethod.GET);
};

/**
 * Fetches all subscribers with their association status to a rate limit plan
 */
export const getAllSubscribersWithStatus = async (
  planPolicyId: number,
  params: Omit<PaginationParams, 'planPolicyId'>
): Promise<RateLimitResponse<SubscriberListResponse>> => {
  const { chunkSize, initialOffset, searchParam = "" } = params;
  let url = `${BASE_URL}?planPolicyId=${planPolicyId}&chunkSize=${chunkSize}&initialOffset=${initialOffset}`;

  if (searchParam) {
    url += `&searchParam=${encodeURIComponent(searchParam)}`;
  }

  return makeApiCall<RateLimitResponse<SubscriberListResponse>>(url, HttpMethod.GET);
};

/**
 * Updates the subscribers associated with a rate limit plan
 */
export const updatePlanSubscribers = (
  planPolicyId: number,
  payload: UpdateSubscriberPlanPayload
): Promise<Response> => {
  const url = `${SERVICE_URL.BASE_URL}/subscriber/subscriber-plan?planPolicyId=${planPolicyId}`;
  return makeApiCall(url, HttpMethod.PUT, payload);
};