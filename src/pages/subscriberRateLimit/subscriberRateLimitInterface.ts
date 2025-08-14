export interface RateLimitPlan {
  id: number;
  name: string;
  subscriberAttached: number;
  uploadLimit: string;
  downloadLimit: string;
  updatedAt: string;
}

export interface Subscriber {
  id: number;
  subscriberId: string;
  isAttached?: boolean;
}

export interface PaginationParams {
  chunkSize: number;
  initialOffset: number;
  searchParam?: string;
}

export interface RateLimitResponse<T> {
  message: string;
  data: T;
}

export interface RatePlanListResponse {
  planPolicyDetails: RateLimitPlan[];
  length: number;
  totalPages: number;
  currentPage: number;
}

export interface SubscriberListResponse {
  subscribers: Subscriber[];
  length: number;
  totalPages: number;
  currentPage: number;
  isSelectAll: boolean;
}

export interface UpdateSubscriberPlanPayload {
  addSubscriberIds?: number[];
  removeSubscriberIds?: number[];
  addAll?: boolean;
  removeAll?: boolean;
}

export interface Response {
  message: string;
}
