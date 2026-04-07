import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type ProductSortKey = "name" | "cost" | "sale" | "margin" | "profit" | "kind";

interface State {
  search: string;
  showSku: boolean;
  showSet: boolean;
  sortKey: ProductSortKey;
  desc: boolean;
  setSearch: (s: string) => void;
  setShowSku: (b: boolean) => void;
  setShowSet: (b: boolean) => void;
  toggleSort: (k: ProductSortKey) => void;
}

export const useProductFilterStore = create<State>()(
  persist(
    (set, get) => ({
      search: "",
      showSku: true,
      showSet: true,
      sortKey: "profit",
      desc: true,
      setSearch: (s) => set({ search: s }),
      setShowSku: (b) => set({ showSku: b }),
      setShowSet: (b) => set({ showSet: b }),
      toggleSort: (k) => {
        if (get().sortKey === k) set({ desc: !get().desc });
        else set({ sortKey: k, desc: true });
      },
    }),
    {
      name: "profitlab-product-filter",
      storage: createJSONStorage(() => sessionStorage),
    },
  ),
);
