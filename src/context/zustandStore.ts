import { create } from "zustand";

interface ZustandStore {
    isCCsConnected: boolean;
    setIsCCsConnected: (value: boolean) => void;
}

export const useZustandStore = create<ZustandStore>((set) => ({
  isCCsConnected: false,
  setIsCCsConnected: (value: boolean) =>
    set({ isCCsConnected: value }),
}));
