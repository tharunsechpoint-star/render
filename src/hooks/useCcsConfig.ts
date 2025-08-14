import { useQuery } from "@tanstack/react-query";
import { getCcsConfig } from "../pages/settings/settingsService";
import { getLocalServerFiles } from "../pages/webFiltering/urlService";

export const useCcsConfig = () => {
  return useQuery({
    queryKey: ["getCcsConfig"],
    queryFn: getCcsConfig,
    retry: false,
  });
};

export const useLocalServerFile = () => {
  return useQuery({
    queryKey: ["getLocalServerFiles"],
    queryFn: getLocalServerFiles,
    select: (response) => {
      return response.data;
    },
    enabled: false,
  });
};
