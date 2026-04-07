import { create } from "zustand";

export interface SimItem {
  skuId: string;
  name: string;
  imageUrl: string | null;
  costUsd: number;
  quantity: number;
}

interface SimulatorState {
  editingDraftId: string | null;
  name: string;
  items: SimItem[];
  salePrice: number;
  platformFeeRate: number;
  setName: (name: string) => void;
  add: (item: Omit<SimItem, "quantity"> & { quantity?: number }) => void;
  remove: (skuId: string) => void;
  setQuantity: (skuId: string, quantity: number) => void;
  setSalePrice: (price: number) => void;
  setPlatformFeeRate: (rate: number) => void;
  loadDraft: (args: { id: string; name: string; salePrice: number; items: SimItem[] }) => void;
  reset: () => void;
}

const empty = {
  editingDraftId: null as string | null,
  name: "",
  items: [] as SimItem[],
  salePrice: 0,
  platformFeeRate: 0,
};

export const useSimulatorStore = create<SimulatorState>((set) => ({
  ...empty,
  setName: (name) => set({ name }),
  add: (item) =>
    set((s) => {
      const existing = s.items.find((i) => i.skuId === item.skuId);
      if (existing) {
        return {
          items: s.items.map((i) =>
            i.skuId === item.skuId ? { ...i, quantity: i.quantity + (item.quantity ?? 1) } : i,
          ),
        };
      }
      return { items: [...s.items, { ...item, quantity: item.quantity ?? 1 }] };
    }),
  remove: (skuId) => set((s) => ({ items: s.items.filter((i) => i.skuId !== skuId) })),
  setQuantity: (skuId, quantity) =>
    set((s) => ({
      items: s.items.map((i) => (i.skuId === skuId ? { ...i, quantity } : i)),
    })),
  setSalePrice: (price) => set({ salePrice: price }),
  setPlatformFeeRate: (rate) => set({ platformFeeRate: rate }),
  loadDraft: ({ id, name, salePrice, items }) =>
    set({ editingDraftId: id, name, salePrice, items, platformFeeRate: 0 }),
  reset: () => set(empty),
}));
