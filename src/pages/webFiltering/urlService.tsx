// https://192.168.6.90/api/v1/auth/users

import { SERVICE_URL } from "../../environment/api.enum";
import { makeApiCall } from "../../services/backendCommunicationService";
import { HttpMethod } from "../../utils/constants";
import { AxiosHeaders } from "axios";
import type { AxiosRequestHeaders } from "axios";
import type {
  CategoryFile,
  localServerFile,
  NonClassifiedCategory,
  payloadLocalServerFiles,
  SingleFile,
} from "./UrlInterface";

interface ApiCallProps {
  url: string;
  method: HttpMethod;
  data?: any;
  headers?: AxiosRequestHeaders;
  responseType: "json" | "blob";
}

// Url File Upload Api's start

interface UploadUrlFile {
  file: File | undefined;
  addPath: boolean;
}

const sslUrlPath = SERVICE_URL.BASE_URL;
const non_classified_path = SERVICE_URL.BASE_URL + "/non-classified-file";

export const getFileCategories = async (): Promise<{
  data: NonClassifiedCategory[];
  message: string;
}> => {
  const url = non_classified_path + "/all-categories";
  const method = HttpMethod.GET;
  const response: any = await makeApiCall(url, method);
  return {
    data: response.data,
    message: response.message,
  };
};

export const getFilesByCategory = async (
  category: string | undefined,
  chunkSize: number,
  initialOffset: number,
  searchText?: string
): Promise<{
  data: CategoryFile[];
  message: string;
  totalCount: number;
}> => {
  const url =
    non_classified_path +
    `/categories?fileType=${category}&chunkSize=${chunkSize}&initialOffset=${initialOffset}&searchParam=${searchText}`;
  const method = HttpMethod.GET;
  const response: any = await makeApiCall(url, method);
  return {
    data: response.data,
    message: response.message,
    totalCount: response.length,
  };
};

export const uploadNonClassifiedFile = async (
  type: string | undefined,
  file: File,
  onProgress: React.Dispatch<React.SetStateAction<number>>,
  onSpeedUpdate: React.Dispatch<React.SetStateAction<string>>,
  signal: AbortSignal,
  fileName?: string | undefined
) => {
  let url = non_classified_path;
  const formData = new FormData();
  formData.append("type", type || "");
  formData.append("file", file);
  if (fileName) {
    url = url + `/over-write`;
    formData.append("name", fileName);
  }
  const method = HttpMethod.POST;
  const headers = new AxiosHeaders();
  headers.set("Content-Type", "multipart/form-data");

  let lastTime = Date.now();
  let lastLoaded = 0;

  return makeApiCall(url, method, formData, headers, "json", {
    onUploadProgress: (progressEvent) => {
      if (progressEvent.total) {
        const percentCompleted = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total
        );
        onProgress(percentCompleted);
      }
      const currentTime = Date.now();
      const elapsedTime = (currentTime - lastTime) / 1000; // Convert to seconds
      const uploadedSinceLast = progressEvent.loaded - lastLoaded; // Bytes uploaded
      const speedInMbps = (uploadedSinceLast * 8) / (elapsedTime * 1_000_000); // Convert to Mbps

      if (elapsedTime > 0) {
        onSpeedUpdate(`${speedInMbps.toFixed(2)} Mbps`);
      }

      lastTime = currentTime;
      lastLoaded = progressEvent.loaded;
    },
    signal,
  });
};

