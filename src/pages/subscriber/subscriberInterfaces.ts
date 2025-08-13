export interface SubscriberIp {
  id: string;
  ipaddress: string[];
  ipType: "ipv4" | "ipv6";
  subscriberId: string;
}

export interface DpiPolicy {
  // Add DPI policy fields when needed
}

export interface Subscriber {
  id: string;
  name: string;
  country: string;
  subscriberId: string;
  ipv4Count: number;
  ipv6Count: number;
}

export interface SubscriberCreatePayload {
  name?: string;
  location?: string;
  subscriberId: string;
  subscriberIps?: Omit<SubscriberIp, "id" | "subscriberId">[];
  addIps?: string[];
  removeIps?: string[];
  downloadPercentage?: number;
  uploadPercentage?: number;
}

export interface SubscriberUpdatePayload {
  subscriberId: string;
  name?: string;
  country?: string;
  addSubscriberIps?: Omit<SubscriberIp, "id" | "subscriberId">[];
  removeSubscriberIps?: Omit<SubscriberIp, "id" | "subscriberId">[];
}

export interface SubscriberExistsResponse {
  message: string;
  data: {
    isExists: boolean;
  };
}

export interface SubscriberResponse {
  message: string;
}

export interface SubscriberListResponse {
  message: string;
  data: {
    subscribers: Subscriber[];
    totalPages: number;
    currentPage: number;
    length: number;
  };
}

export interface SubscriberDetailsResponse {
  message: string;
  data: {
    id: string;
    subscriberId: string;
    location: string | null;
    ips: string[];
    downloadPercentage: number;
    uploadPercentage: number;
    profile: {
      id: number;
      name: string;
      dnsSafeSearch: boolean;
    } | null;
    rateLimiting: {
      id: string;
      name: string;
      upload: string;
      download: string;
      updatedAt: string;
    };
    appGroupBlocking: {
      id: string;
      name: string;
    }[];
    appGroupRateLimiting: {
      appGroup: {
        id: string;
        name: string;
      };
      planPolicy: {
        id: string;
        name: string;
        upload: string;
        download: string;
        updatedAt: string;
      };
    }[];
  };
}
