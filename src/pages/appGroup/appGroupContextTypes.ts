import type { ICategory } from "./appGroupInterface";

export type AppGroupContextType = {
  appActiveType: "Category" | "Application" | "Protocol";
  setAppActiveType: React.Dispatch<
    React.SetStateAction<"Category" | "Application" | "Protocol">
  >;

  appSearchCategory: string;
  setAppSearchCategory: React.Dispatch<React.SetStateAction<string>>;

  appSearchText: string;
  setAppSearchText: React.Dispatch<React.SetStateAction<string>>;

  protoActiveType: "Category" | "Application" | "Protocol";
  setProtoActiveType: React.Dispatch<
    React.SetStateAction<"Category" | "Application" | "Protocol">
  >;

  protoSearchCategory: string;
  setProtoSearchCategory: React.Dispatch<React.SetStateAction<string>>;

  protoSearchText: string;
  setProtoSearchText: React.Dispatch<React.SetStateAction<string>>;

  selectedAppCategories: ICategory[];
  setSelectedAppCategories: React.Dispatch<React.SetStateAction<ICategory[]>>;

  oldSelectedAppCategories: ICategory[];
  setOldSelectedAppCategories: React.Dispatch<
    React.SetStateAction<ICategory[]>
  >;

  oldRemovedAppCategories: ICategory[];
  setOldRemovedAppCategories: React.Dispatch<React.SetStateAction<ICategory[]>>;

  selectedProtoCategories: ICategory[];
  setSelectedProtoCategories: React.Dispatch<React.SetStateAction<ICategory[]>>;

  oldSelectedProtoCategories: ICategory[];
  setOldSelectedProtoCategories: React.Dispatch<
    React.SetStateAction<ICategory[]>
  >;

  oldRemovedProtoCategories: ICategory[];
  setOldRemovedProtoCategories: React.Dispatch<
    React.SetStateAction<ICategory[]>
  >;

  catAppSearch: string;
  setCatAppSearch: React.Dispatch<React.SetStateAction<string>>;

  catProtoSearch: string;
  setCatProtoSearch: React.Dispatch<React.SetStateAction<string>>;

  selectedAppCategory: number | undefined;
  setSelectedAppCategory: React.Dispatch<
    React.SetStateAction<number | undefined>
  >;

  selectedProtoCategory: number | undefined;
  setSelectedProtoCategory: React.Dispatch<
    React.SetStateAction<number | undefined>
  >;

  selectedAppNameList: ICategory[];
  setSelectedAppNameList: React.Dispatch<React.SetStateAction<ICategory[]>>;

  oldSelectedAppNameList: ICategory[];
  setOldSelectedAppNameList: React.Dispatch<React.SetStateAction<ICategory[]>>;

  selectedProtoNameList: ICategory[];
  setSelectedProtoNameList: React.Dispatch<React.SetStateAction<ICategory[]>>;

  oldSelectedProtoNameList: ICategory[];
  setOldSelectedProtoNameList: React.Dispatch<
    React.SetStateAction<ICategory[]>
  >;

  apiFailed: boolean;
  setApiFailed: React.Dispatch<React.SetStateAction<boolean>>;

  totalAppCount: number;
  setTotalAppCount: React.Dispatch<React.SetStateAction<number>>;

  totalProtoCount: number;
  setTotalProtoCount: React.Dispatch<React.SetStateAction<number>>;
};
