import axios from "axios";
import { SERVICE_URL } from "../../environment/api.enum";
import { makeApiCall } from "../../services/backendCommunicationService";
import { HttpMethod } from "../../utils/constants";
import type {
  PcapStartRequest,
  PcapMessageResponse,
  PcapCaptureResponse,
  PcapSubscribersResponse,
  PcapSubscriberPayload,
  PcapLastCaptured,
} from "./pcapInterface";

const pcapPath = SERVICE_URL.BASE_URL + "/pcap";
const pcapSubscriber = SERVICE_URL.BASE_URL + "/subscriber/pcap";

export const getPcapSubscribers = async (
  chuckSize: number,
  page: number,
  searchParams: string,
  subscriberName: boolean,
  ipAddress: boolean,
  subscriberId: boolean
): Promise<PcapSubscribersResponse> => {
  const url = `${pcapSubscriber}?chuckSize=${chuckSize}&initialOffset=${page}&searchParam=${searchParams}&name=${subscriberName}&ipAddress=${ipAddress}&subscriberId=${subscriberId}`;
  // const url = `${pcapPath}/subscribers`;
  // const url = `http://localhost:3001/subscribers?chunkSize=${chuckSize}&page=${page}`;
  const method = HttpMethod.GET;
  return makeApiCall(url, method);
};

export const getLastPcap = async (): Promise<PcapLastCaptured> => {
  const url = `${pcapPath}/lastPcap`;
  const method = HttpMethod.GET;
  return await makeApiCall(url, method);
};

export const startPcapCapture = async (
  payload: PcapSubscriberPayload
): Promise<PcapMessageResponse> => {
  const url = `${pcapPath}/start`;
  const method = HttpMethod.POST;
  return await makeApiCall(url, method, payload);
};

export const stopPcapCapture = async (
  pcapId: number | undefined
): Promise<Omit<PcapMessageResponse, "pcapId">> => {
  const url = `${pcapPath}/stop/${pcapId}`;
  const method = HttpMethod.POST;
  return await makeApiCall(url, method);
};

export const getPcapCaptureStatus = async (
  pcapId: number | undefined
): Promise<PcapCaptureResponse> => {
  const url = `${pcapPath}/status/${pcapId}`;
  const method = HttpMethod.GET;
  return await makeApiCall(url, method);
};

export const downloadPcapFile = async (
  pcapId: number | undefined,
  fileName: string
) => {
  const token = sessionStorage.getItem("token");
  const url = `${pcapPath}/download/${pcapId}`;
  console.log(fileName);
  try {
    const response = await axios.get<ArrayBuffer>(url, {
      headers: {
        Authorization: token ? `Bearer ${token}` : "",
      },
      responseType: "blob",
    });
    console.log(response.headers);
    console.log(response.headers["content-disposition"]);
    return {
      data: response.data,
      filename: getFilenameFromHeader(
        fileName,
        response.headers["content-disposition"]
      ),
    };
  } catch (error: any) {
    return Promise.reject(error);
  }
};

const getFilenameFromHeader = (
  fileName: string,
  contentDisposition?: string
): string => {
  if (!contentDisposition) return `${fileName}.pcap`;
  const match = contentDisposition.match(/filename="?([^"]+)"?/);
  return match?.[1] || `${fileName}.pcap`;
};
