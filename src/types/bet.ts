export type BetType = "simple" | "combined" | "system";
export type BetDirection = "back" | "lay";
export type BetResult = "pending" | "won" | "lost" | "void" | "cashout";

export interface Bet {
  id: string;
  bankroll_id: string;
  user_id: string;
  bet_type: BetType;
  bet_direction: BetDirection;
  stake: number;
  odds: number;
  closing_odds: number | null;
  potential_gain: number | null;
  result: BetResult | null;
  profit_loss: number | null;
  bookmaker_id: string | null;
  category_id: string | null;
  competition_id: string | null;
  bet_subtype: string | null;
  tipster_id: string | null;
  is_live: boolean;
  is_freebet: boolean;
  is_cashout: boolean;
  win_bonus: number | null;
  commission: number | null;
  is_each_way: boolean;
  system_type: string | null;
  description: string | null;
  event_date: string | null;
  settled_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface BetSelection {
  id: string;
  bet_id: string;
  description: string;
  odds: number;
  result: BetResult | null;
  category_id: string | null;
  competition_id: string | null;
  event_date: string | null;
  sort_order: number;
}
