export interface SubscriberIp {
    id: string;
    ipaddress: string[];
    ipType: 'ipv4' | 'ipv6';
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
    dpiPolicyId: string | null;
    createdAt: string;
    updatedAt: string;
    dpiPolicy: DpiPolicy | null;
    subscriberIps: SubscriberIp[];
}

export interface SubscriberCreatePayload {
    name: string;
    country: string;
    subscriberId: string;
    subscriberIps: Omit<SubscriberIp, 'id' | 'subscriberId'>[];
}

export interface SubscriberUpdatePayload {
    subscriberId: string;
    name?: string;
    country?: string;
    addSubscriberIps?: Omit<SubscriberIp, 'id' | 'subscriberId'>[];
    removeSubscriberIps?: Omit<SubscriberIp, 'id' | 'subscriberId'>[];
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
        subscribers:Subscriber[],
        totalPages: number,
        currentPage: number,
        length: number;
    };
}
