export interface SubscribersPayload {
  chunkSize: number;
  initialOffset: number;
  searchParam: string;
}

export interface SubscriberGeneric {
  id: number;
  subscriberId: string;
}

export interface SubscrberApiResponse {
  message: string;
  data: {
    all: SubscriberGeneric[];
    selected: SubscriberGeneric[];
    length: number;
    totalPage: number;
  };
}
