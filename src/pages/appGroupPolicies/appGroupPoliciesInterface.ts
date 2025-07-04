export interface GetAllPayload {
  chunkSize: number;
  page: number;
  searchQuery?: string;
}

export interface AppGroupResponse {
  id: number;
  name: string;
  applicationCount: string;
}

export interface AppGroup {
  message: string;
  data: AppGroupResponse[];
  length: number;
  totalPages: number;
}

export interface SaveAppGroupPayload {
  allowedDeny: "allowed" | "deny";
  appGroupIds: number[];
  selectAll: boolean;
}

export interface SelectedAppGroup {
  id: number;
  name: string;
  applicationCount: string;
}

export interface SelectedAppGroupResponse {
  message: string;
  data: SelectedAppGroup[];
  length: number;
  totalPages: number;
}