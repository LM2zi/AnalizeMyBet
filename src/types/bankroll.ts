export interface Bankroll {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  initial_capital: number;
  current_balance: number;
  currency: string;
  is_public: boolean;
  share_token: string | null;
  created_at: string;
  updated_at: string;
}
