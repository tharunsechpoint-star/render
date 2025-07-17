export interface GetHttpEnrichment {
  id: number | string;
  name?: string;
  msisdn:string;
}

export interface HttpSubscriber {
  id: string;
  name: string;
  country: string;
  subscriberId: string;
  dpiPolicyId: string | number | null;
  shuntingPolicyId: string | number | null;
  createdAt: string;
  updatedAt: string;
  httpEnrichment: boolean;
  dpiPolicy: null;
}