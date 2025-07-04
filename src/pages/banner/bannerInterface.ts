export interface bannerListType {
  id: number;
  name: string;
  customText: string;
  uriGroups: string[];
  fileCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface BannerInputType {
  name: string;
  blockMessage: string;
}