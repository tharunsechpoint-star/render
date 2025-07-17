import { SERVICE_URL } from "../../environment/api.enum";
import { makeApiCall } from "../../services/backendCommunicationService";
import { HttpMethod } from "../../utils/constants";
import type { HttpSubscriber } from "./httpEnrichmentInterface";

const Base_url = SERVICE_URL.BASE_URL + "/subscriber/enrichment-subscribers";

export const getSubscribers = async (): Promise<{
  message: string;
  data: HttpSubscriber[];
}> => {
  const url = Base_url;
  return makeApiCall(url, HttpMethod.GET);
};
