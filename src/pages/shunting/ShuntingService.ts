import { SERVICE_URL } from "../../environment/api.enum";
import { makeApiCall } from "../../services/backendCommunicationService";
import { HttpMethod } from "../../utils/constants";
import type { SelectedShunting, ShuntingPayload, ShuntingSubscriberResponse } from "./shuntingInterface";

const base_url = SERVICE_URL.BASE_URL + "/shunting-policy";

export const shuntingDetails = (): Promise<SelectedShunting> => {
  return makeApiCall(base_url, HttpMethod.GET);
};
export const updateShunting = (
  payload: ShuntingPayload
): Promise<{ message: string }> => {
  const url = base_url;
  const method = HttpMethod.PATCH;
  return makeApiCall(url, method, payload);
};

export const getSubscribers = async (
  chunksize: number,
  page: number,
  searchParam: string
): Promise<ShuntingSubscriberResponse> => {
  const url =
    base_url +
    `/subscriber?searchParam=${searchParam}&chunkSize=${chunksize}&initialOffset=${page}`;
  const method = HttpMethod.GET;
  return makeApiCall(url, method);
};