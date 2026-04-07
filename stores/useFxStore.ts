import { create } from "zustand";
import { persist } from "zustand/middleware";

interface FxState {
  usdKrw: number;
  setRate: (n: number) => void;
}

export const useFxStore = create<FxState>()(
  persist(
    (set) => ({
      usdKrw: 1400,
      setRate: (n) => set({ usdKrw: n > 0 ? n : 1 }),
    }),
    { name: "profitlab-fx" },
  ),
);
