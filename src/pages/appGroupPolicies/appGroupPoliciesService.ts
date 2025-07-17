import { SERVICE_URL } from "../../environment/api.enum";
import { makeApiCall } from "../../services/backendCommunicationService";
import { HttpMethod } from "../../utils/constants";
import type {
  GetAllPayload,
  SaveAppGroupPayload,
  SelectedAppGroupResponse,
  AppGroup,
} from "./appGroupPoliciesInterface";

const Base_URL = SERVICE_URL.BASE_URL + "/app-group-policy";

export const getAllAppGroupPolicies = async (
  payload: GetAllPayload
): Promise<AppGroup> => {
  let url =
    Base_URL +
    `/appGroups?size=${payload.chunkSize}&offset=${payload.page}&searchParam=${payload.searchQuery}`;
  if(payload.type){
    url += `&type=${payload.type}`;
  }
  const method = HttpMethod.GET;
  return makeApiCall(url, method, payload);
};

export const saveAppGroupPolicies = async (payload: SaveAppGroupPayload):Promise<{message:string}> => {
  const url = Base_URL;
  const method = HttpMethod.POST;
  return makeApiCall(url, method, payload);
};
export const deleteAppGroupPolicies = async (payload: {appGroupIds:number[]}):Promise<{message:string}> => {
  const url = Base_URL;
  const method = HttpMethod.DELETE;
  return makeApiCall(url, method, payload);
};
