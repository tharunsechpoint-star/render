import { SERVICE_URL } from "../../environment/api.enum";
import { makeApiCall } from "../../services/backendCommunicationService";
import { HttpMethod } from "../../utils/constants";
import type {
  GetAllPayload,
  SaveAppGroupPayload,
  SelectedAppGroupResponse,
  AppGroup,
} from "./appGroupPoliciesInterface";

const Base_URL = SERVICE_URL.BASE_URL + "/app-group-allowed-deny";

export const getAllAppGroupPolicies = async (
  payload: GetAllPayload
): Promise<AppGroup> => {
  const url =
    Base_URL +
    `/data?chunkSize=${payload.chunkSize}&initialOffset=${payload.page}&searchParam=${payload.searchQuery}`;
  const method = HttpMethod.GET;
  return makeApiCall(url, method, payload);
};

export const saveAppGroupPolicies = async (payload: SaveAppGroupPayload) => {
  const url = Base_URL;
  const method = HttpMethod.POST;
  return makeApiCall(url, method, payload);
};
export const deleteAppGroupPolicies = async (payload: SaveAppGroupPayload) => {
  const url = Base_URL;
  const method = HttpMethod.DELETE;
  return makeApiCall(url, method, payload);
};

export const selectedAllowAppGroupFiles = (
  payload: GetAllPayload
): Promise<SelectedAppGroupResponse> => {
  const url =
    Base_URL +
    `/allowed/data?chunkSize=${payload.chunkSize}&initialOffset=${payload.page}&searchParam=${payload.searchQuery}`;
  const method = HttpMethod.GET;
  return makeApiCall(url, method, payload);
};

export const selectedDenyAppGroupFiles = (
  payload: GetAllPayload
): Promise<SelectedAppGroupResponse> => {
  const url =
    Base_URL +
    `/deny/data?chunkSize=${payload.chunkSize}&initialOffset=${payload.page}&searchParam=${payload.searchQuery}`;
  const method = HttpMethod.GET;
  return makeApiCall(url, method, payload);
};
