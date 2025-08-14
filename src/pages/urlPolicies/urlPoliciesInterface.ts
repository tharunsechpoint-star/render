export interface GetAllPayload {
  chunkSize: number;
  page: number;
  searchQuery?: string;
  type?: "allow" | "deny";
}

export interface FileResponse {
  id: number;
  fileName: string;
  fileSize: string;
}

export interface UrlFiles {
  message: string;
  data: FileResponse[];
  length: number;
  totalPages: number;
}

export interface SaveFilePayload {
  type?: "allow" | "deny";
  files: string[];
  selectAll?: boolean;
}

export interface SelectedFiles {
  id: number;
  fileName: string;
  fileSize: string;
}

export interface SelectedFilesResponse {
  message: string;
  data: SelectedFiles[];
  length: number;
  totalPages: number;
}
