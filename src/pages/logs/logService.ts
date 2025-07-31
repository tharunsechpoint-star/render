import { AxiosHeaders } from "axios";
import { SERVICE_URL } from "../../environment/api.enum";
import { makeApiCall } from "../../services/backendCommunicationService";
import { HttpMethod } from "../../utils/constants";

const BASE_URL = SERVICE_URL.BASE_URL + "/logs"; // Update with the correct logs service URL


export const getLogs = async ({
    page = 1,
    limit = 10,
    search = "",
    service,
    startDate,
    endDate,
  }: {
    page?: number;
    limit?: number;
    search?: string;
    service?: string;
    startDate?: string;
    endDate?: string;
  }) => {
    let url = `${BASE_URL}${service === "sshlogs" ? "/sshlogs" : ""}?page=${page}&limit=${limit}`;

    if (search) url += `&search=${encodeURIComponent(search)}`;
    if (startDate) url += `&startDate=${encodeURIComponent(startDate)}`;
    if (endDate) url += `&endDate=${encodeURIComponent(endDate)}`;
    
    // Append service only if it's NOT "sshlogs"
    if (service && service !== "sshlogs") url += `&service=${encodeURIComponent(service)}`;

    console.log("Fetching logs from:", url);
    const headers = new AxiosHeaders(); 
    return await makeApiCall(url, HttpMethod.GET, null, headers, "json");
  };



  export const downloadLogs = async (startDate: string, endDate: string) => {
    const url = `${BASE_URL}/generate-report`;
  
    try {
      return await makeApiCall(url, HttpMethod.POST, {
        startDate: startDate,
        endDate: endDate
      },  new AxiosHeaders({
        "Accept": "application/zip",  // Ensures the response is in ZIP format
        "Content-Type": "application/json" // Specifies the request payload format
      }), "blob") as Blob;
      
    } catch (error) {
      console.error("Error downloading logs:", error);
    }
  };



  export const getAuditLogs = async ({
  page = 1,
  limit = 10,
  module,
  search = "",
  startDate,
  endDate,
}: {
  page?: number;
  limit?: number;
  module?: string;
  search?: string;
  startDate?: string;
  endDate?: string;
}) => {
  let url = `${BASE_URL}/reuestAuditlogs?page=${page}&limit=${limit}`;

  if (module) url += `&module=${encodeURIComponent(module)}`;
  if (search) url += `&search=${encodeURIComponent(search)}`;
  if (startDate) url += `&startDate=${encodeURIComponent(startDate)}`;
  if (endDate) url += `&endDate=${encodeURIComponent(endDate)}`;

  console.log("Fetching audit logs from:", url);

  const headers = new AxiosHeaders(); 
  return await makeApiCall(url, HttpMethod.GET, null, headers, "json");
};
