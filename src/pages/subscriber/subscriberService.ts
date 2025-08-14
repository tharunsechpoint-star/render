import { SERVICE_URL } from "../../environment/api.enum";
import { makeApiCall } from "../../services/backendCommunicationService";
import { HttpMethod } from "../../utils/constants";
import type {
  Subscriber,
  SubscriberExistsResponse,
  SubscriberResponse,
  SubscriberUpdatePayload,
  SubscriberListResponse,
  SubscriberCreatePayload,
  SubscriberDetailsResponse,
} from "./subscriberInterfaces";

const subscriberPath = SERVICE_URL.BASE_URL + "/subscriber";

// Check if subscriber exists
export const checkSubscriberExists = async (
  subscriberId: string
): Promise<SubscriberExistsResponse> => {
  const url = `${subscriberPath}/exists?subscriberId=${subscriberId}`;
  const method = HttpMethod.GET;
  return await makeApiCall(url, method);
};

// Create new subscriber
export const createSubscriber = async (
  payload: SubscriberCreatePayload[]
): Promise<SubscriberResponse> => {
  const url = subscriberPath + "/bulk-create-update";
  const method = HttpMethod.POST;
  return await makeApiCall(url, method, payload);
};

// Update subscriber
export const updateSubscriber = async (
  payload: SubscriberUpdatePayload
): Promise<SubscriberResponse> => {
  const url = `${subscriberPath}/?subscriberId=${payload.subscriberId}`;
  const method = HttpMethod.PUT;

  // Create a new payload without subscriberId
  const { subscriberId, ...payloadWithoutId } = payload;
  // console.log("payload", payloadWithoutId,payloadWithoutId.addSubscriberIps, typeof payloadWithoutId.addSubscriberIps, payloadWithoutId.removeSubscriberIps, typeof payloadWithoutId.removeSubscriberIps, typeof payloadWithoutId);

  return await makeApiCall(url, method, payloadWithoutId);
};

// Delete subscriber
export const deleteSubscriber = async (
  subscriberIds: string[]
): Promise<SubscriberResponse> => {
  const url = `${subscriberPath}/?subscriberIds=${JSON.stringify(
    subscriberIds
  )}`;
  const method = HttpMethod.DELETE;
  return await makeApiCall(url, method);
};

// Get all subscribers
export const getAllSubscribers = async (
  searchParam?: string,
  page?: number,
  rowsPerPage?: number
): Promise<SubscriberListResponse> => {
  let url = `${subscriberPath}/all`;
  const queryParams = [];

  // Add search parameter if provided
  if (searchParam) {
    queryParams.push(`searchParam=${encodeURIComponent(searchParam)}`);
  }

  // Add pagination parameters if provided - using chunkSize and initialOffset
  if (page !== undefined && rowsPerPage !== undefined) {
    // chunkSize is the number of items per page
    queryParams.push(`chunkSize=${rowsPerPage}`);
    // initialOffset is calculated based on page number and rowsPerPage
    const initialOffset = page * rowsPerPage;
    queryParams.push(`initialOffset=${initialOffset}`);
  }

  // Add query parameters to URL if any exist
  if (queryParams.length > 0) {
    url += `?${queryParams.join("&")}`;
  }

  const method = HttpMethod.GET;
  return await makeApiCall(url, method);
};

export const getSubscriberDetails = (
  id: number | undefined
): Promise<SubscriberDetailsResponse> => {
  const url = `${subscriberPath}/details?id=${id}`;
  const method = HttpMethod.GET;
  return makeApiCall(url, method);
};
