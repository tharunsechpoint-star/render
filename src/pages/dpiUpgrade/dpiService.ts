import axios, { AxiosHeaders } from "axios";
import { SERVICE_URL } from "../../environment/api.enum";
import { HttpMethod } from "../../utils/constants";
import { makeApiCall } from "../../services/backendCommunicationService";
import type { getApiType } from "./dpiUploadInterface";

const non_classified_path = SERVICE_URL.BASE_URL + "/non-classified-file";
const base_url = SERVICE_URL.BASE_URL + "/upgrade";

export const multiUploadDpiUpgradeFiles = async (
  files: File[],
  onProgress: React.Dispatch<React.SetStateAction<number[]>>,
  onSpeedUpdate: React.Dispatch<React.SetStateAction<string[]>>,
  signal: AbortSignal
) => {
  let url = base_url + "/upload?type=DPI";

  // Initialize progress and speed arrays
  const initialProgress = [0]; // Single progress for all files
  const initialSpeeds = ["0.00 Mbps"]; // Single speed for all files
  onProgress(initialProgress);
  onSpeedUpdate(initialSpeeds);

  // Create a single FormData object for all files
  const formData = new FormData();
  files.forEach((file) => {
    const ext = file.name.split(".")[1]

    if (ext === "so") {
      formData.append("binarySo", file);
    } else if (ext === "a") {
      formData.append("binaryA", file);
    } else if (ext === "json") {
      formData.append("configJson", file);
    } else {
      console.warn("Unknown file type:", file.name);
    }
  });

  const method = HttpMethod.POST;
  const headers = new AxiosHeaders();
  headers.set("Content-Type", "multipart/form-data");

  let lastTime = Date.now();
  let lastLoaded = 0;

  // Make a single API call for all files
  return makeApiCall(url, method, formData, headers, "json", {
    onUploadProgress: (progressEvent) => {
      // Use optional chaining and nullish coalescing to handle undefined total
      const total =
        progressEvent.total ?? files.reduce((sum, file) => sum + file.size, 0);

      // Update progress for all files
      onProgress(() => {
        const progress = Math.round((progressEvent.loaded * 100) / total);
        return [progress];
      });

      // Calculate speed
      const currentTime = Date.now();
      const elapsedTime = (currentTime - lastTime) / 1000; // Convert to seconds
      const uploadedSinceLast = progressEvent.loaded - lastLoaded; // Bytes uploaded

      if (elapsedTime > 0) {
        const speedInMbps = (uploadedSinceLast * 8) / (elapsedTime * 1_000_000); // Convert to Mbps

        onSpeedUpdate(() => {
          return [`${speedInMbps.toFixed(2)} Mbps`];
        });
      }

      lastTime = currentTime;
      lastLoaded = progressEvent.loaded;
    },
    signal,
  });
};

export const getVersionData = (
  initialOffset: number,
  chunkSize: number
): Promise<getApiType> => {
  const url = `${base_url}?type=DPI&initialOffset=${initialOffset}&chunkSize=${chunkSize}`;
  const method = HttpMethod.GET;
  return makeApiCall(url, method);
};

export const activateUpgrade = (): Promise<{ message: string }> => {
  const url = `${base_url}/update?type=DPI`;
  const method = HttpMethod.PATCH;
  return makeApiCall(url, method);
};

export const deleteUpgrade = (): Promise<{ message: string }> => {
  const url = `${base_url}/update?type=DPI`;
  const method = HttpMethod.DELETE;
  return makeApiCall(url, method);
};
