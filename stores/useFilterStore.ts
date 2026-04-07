import { create } from "zustand";

export type SortKey = "profit" | "margin" | "name" | "created" | "cost" | "sale";

interface FilterState {
  search: string;
  sortKey: SortKey;
  sortDesc: boolean;
  platformId: string | null;
  setSearch: (q: string) => void;
  setSort: (key: SortKey) => void;
  setPlatform: (id: string | null) => void;
}

export const useFilterStore = create<FilterState>((set, get) => ({
  search: "",
  sortKey: "profit",
  sortDesc: true,
  platformId: null,
  setSearch: (q) => set({ search: q }),
  setSort: (key) => {
    if (get().sortKey === key) set({ sortDesc: !get().sortDesc });
    else set({ sortKey: key, sortDesc: true });
  },
  setPlatform: (id) => set({ platformId: id }),
}));
