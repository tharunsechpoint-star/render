import { SERVICE_URL } from "../../environment/api.enum";
import { makeApiCall } from "../../services/backendCommunicationService";
import { HttpMethod } from "../../utils/constants";
import type {
  profileFileObj,
  profileObj,
  profilePayload,
} from "./profileInterface";

const profile_url = SERVICE_URL.BASE_URL + "/profile";

export const getFiles = async (name?:string): Promise<{
  data: { all: profileFileObj[],selected:profileFileObj[] };
  message: string;
}> => {
  let url = profile_url + "/files";
  if(name){
    url = url + `/?name=${name}`;
  }
  const method = HttpMethod.GET;
  const response: any = await makeApiCall(url, method);
  return {
    data: response.data,
    message: response.message,
  };
};

export const isProfileExist = async (
  name: string
): Promise<{
  data: { isExists: boolean };
  message: string;
}> => {
  const url = profile_url + `/exists?name=${name}`;
  const method = HttpMethod.GET;
  const response: {
    data: { isExists: boolean };
    message: string;
  } = await makeApiCall(url, method);
  return {
    data: response.data,
    message: response.message,
  };
};

export const createProfile = (payload: profilePayload,isEdit?:boolean) => {
  const url = profile_url + "/";
  const method = isEdit ? HttpMethod.PUT : HttpMethod.POST;
  return makeApiCall(url, method, payload);
};

export const getAllProfiles = async (): Promise<{data:profileObj[],message:string}> => {
  const url = profile_url + "/all";
  const method = HttpMethod.GET;
  const response:any = await makeApiCall(url, method);
  return {
    data: response.data,
    message: response.message,
  }
};

export const getParticularProfile = async (
  name: string
): Promise<{
  data: profileObj;
  message: string;
}> => {
  const url = profile_url + `/?name=${name}`;
  const method = HttpMethod.GET;
  const response: any = await makeApiCall(url, method);
  return {
    data: response.data,
    message: response.message,
  };
};

export const deleteProfile = (name:string) => {
  const url = profile_url + `/?name=${name}`;
  const method = HttpMethod.DELETE;
  return makeApiCall(url,method)
}
