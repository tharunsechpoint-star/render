const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
console.log(import.meta.env)
const getUrl = (url?: string): string => {
  // if (!url) return API_BASE_URL; // Handle undefined values safely

  const HOST = window.location.hostname;

  let fullUrl = API_BASE_URL; // Prepend API base URL
  const mode = import.meta.env.MODE;
  return mode === "production" || mode === "development"
    ? fullUrl.replace("DEPLOY_SYSTEM_HOST_IP", HOST)
    : fullUrl;
};

// Destructure all environment variables at the top
const {

} = import.meta.env;
// Then use the destructured variables
export const SERVICE_URL = {
  BASE_URL: getUrl(),
};
