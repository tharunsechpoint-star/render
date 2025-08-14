import { SERVICE_URL } from "../../environment/api.enum";
import { makeApiCall } from "../../services/backendCommunicationService";
import { HttpMethod } from "../../utils/constants";
import type { ConatinerListRes } from "./moniterInterface";

const base_url = SERVICE_URL.BASE_URL + "/v1";

export const getContainerrList = (): Promise<ConatinerListRes> => {
  const url = base_url + "/container-stats/list";
  const method = HttpMethod.GET;
  return makeApiCall(url, method);
};