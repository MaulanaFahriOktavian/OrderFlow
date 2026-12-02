import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, Workspace } from '../api/authTypes';

interface AuthState {
  token: string | null;
  user: User | null;
  currentWorkspaceId: string | null;

  setAuth: (token: string, user: User) => void;
  setUser: (user: User) => void;
  setCurrentWorkspace: (workspaceId: string) => void;
  logout: () => void;

  isAuthenticated: () => boolean;
  getCurrentWorkspace: () => Workspace | null;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      currentWorkspaceId: null,

      setAuth: (token, user) => {
        const firstWorkspace = user.workspaces[0];
        set({
          token,
          user,
          currentWorkspaceId: firstWorkspace?.id ?? null,
        });
      },

      setUser: (user) => set({ user }),

      setCurrentWorkspace: (workspaceId) =>
        set({ currentWorkspaceId: workspaceId }),

      logout: () =>
        set({
          token: null,
          user: null,
          currentWorkspaceId: null,
        }),

      isAuthenticated: () => !!get().token,

      getCurrentWorkspace: () => {
        const { user, currentWorkspaceId } = get();
        if (!user || !currentWorkspaceId) return null;
        return user.workspaces.find((w) => w.id === currentWorkspaceId) ?? null;
      },
    }),
    {
      name: 'orderflow-auth',
    }
  )
);
