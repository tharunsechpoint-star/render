export interface ShuntingPayload {
  subscribers: {
    isSelectAll:boolean;
    attach: string[]; // array is subscriberIds (string)
    detach: string[]; // array is subscriberIds (string)
  };
  networks: {
    attach: string[]; // array is subscriberIds (string)
    detach: string[]; // array is subscriberIds (string)
  };
  isGlobal?: boolean;
}

export interface SelectedShunting {
  isGlobal: boolean;
  networks: string[];
}

export interface ShuntingSubscriber {
  id: string;
  subscriberId: string;
  name: string;
  ipv4: number;
  ipv6: number;
  isShunting: boolean;
}

export interface ShuntingSubscriberResponse {
  subscribers: {
    all: ShuntingSubscriber[];
    selected: ShuntingSubscriber[];
  };
  length: number;
  isSelectAll: boolean;
}
