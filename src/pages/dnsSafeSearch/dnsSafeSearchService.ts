import { AxiosHeaders } from "axios";
import { SERVICE_URL } from "../../environment/api.enum";
import { makeApiCall } from "../../services/backendCommunicationService";
import { HttpMethod } from "../../utils/constants";
import type {
  dnsSafeSearchDetails,
  dnsViewDetails,
} from "./dnsSafeSearchInterface";

const dnsBase_url = SERVICE_URL.BASE_URL + "/dns-search";

export const createDns = (payload: dnsSafeSearchDetails) => {
  const url = dnsBase_url;
  const method = HttpMethod.POST;
  const formData = new FormData();
  const headers = new AxiosHeaders();
  headers.set("Content-Type", "multipart/form-data");

  formData.append("name", payload.name);

  if (payload.ipv4 && payload.ipv4.length > 0) {
    formData.append("ipv4", payload.ipv4);
  }

  if (payload.ipv6 && payload.ipv6.length > 0) {
    formData.append("ipv6", payload.ipv6);
  }

  if (payload.file) {
    formData.append("file", payload.file);
  }

  console.log("FormData:", formData);
  return makeApiCall(url, method, formData, headers);
};

export const updateDns = (payload: dnsSafeSearchDetails) => {
  const url = dnsBase_url + `/?name=${payload.name}`;
  const method = HttpMethod.PUT;
  const formData = new FormData();
  const headers = new AxiosHeaders();
  headers.set("Content-Type", "multipart/form-data");
  if (payload.ipv4 && payload.ipv4.length > 0) {
    formData.append("ipv4", payload.ipv4);
  }

  if (payload.ipv6 && payload.ipv6.length > 0) {
    formData.append("ipv6", payload.ipv6);
  }
  if (payload.file) {
    formData.append("file", payload.file);
  }
  return makeApiCall(url, method, payload, headers);
};

export const isDnsExist = async (
  name: string
): Promise<{
  data: { isExists: boolean };
  message: string;
}> => {
  const url = dnsBase_url + `/exists?name=${name}`;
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

export const getDnsDetails = (
  chunkSize: number,
  initialOffset: number,
  searchText: string
): Promise<{
  data: dnsViewDetails[];
  length: number;
  message: string;
}> => {
  const url =
    dnsBase_url +
    `/all?chunkSize=${chunkSize}&initialOffset=${initialOffset}&searchParam=${searchText}`;

  const method = HttpMethod.GET;
  return makeApiCall(url, method);
};

export const deleteDnsSearch = (name: string):Promise<{message:string}> => {
  const url = dnsBase_url + `/?name=${name}`;
  const method = HttpMethod.DELETE;
  return makeApiCall(url, method);
};
