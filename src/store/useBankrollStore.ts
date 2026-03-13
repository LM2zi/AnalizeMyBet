import { create } from "zustand";
import { invoke } from "@tauri-apps/api/core";
import type { Bankroll } from "@/types/bankroll";

interface BankrollState {
  bankrolls: Bankroll[];
  loading: boolean;
  fetchBankrolls: (userId: string) => Promise<void>;
  createBankroll: (
    userId: string,
    name: string,
    initialCapital: number,
    currency: string,
    description?: string
  ) => Promise<Bankroll>;
}

export const useBankrollStore = create<BankrollState>((set) => ({
  bankrolls: [],
  loading: false,
  fetchBankrolls: async (userId) => {
    set({ loading: true });
    const bankrolls = await invoke<Bankroll[]>("list_bankrolls", { userId });
    set({ bankrolls, loading: false });
  },
  createBankroll: async (userId, name, initialCapital, currency, description) => {
    const bankroll = await invoke<Bankroll>("create_bankroll", {
      userId,
      name,
      initialCapital,
      currency,
      description,
    });
    set((state) => ({ bankrolls: [bankroll, ...state.bankrolls] }));
    return bankroll;
  },
}));
