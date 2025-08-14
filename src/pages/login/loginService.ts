import { SERVICE_URL } from "../../environment/api.enum";
import { makeApiCall } from "../../services/backendCommunicationService";
import { HttpMethod } from "../../utils/constants";

const BASE_URL = SERVICE_URL.BASE_URL;

export const loginUser = async (payload: any) => {
  const url = `${BASE_URL}/login`;
  console.log("url", url);
  return {data:{},msg:"success"}
};

export const logoutUser = async () => {
  const url = `${BASE_URL}/login`;
  console.log("url", url);
  return { data: {}, msg: "success" };
};

