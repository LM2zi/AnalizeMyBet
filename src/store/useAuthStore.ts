import { create } from "zustand";
import { persist } from "zustand/middleware";
import { invoke } from "@tauri-apps/api/core";
import type { User } from "@/types/auth";

interface AuthState {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      loading: false,
      login: async (email, password) => {
        set({ loading: true });
        try {
          const user = await invoke<User>("login", { email, password });
          set({ user, loading: false });
        } catch (error) {
          set({ loading: false });
          throw error;
        }
      },
      register: async (username, email, password) => {
        set({ loading: true });
        try {
          const user = await invoke<User>("register", { username, email, password });
          set({ user, loading: false });
        } catch (error) {
          set({ loading: false });
          throw error;
        }
      },
      logout: () => set({ user: null }),
    }),
    {
      name: "auth-storage",
      partialize: (state) => ({ user: state.user }),
    }
  )
);