export const multiUploadNonClassifiedFiles = async (
  type: string | undefined,
  files: File[],
  onProgress: React.Dispatch<React.SetStateAction<number[]>>,
  onSpeedUpdate: React.Dispatch<React.SetStateAction<string[]>>,
  signal: AbortSignal,
  fileName?: string | undefined
) => {
  let url = non_classified_path;
  const isOverwrite = !!fileName;

  // Initialize progress and speed arrays
  const initialProgress = files.map(() => 0);
  const initialSpeeds = files.map(() => "0.00 Mbps");
  onProgress(initialProgress);
  onSpeedUpdate(initialSpeeds);

  // Track total progress for all files
  let totalSize = files.reduce((sum, file) => sum + file.size, 0);
  let totalUploaded = 0;

  // For overwrite, we need to use the specific URL path
  if (isOverwrite) {
    url = url + `/over-write`;
  }

  // Create an array to store all upload promises
  const uploadPromises = files.map((file, index) => {
    const formData = new FormData();
    formData.append("type", type || "");
    formData.append("file", file);

    // Only add the name if we're in overwrite mode
    if (isOverwrite && fileName) {
      formData.append("name", fileName);
    }

    const method = HttpMethod.POST;
    const headers = new AxiosHeaders();
    headers.set("Content-Type", "multipart/form-data");

    let lastTime = Date.now();
    let lastLoaded = 0;

    return makeApiCall(url, method, formData, headers, "json", {
      onUploadProgress: (progressEvent) => {
        // Use optional chaining and nullish coalescing to handle undefined total
        const total = progressEvent.total ?? file.size;

        // Update progress for this specific file
        onProgress((prev) => {
          const newProgress = [...prev];
          newProgress[index] = Math.round((progressEvent.loaded * 100) / total);
          return newProgress;
        });

        // Calculate speed
        const currentTime = Date.now();
        const elapsedTime = (currentTime - lastTime) / 1000; // Convert to seconds
        const uploadedSinceLast = progressEvent.loaded - lastLoaded; // Bytes uploaded

        if (elapsedTime > 0) {
          const speedInMbps =
            (uploadedSinceLast * 8) / (elapsedTime * 1_000_000); // Convert to Mbps

          onSpeedUpdate((prev) => {
            const newSpeeds = [...prev];
            newSpeeds[index] = `${speedInMbps.toFixed(2)} Mbps`;
            return newSpeeds;
          });
        }

        lastTime = currentTime;
        lastLoaded = progressEvent.loaded;
      },
      signal,
    });
  });

  // Return results from all uploads
  return Promise.all(uploadPromises);
};

// export const multiUploadNonClassifiedFiles = async (
//   type: string | undefined,
//   files: File[],
//   onProgress: React.Dispatch<React.SetStateAction<number[]>>,
//   onSpeedUpdate: React.Dispatch<React.SetStateAction<string[]>>,
//   signal: AbortSignal,
//   fileName?: string | undefined
// ) => {
//   let url = non_classified_path;
//   const isOverwrite = !!fileName;

//   // Initialize progress and speed arrays
//   const initialProgress = [0]; // Single progress for all files
//   const initialSpeeds = ["0.00 Mbps"]; // Single speed for all files
//   onProgress(initialProgress);
//   onSpeedUpdate(initialSpeeds);

//   // For overwrite, we need to use the specific URL path
//   if (isOverwrite) {
//     url = url + `/over-write`;
//   }

//   // Create a single FormData object for all files
//   const formData = new FormData();
//   formData.append("type", type || "");
//   files.forEach((file) => {
//     formData.append("files", file);
//   });

//   // Only add the name if we're in overwrite mode
//   if (isOverwrite && fileName) {
//     formData.append("name", fileName);
//   }

//   const method = HttpMethod.POST;
//   const headers = new AxiosHeaders();
//   headers.set("Content-Type", "multipart/form-data");

//   let lastTime = Date.now();
//   let lastLoaded = 0;

//   // Make a single API call for all files
//   return makeApiCall(url, method, formData, headers, "json", {
//     onUploadProgress: (progressEvent) => {
//       // Use optional chaining and nullish coalescing to handle undefined total
//       const total =
//         progressEvent.total ?? files.reduce((sum, file) => sum + file.size, 0);

//       // Update progress for all files
//       onProgress(() => {
//         const progress = Math.round((progressEvent.loaded * 100) / total);
//         return [progress];
//       });

//       // Calculate speed
//       const currentTime = Date.now();
//       const elapsedTime = (currentTime - lastTime) / 1000; // Convert to seconds
//       const uploadedSinceLast = progressEvent.loaded - lastLoaded; // Bytes uploaded

