export interface AppGroup {
  id: number;
  name: string;
  subscriberAttached: number;
  applications: number;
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

export interface AppGroupResponse<T> {
  message: string;
  data: T;
}

export interface AppGroupListResponse {
  appGroupBlockings: AppGroup[];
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

export interface UpdateAppGroupPayload {
  addSubscriberIds?: number[];
  removeSubscriberIds?: number[];
  addAll?: boolean;
  removeAll?: boolean;
}
