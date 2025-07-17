// Interfaces for PCAP functionality

import type { subscriber } from "../profile/profileInterface";

export interface PcapSubscribers{
  id:string;
  ips: string[];
  name:string;
}
export interface PcapSubscriberPayload{
  fileName:string;
  packetSize?:number | string;
  ipAddress?:string;
  subscriberId?:string;
}
export interface PcapSubscribersResponse {
  data: subscriber[];
  length: number;
  message: string;
}
// Request interface for starting PCAP capture
export interface PcapStartRequest {
  packetSize: number;
  name?: string;
  fileName:string;
  ipAddress?: string;
}

// Response interface for API messages
export interface PcapMessageResponse {
  message: string;
  pcapId:number
}

// Response interface for PCAP capture status
export interface PcapCaptureResponse {
  capturedSize: number;
  packetSize: number;
  subscriberIPs?: string[];
}

export interface PcapLastCaptured {
  capturedSize: number;
  packetSize: number;
  nonSubscribersIpAddress: string[];
  name: string;
  ipaddress: string;
  fileName: string;
  pcapId: number;
}