//       if (elapsedTime > 0) {
//         const speedInMbps = (uploadedSinceLast * 8) / (elapsedTime * 1_000_000); // Convert to Mbps

//         onSpeedUpdate(() => {
//           return [`${speedInMbps.toFixed(2)} Mbps`];
//         });
//       }

//       lastTime = currentTime;
//       lastLoaded = progressEvent.loaded;
//     },
//     signal,
//   });
// };

export const getHistoryFiles = async (
  fileName: string | undefined
): Promise<{
  data: CategoryFile[];
  message: string;
}> => {
  const url = non_classified_path + `/history?name=${fileName}`;
  const method = HttpMethod.GET;
  const response: any = await makeApiCall(url, method);
  return {
    data: response.data,
    message: response.message,
  };
};

export const uploadFile = async (payload: UploadUrlFile) => {
  console.log(payload);
  const url = sslUrlPath + "/file/upload";
  const method = HttpMethod.POST;
  const formData = new FormData();
  if (payload.file) {
    formData.append("file", payload.file);
    formData.append("addPath", payload.addPath.toString());
  }
  const headers = new AxiosHeaders();
  headers.set("Content-Type", "multipart/form-data");
  return await makeApiCall(url, method, formData, headers);
};

export const getSingleFileDetails = async (
  fileName: string | undefined,
  category: string
): Promise<{ data: SingleFile; message: string }> => {
  const url = non_classified_path + `/?name=${fileName}&fileType=${category}`;
  const method = HttpMethod.GET;
  const response: { message: string; data: SingleFile } = await makeApiCall(
    url,
    method
  );
  return {
    data: response.data,
    message: response.message,
  };
};

export const deleteFile = async (
  names: string[]
): Promise<{
  message: string;
}> => {
  const nameArray = Array.isArray(names) ? names : [names];

  // Build URL with query parameters for multiple names
  const queryParams = nameArray
    .map((name) => `name[]=${encodeURIComponent(name)}`)
    .join("&");

  const url = non_classified_path + `/?${queryParams}`;
  const method = HttpMethod.DELETE;
  return makeApiCall(url, method);
};

export const downloadFiles = async (fileNames: string[][]) => {
  const base_url = SERVICE_URL.BASE_URL;
  const payload = {
    fileGroups: fileNames, // Expecting an array of arrays
  };

  const url = base_url + `/download/nested-zip`;
  const method = HttpMethod.POST;

  try {
    const response = await makeApiCall<ArrayBuffer>(
      url,
      method,
      payload,
      undefined,
      "blob"
    ); // Ensuring we get an ArrayBuffer

    if (response) {
      // Convert response to a Blob
      const blob = new Blob([response], { type: "application/zip" });

      // Create a link element to trigger the download
      const downloadUrl = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = downloadUrl;
      a.download = "files.zip"; // Set the desired ZIP file name
      document.body.appendChild(a);
      a.click();
      a.remove(); // Clean up the link after download
      window.URL.revokeObjectURL(downloadUrl); // Free memory
    } else {
      console.error("Failed to download files");
    }
  } catch (error) {
    console.error("Download error:", error);
  }
};

export const getLocalServerFiles = (): Promise<{ data: localServerFile[] }> => {
  const url = non_classified_path + "/filesInDir";
  const method = HttpMethod.GET;
  return makeApiCall(url, method);
};

export const postLocalServerFiles = (
  payload: payloadLocalServerFiles
): Promise<{ message: string }> => {
  const url = non_classified_path + "/uploadFromDir";
  const method = HttpMethod.POST;
  return makeApiCall(url, method, payload);
};



export const updateRedirectUri = async (
  fileName: string,
  redirectUri: string
): Promise<{
  message: string;
  fileName: string;
  newRedirectUri: string;
}> => {
  const url = non_classified_path + "/redirect-uri";
  const method = HttpMethod.POST;
  const payload = { fileName, redirectUri };

  return makeApiCall(url, method, payload);
  // return {
  //   message: response.message,
  //   fileName: response.fileName,
  //   newRedirectUri: response.newRedirectUri,
  // };
};
