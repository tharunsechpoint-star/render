export interface SubscriberProfile {
  id: number;
  name: string;
  subscriberAttached: number;
  updatedAt: string;
}

export interface Subscriber {
  id: number;
  subscriberId: string;
  isAttached?: boolean;
}

export interface SubscriberProfileResponse<T> {
  message: string;
  data: T;
}

export interface ProfileListResponse {
  profileDetails: SubscriberProfile[];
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

export interface UpdateSubscriberProfilePayload {
  addSubscriberIds?: number[];
  removeSubscriberIds?: number[];
  addAll?: boolean;
  removeAll?: boolean;
}

export interface PaginationParams {
  chunkSize: number;
  initialOffset: number;
  searchParam?: string;
}
