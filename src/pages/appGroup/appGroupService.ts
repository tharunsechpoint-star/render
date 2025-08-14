import type { AxiosRequestConfig, AxiosRequestHeaders } from "axios";
import { SERVICE_URL } from "../../environment/api.enum";
import { HttpMethod } from "../../utils/constants";
import axios from "axios";


const errorHandler = (error: any) => {
  // console.log("error test", error);
  // console.error("Request failed msg:", error);
  // console.error("Request failed status:", error);
  // alert(error.response.status);
  // throw error;
};


const makeApiCall = async (
  url: string,
  method: string,
  data?: any,
  headers?: AxiosRequestHeaders,
  responseType: "json" | "blob" = "json"
  // params?: any
) => {
  // Get the token from localStorage or wherever you store it
  const token = sessionStorage.getItem("token");

  // Define the authorization header
  const config: AxiosRequestConfig = {
    method: method,
    url: url,
    data: data,
    headers: {
      Authorization: `Bearer ${token}`,
      ...headers,
    },
    responseType: responseType,
    // params: params,
  };

  try {
    const response = await axios(config);
    return { data: response.data, msg: "success" };
  } catch (error) {
    errorHandler(error);
    return { data: error, msg: "failed" };
  }
};

export const apiCall = async (url: string, method: HttpMethod, data?: any) => {
  try {
    const { data: responseData, msg } = await makeApiCall(
      url,
      method.toLowerCase(),
      data
    );

    if (msg === "success") {
      return responseData;
    } else {
      return responseData;
    }
  } catch (error) {
    return null;
  }
};

const app_url = SERVICE_URL.BASE_URL + "/appGroup";

export const getProtoCategoryList = async (id?: number, selected?: boolean) => {
  let url = `${app_url}/?listName=protoCategoryList&chunkSize=100&initialOffset=1`;
  if (id !== undefined) {
    url += `&appGroupId=${id}`;
  }
  if (selected !== undefined) {
    url += `&selected=${selected}`;
  }
  const method = HttpMethod.GET;
  return apiCall(url, method);
};

export const getAppCategoryList = async (id?: number, selected?: boolean) => {
  let url = `${app_url}/?listName=appCategoryList&chunkSize=100&initialOffset=1`;
  if (id !== undefined) {
    url += `&appGroupId=${id}`;
  }
  if (selected !== undefined) {
    url += `&selected=${selected}`;
  }
  const method = HttpMethod.GET;
  return makeApiCall(url, method);
};

export const getAppAttrList = async (id?: number) => {
  let url = `${app_url}/?listName=appAttrList&chunkSize=100&initialOffset=1`;
  if (id !== undefined) {
    url += `&appGroupId=${id}`;
  }
  const method = HttpMethod.GET;
  return apiCall(url, method);
};

export const getProtoAttrList = async (id?: number) => {
  let url = `${app_url}/?listName=protoAttrList&chunkSize=100&initialOffset=1`;
  if (id !== undefined) {
    url += `&appGroupId=${id}`;
  }
  const method = HttpMethod.GET;
  return apiCall(url, method);
};

export const getProtoNameList = async (
  initialOffset: number = 1,
  id?: number,
  categoryId?: number | undefined,
  search?: string,
  selected?: boolean,
  chunkSize?: number
) => {
  console.log("api Call")
  let url = `${app_url}/?listName=protoNameList&chunkSize=${chunkSize ?? 1000}&initialOffset=${initialOffset}`;
  if (id !== undefined) {
    url += `&appGroupId=${id}`;
  }
  if (selected !== undefined) {
    url += `&selected=${id}`;
  }
  if (search !== undefined) {
    url += `&search=${search}`;
  }
  if (categoryId !== undefined) {
    url += `&categoryId=${categoryId}`;
  }
  const method = HttpMethod.GET;

  return apiCall(url, method);
};

export const getSelectedAppAttr = (
  initialOffset: number = 1,
  id?: number | undefined,
  selected?: boolean,
  search?: string,
  categoryId?: number
) => {
  let url = `${app_url}/?listName=appNameList&chunkSize=12&initialOffset=${initialOffset}`;
  if (id !== undefined) {
    url += `&appGroupId=${id}`;
  }
  if (selected !== undefined) {
    url += `&selected=${selected}`;
  }
  if (search !== undefined) {
    url += `&search=${search}`;
  }
  if (categoryId !== undefined) {
    url += `&categoryId=${categoryId}`;
  }
  const method = HttpMethod.GET;

  return makeApiCall(url, method);
};

export const getAppNameList = async (
  initialOffset: number = 1,
  id?: number,
  categoryId?: number | undefined,
  search?: string,
  selected?: boolean,
  chunkSize?: number
) => {
  let url = `${app_url}/?listName=appNameList&chunkSize=${chunkSize ?? 1000}&initialOffset=${initialOffset}`;
  if (id !== undefined) {
    url += `&appGroupId=${id}`;
  }
  if (selected !== undefined) {
    url += `&selected=${id}`;
  }
  if (search !== undefined) {
    url += `&search=${search}`;
  }
  if (categoryId !== undefined) {
    url += `&categoryId=${categoryId}`;
  }
  const method = HttpMethod.GET;

  return makeApiCall(url, method);
};

export const getSelectedProtoAttr = (
  initialOffset: number = 1,
  id?: number | undefined,
  selected?: boolean,
  search?: string,
  categoryId?: number
) => {
  let url = `${app_url}/?listName=protoNameList&chunkSize=12&initialOffset=${initialOffset}`;
  if (id !== undefined) {
    url += `&appGroupId=${id}`;
  }
  if (selected !== undefined) {
    url += `&selected=${selected}`;
  }
  if (search !== undefined) {
    url += `&search=${search}`;
  }
  if (categoryId !== undefined) {
    url += `&categoryId=${categoryId}`;
  }
  const method = HttpMethod.GET;

  return makeApiCall(url, method);
};

export const getAppGroupSummery = () => {
  const url = `${app_url}/appGrpSummary?chunkSize=200&initialOffeset=1`;
  const method = HttpMethod.GET;
  return makeApiCall(url, method);
};

export const deletAppGroup = (id: number | null) => {
  const url = `${app_url}?appGroupId=${id}`;
  const method = HttpMethod.DELETE;
  return makeApiCall(url, method);
};
export const getApgroupDetails = (name: string) => {
  const url = `${app_url}/details?appGroup=${name}`;
  const method = HttpMethod.GET;
  return makeApiCall(url, method);
};

export const createAppGroup = (payload: any, id?: number) => {
  let url = `${app_url}/`;
  if (id !== undefined) {
    url += `?appGroupId=${id}`;
  }
  const method = HttpMethod.POST;
  return makeApiCall(url, method, payload);
};
