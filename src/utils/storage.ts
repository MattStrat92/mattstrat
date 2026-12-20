import { get, set, del } from 'idb-keyval';
import type { StateStorage } from 'zustand/middleware';

/**
 * IndexedDB storage adapter for Zustand persist middleware.
 * Falls back gracefully to localStorage if IndexedDB is unavailable.
 */
export const idbStorage: StateStorage = {
  getItem: async (name: string): Promise<string | null> => {
    try {
      const value = await get<string>(name);
      return value ?? null;
    } catch {
      try {
        return window.localStorage.getItem(name);
      } catch {
        return null;
      }
    }
  },
  setItem: async (name: string, value: string): Promise<void> => {
    try {
      await set(name, value);
    } catch {
      try {
        window.localStorage.setItem(name, value);
      } catch {
        // Ignore quota or privacy mode errors silently
      }
    }
  },
  removeItem: async (name: string): Promise<void> => {
    try {
      await del(name);
    } catch {
      try {
        window.localStorage.removeItem(name);
      } catch {
        // Ignore errors
      }
    }
  },
};
