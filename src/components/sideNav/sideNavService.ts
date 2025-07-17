import { SERVICE_URL } from "../../environment/api.enum";
import { oldMakeApiCall } from "../../services/backendCommunicationService";
import { HttpMethod } from "../../utils/constants";

const BASE_URL = SERVICE_URL.BASE_URL;

export const getNotificationsData = async () => {
  const url = `${BASE_URL}/notifications`;
  const method = HttpMethod.GET;
  return await oldMakeApiCall(url, method);
};
export const deleteNotifications = async () => {
  const url = `${BASE_URL}/notifications`;
  const method = HttpMethod.DELETE;
  return await oldMakeApiCall(url, method);
};
