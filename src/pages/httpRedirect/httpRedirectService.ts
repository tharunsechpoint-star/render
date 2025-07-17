import { AxiosHeaders } from "axios";
import { SERVICE_URL } from "../../environment/api.enum";
import { HttpMethod } from "../../utils/constants";
import { makeApiCall } from "../../services/backendCommunicationService";


const httpRedirect_url = SERVICE_URL.BASE_URL + "/http-redirect";
export const multiUploadNonClassifiedFiles = async (
  files: File[],
  onProgress: React.Dispatch<React.SetStateAction<number[]>>,
  onSpeedUpdate: React.Dispatch<React.SetStateAction<string[]>>,
  signal: AbortSignal,
  fileName?: string | undefined
) => {
  let url = httpRedirect_url;
  const isOverwrite = !!fileName;
console.log()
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