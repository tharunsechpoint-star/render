import { SERVICE_URL } from "../../environment/api.enum";
import { makeApiCall } from "../../services/backendCommunicationService";
import { HttpMethod } from "../../utils/constants";
import type { SubscribersPayload, SubscrberApiResponse } from "./subscriberAppgroupInterface";

const BaseUrl = SERVICE_URL.BASE_URL + "/subscriber";

export const getSubscribers = (
  payload: SubscribersPayload
): Promise<SubscrberApiResponse> => {
  const url = `${BaseUrl}/data?chunkSize=${payload.chunkSize}&initialOffset=${payload.initialOffset}&searchParam=${payload.searchParam}`;
  const mockUrl = `https://b81a540a-5aff-40d7-9a6f-72c33dcffc4a.mock.pstmn.io/subscribers/data?chunkSize=${payload.chunkSize}&initialOffset=${payload.initialOffset}&searchParam=${payload.searchParam}`;
  const method = HttpMethod.GET;
  return makeApiCall(mockUrl, method);
};
