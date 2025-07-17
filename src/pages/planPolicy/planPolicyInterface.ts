export interface PlanPolicyList {
  name: string;
  uploadLimit: number;
  downloadLimit: number;
  downloadLimitType: string;
  uploadLimitType: string;
  qosMode: string;
  isApplied: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Payload {
  name: string;
  uploadLimit: number;
  uploadLimitType: string;
  downloadLimit: number;
  downloadLimitType: string;
}
