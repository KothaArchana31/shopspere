import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Shared auth session, persisted so a page refresh keeps the user logged in.
export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      token: null,
      setSession: ({ user, token }) => set({ user, token }),
      logout: () => set({ user: null, token: null }),
    }),
    { name: 'shopsphere-auth' },
  ),
);

export const selectIsAdmin = (state) => state.user?.role === 'admin';
