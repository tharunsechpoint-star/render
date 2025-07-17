import { SERVICE_URL } from "../../environment/api.enum";
import { makeApiCall } from "../../services/backendCommunicationService";
import { HttpMethod } from "../../utils/constants";
import type {
  AppGrpDetails,
  AppGrpSummary,
  ICategory,
} from "./appGroupInterface";

const app_url = SERVICE_URL.BASE_URL + "/appGroup";

export const getAppGroupSummery = (): Promise<{
  data: AppGrpSummary[];
  count: number;
}> => {
  const url = `${app_url}/appGrpSummary?chunkSize=200&initialOffeset=1`;
  const method = HttpMethod.GET;
  return makeApiCall(url, method);
};

export const getApgroupDetails = (
  name: string
): Promise<{ resultObj: AppGrpDetails }> => {
  const url = `${app_url}/details?appGroup=${name}`;
  const method = HttpMethod.GET;
  return makeApiCall(url, method);
};

export const isAppGroupExist = (
  name: string
): Promise<{ result: boolean; message: string }> => {
  const url = app_url + `/exist?name=${name}`;
  const method = HttpMethod.GET;
  return makeApiCall(url, method);
};

export const getAppCategoryList = async (
  id?: number,
  selected?: boolean
): Promise<{ data: ICategory[]; totalCount: number }> => {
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

export const getProtoCategoryList = async (
  id?: number,
  selected?: boolean
): Promise<{ data: ICategory[]; totalCount: number }> => {
  let url = `${app_url}/?listName=protoCategoryList&chunkSize=100&initialOffset=1`;
  if (id !== undefined) {
    url += `&appGroupId=${id}`;
  }
  if (selected !== undefined) {
    url += `&selected=${selected}`;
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
): Promise<{ data: ICategory[]; totalCount: number }> => {
  let url = `${app_url}/?listName=appNameList&chunkSize=${
    chunkSize ?? 1000
  }&initialOffset=${initialOffset}`;
  if (id !== undefined) {
    url += `&appGroupId=${id}`;
  }
  if (selected !== undefined) {
    url += `&selected=${selected}`;
  }
  if (search !== "") {
    url += `&search=${search}`;
  }
  if (categoryId !== undefined) {
    url += `&categoryId=${categoryId}`;
  }
  const method = HttpMethod.GET;

  return makeApiCall(url, method);
};

export const getProtoNameList = async (
  initialOffset: number = 1,
  id?: number,
  categoryId?: number | undefined,
  search?: string,
  selected?: boolean,
  chunkSize?: number
): Promise<{ data: ICategory[]; totalCount: number }> => {
  let url = `${app_url}/?listName=protoNameList&chunkSize=${
    chunkSize ?? 1000
  }&initialOffset=${initialOffset}`;
  if (id !== undefined) {
    url += `&appGroupId=${id}`;
  }
  if (selected !== undefined) {
    url += `&selected=${selected}`;
  }
  if (search !== "") {
    url += `&search=${search}`;
  }
  if (categoryId !== undefined) {
    url += `&categoryId=${categoryId}`;
  }
  const method = HttpMethod.GET;

  return makeApiCall(url, method);
};

export const createAppGroup = (payload: any, id?: number) => {
  console.log(id);
  let url = `${app_url}/`;
  if (id !== undefined) {
    url += `?appGroupId=${id}`;
  }
  const method = HttpMethod.POST;
  return makeApiCall(url, method, payload);
};

export const deletAppGroup = (id: number | null) => {
  const url = `${app_url}?appGroupId=${id}`;
  const method = HttpMethod.DELETE;
  return makeApiCall(url, method);
};