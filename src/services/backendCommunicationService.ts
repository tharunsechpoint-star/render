import axios from "axios";
import type { AxiosRequestConfig, AxiosRequestHeaders } from "axios";
import { HttpMethod } from "../utils/constants";

const errorHandler = (error: any) => {
  // console.log("error test", error);
  // console.error("Request failed msg:", error);
  // console.error("Request failed status:", error);
  // alert(error.response.status);
  // throw error;
};

// export const makeApiCall = async (
//   url: string,
//   method: string,
//   data?: any,
//   headers?: AxiosRequestHeaders,
//   responseType: "json" | "blob" = "json"
//   // params?: any
// ) => {
//   // Get the token from localStorage or wherever you store it
//   const token = sessionStorage.getItem("token");

//   // Define the authorization header
//   const config: AxiosRequestConfig = {
//     method: method,
//     url: url,
//     data: data,
//     headers: {
//       Authorization: `Bearer ${token}`,
//       ...headers,
//     },
//     responseType: responseType,
//     // params: params,
//   };

//   try {
//     const response = await axios(config);
//     return { data: response.data, msg: "success" };
//   } catch (error) {
//     errorHandler(error);
//     return { data: error, msg: "failed" };
//   }
// };

export const makeApiCall = async <T>(
  url: string,
  method: string,
  data?: any,
  headers?: AxiosRequestHeaders,
  responseType: "json" | "blob" = "json",
  configOverrides?: AxiosRequestConfig
): Promise<T> => {
  const token = sessionStorage.getItem("token");

  const config: AxiosRequestConfig = {
    method,
    url,
    data,
    headers: {
      Authorization: token ? `Bearer ${token}` : "",
      ...headers,
    },
    responseType,
    ...configOverrides,
  };

  try {
    const response = await axios(config);
    return response.data as T; // ✅ Return only the actual API response
  } catch (error:any) {
     if (
      error?.response?.data instanceof Blob &&
      error?.response?.data.type === "application/json"
    ) {
      try {
        const errorText = await error.response.data.text();
        const errorJson = JSON.parse(errorText);
        return Promise.reject(new Error(errorJson.message || "Unknown error"));
      } catch (e) {
        return Promise.reject(new Error("Failed to parse error message"));
      }
    }

    return Promise.reject(error);
  }
};

export const oldMakeApiCall = async (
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
    timeout: 30000, // 30 second timeout
    // params: params,
  };

  try {
    const response = await axios(config);
    return { data: response.data, msg: "success" };
  } catch (error: any) {
    if (error.code === "ECONNABORTED") {
      console.error("Request timeout:", url);
    }
    errorHandler(error);
    return { data: error, msg: "failed" };
  }
};