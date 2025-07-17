import type { Interface } from "../interfaces/bridge/bridgeInterfaces";

// Interface for static routes payload.
export interface StaticRouteReq {
    destination: string;
    interfaceIndex: number;
    metric: number;
    nextHop: string;
    ipType: "ipv4" | "ipv6";
}

export interface StaticRouteRes {
    data: StaticRouteItem[];
    count: number;
}

export interface StaticRouteItem {
    id: number;
    destination: string;
    metric: number;
    nextHop: string;
    ip_type: "ipv4" | "ipv6";
    interfaceLink: Interface;
}



