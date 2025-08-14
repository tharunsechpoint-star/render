export type ValidatedFiles = {
  validFiles: File[];
  error: string;
};

export interface version {
  version: string;
  addedApplications: string[];
  addedCategories: string[];
  deprecatedApplications: string[];
  createdAt?: string;
  updatedAt?: string;
  status: "Not ACTIVATED" | "RETRY" | "FAILED";
}

export interface getApiType {
  uploadedVersion: version;
  currentVersion: Omit<version, "status">;
  releases: Omit<version, "status">[];
  totalCount: number;
}

export interface AppsDetails {
  addedApplications: string[];
  addedCategories: string[];
  deprecatedApplications: string[];
}

export interface releasesTableType {
  id: number;
  version: string;
  description: AppsDetails;
  createdAt?: string;
}
