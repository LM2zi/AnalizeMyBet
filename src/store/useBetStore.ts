import { create } from "zustand";
import { invoke } from "@tauri-apps/api/core";
import type { Bet } from "@/types/bet";

interface BetState {
  bets: Bet[];
  loading: boolean;
  selectedBankrollId: string | null;
  setSelectedBankrollId: (id: string | null) => void;
  fetchBets: (bankrollId: string) => Promise<void>;
  createBet: (params: {
    bankrollId: string;
    userId: string;
    betType: string;
    betDirection: string;
    stake: number;
    odds: number;
    description?: string;
  }) => Promise<Bet>;
}

export const useBetStore = create<BetState>((set) => ({
  bets: [],
  loading: false,
  selectedBankrollId: null,
  setSelectedBankrollId: (id) => set({ selectedBankrollId: id }),
  fetchBets: async (bankrollId) => {
    set({ loading: true });
    const bets = await invoke<Bet[]>("list_bets", { bankrollId });
    set({ bets, loading: false });
  },
  createBet: async (params) => {
    const bet = await invoke<Bet>("create_bet", params);
    set((state) => ({ bets: [bet, ...state.bets] }));
    return bet;
  },
}));
