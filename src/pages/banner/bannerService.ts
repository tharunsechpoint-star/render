import { SERVICE_URL } from "../../environment/api.enum";
import { makeApiCall } from "../../services/backendCommunicationService";
import { HttpMethod } from "../../utils/constants";
import type { BannerInputType, bannerListType } from "./bannerInterface";

const banner_Url = SERVICE_URL.BASE_URL + "/banner";

export const getBannerList = (): Promise<bannerListType[]> => {
  const url = banner_Url + "/all";
  const method = HttpMethod.GET;
  return makeApiCall(url, method);
};

export const createBanner = (
  payload: BannerInputType,
  isEdit: boolean
): Promise<{ message: string }> => {
  const url = banner_Url;
  const method = isEdit ? HttpMethod.PUT : HttpMethod.POST;
  const myPayload = {
    name: payload.name,
    customText: payload.blockMessage,
  };
  return makeApiCall(url, method, myPayload);
};

export const deleteBanner = (name: string): Promise<{ message: string }> => {
  const url = banner_Url + "/remove";
  const method = HttpMethod.DELETE;
  return makeApiCall(url, method, { name });
};
