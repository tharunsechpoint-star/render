import { SERVICE_URL } from "../../environment/api.enum";
import { makeApiCall } from "../../services/backendCommunicationService";
import { HttpMethod } from "../../utils/constants";
import type { Payload } from "./planPolicyInterface";

const planPolicy_url = SERVICE_URL.BASE_URL + "/planpolicy";

export const getAllPlanPolicy = async (
  chunkSize: number,
  page: number,
  searchParams: string
) => {
  const url = planPolicy_url +
    `?initialOffset=${page}&chunkSize=${chunkSize}&searchParam=${searchParams}`;
  const method = HttpMethod.GET;
  return makeApiCall(url, method);
};

export const deletePlanPolicy = (name: string) => {
  const url = planPolicy_url + `?name=${name}`;
  const method = HttpMethod.DELETE;
  return makeApiCall(url, method);
};

export const isExist = (name: string) => {
  const url = planPolicy_url + `/exists?name=${name}`;
  const method = HttpMethod.GET;
  return makeApiCall(url, method);
};

export const createPlanPolicy = (payload: Payload, isEdit?: boolean) => {
  const url = planPolicy_url + "/";
  let method = HttpMethod.POST;
  if (isEdit) {
    method = HttpMethod.PUT;
  }
  return makeApiCall(url, method, payload);
};