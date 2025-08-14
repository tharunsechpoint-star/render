import { SERVICE_URL } from "../../environment/api.enum";
import { makeApiCall } from "../../services/backendCommunicationService";
import { HttpMethod } from "../../utils/constants";
import type { configPayload, ccsConfig } from "./settingsInterface";

const base_url = SERVICE_URL.BASE_URL;

 

export const getCcsConfig = async (): Promise<ccsConfig> => {
  const url = base_url + "/ccs/";

  const method = HttpMethod.GET;
  const data: { result: ccsConfig } = await makeApiCall(url, method);
  return data.result;
};

export const updateHostName = (hostName?:string,location?:string) => {
  const url = base_url + "/ccs/add/hostname/";
  const method = HttpMethod.PUT;
  const payload = {hostName,location}
  return makeApiCall(url,method,payload)
}
export const updateLocation = (location:string) => {
  const url = base_url + "/ccs/add/location/";
  const method = HttpMethod.PUT;
  const payload = {location}
  return makeApiCall(url,method,payload)
}

export const registerSystemConfig = (payload:configPayload)=>{
  const url = base_url + "/ccs/register/";
  const method = HttpMethod.POST;
  return makeApiCall(url,method,payload)
}

export const connectToServer = (payload:string|null)=>{
  const url = base_url + "/ccs/connect/";
  const method = HttpMethod.POST;
  return makeApiCall(url,method,{primaryCcsMetadataIp:payload})
}
export const disconnectFromServer = (payload:string|null)=>{
  const url = base_url + "/ccs/disconnect/";
  const method = HttpMethod.POST;
  return makeApiCall(url,method,{primaryCcsMetadataIp:payload})
}

export const deleteSystemConfig = ()=> {
  const url = base_url + "/ccs/device/";
  const method = HttpMethod.DELETE;
  return makeApiCall(url,method)
}