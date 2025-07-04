import { SERVICE_URL } from "../../environment/api.enum";
import { makeApiCall } from "../../services/backendCommunicationService";
import { HttpMethod } from "../../utils/constants";
import type { StaticRouteReq, StaticRouteRes } from "./staticRoutesInterface";

// Path for static routes.
const staticRoutesPath = SERVICE_URL.BASE_URL + "/static-route";

// Create static routes.
export const createStaticRoutes = async (payload: StaticRouteReq) => {
  const url = staticRoutesPath;
  const method = HttpMethod.POST;
  return makeApiCall(url, method, payload);
};

// Get static routes.
export const getStaticRoutes = async (): Promise<StaticRouteRes> => {
  const url = staticRoutesPath;
  const method = HttpMethod.GET;
  return await makeApiCall(url, method);
};

// Delete static routes.
export const deleteStaticRoutes = async (payload: StaticRouteReq) => {
  const url = `${staticRoutesPath}/delete`;
  const method = HttpMethod.POST;
  return makeApiCall(url, method, payload);
};

// Exists static routes.
export const isStaticRouteExists = async (payload: {
  destination: string;
  metric: number;
}): Promise<{ existsStatus: boolean }> => {
  const url = `${staticRoutesPath}/exists`;
  const method = HttpMethod.POST;
  return makeApiCall(url, method, payload);
};
