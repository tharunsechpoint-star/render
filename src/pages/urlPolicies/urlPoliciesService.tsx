import { SERVICE_URL } from "../../environment/api.enum";
import { makeApiCall } from "../../services/backendCommunicationService";
import { HttpMethod } from "../../utils/constants";
import type {
  GetAllPayload,
  SaveFilePayload,
  SelectedFilesResponse,
  UrlFiles,
} from "./urlPoliciesInterface";

const Base_URL = SERVICE_URL.BASE_URL + "/url-policy";

export const getAllUrlPolicies = async (
  payload: GetAllPayload
): Promise<UrlFiles> => {
  const url =
    Base_URL +
    `?type=${payload.type}&limit=${payload.chunkSize}&page=${payload.page}&search=${payload.searchQuery}&selected=false`;
  const method = HttpMethod.GET;
  return makeApiCall(url, method, payload);
};

export const saveUrlPolicies = async (
  payload: SaveFilePayload
): Promise<{ message: string }> => {
  const url = Base_URL;
  const method = HttpMethod.POST;
  return makeApiCall(url, method, payload);
};
export const deleteUrlPolicies = async (
  payload: SaveFilePayload
): Promise<{ message: string }> => {
  const url = Base_URL;
  const method = HttpMethod.DELETE;
  return makeApiCall(url, method, payload);
};

export const selectedAllowFiles = (
  payload: GetAllPayload
): Promise<SelectedFilesResponse> => {
  const url =
    Base_URL +
    `?type=${payload.type}&limit=${payload.chunkSize}&page=${payload.page}&search=${payload.searchQuery}&selected=true`;
  const method = HttpMethod.GET;
  return makeApiCall(url, method, payload);
};

export const selectedDenyFiles = (
  payload: GetAllPayload
): Promise<SelectedFilesResponse> => {
  const url =
    Base_URL +
    `?type=${payload.type}&limit=${payload.chunkSize}&page=${payload.page}&search=${payload.searchQuery}&selected=true`;
  const method = HttpMethod.GET;
  return makeApiCall(url, method, payload);
};
