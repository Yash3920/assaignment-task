import { create } from "zustand";
import type { Platform, UserProfileSummary } from "../types";
import { extractProfiles, filterProfiles } from "../utils/dataHelpers";

// ─── Store Interface ─────────────────────────────────────────────
interface SearchState {
  // State
  query: string;
  platform: Platform;
  isLoading: boolean;

  // Derived data (computed eagerly on state change for memoization)
  allProfiles: UserProfileSummary[];
  filteredProfiles: UserProfileSummary[];

  // Actions
  setQuery: (query: string) => void;
  setPlatform: (platform: Platform) => void;
  setLoading: (loading: boolean) => void;
  resetSearch: () => void;
}

// ─── Helpers ─────────────────────────────────────────────────────
function computeProfiles(platform: Platform, query: string) {
  const allProfiles = extractProfiles(platform);
  const filteredProfiles = filterProfiles(allProfiles, query);
  return { allProfiles, filteredProfiles };
}

// ─── Store Implementation ────────────────────────────────────────
export const useSearchStore = create<SearchState>()((set) => {
  // Compute initial profiles
  const initial = computeProfiles("instagram", "");

  return {
    // State
    query: "",
    platform: "instagram",
    isLoading: false,

    // Derived data
    allProfiles: initial.allProfiles,
    filteredProfiles: initial.filteredProfiles,

    // Actions
    setQuery: (query) => {
      set((state) => {
        const { allProfiles, filteredProfiles } = computeProfiles(state.platform, query);
        return { query, allProfiles, filteredProfiles };
      });
    },

    setPlatform: (platform) => {
      set({ isLoading: true });
      setTimeout(() => {
        const { allProfiles, filteredProfiles } = computeProfiles(platform, "");
        set({ platform, query: "", allProfiles, filteredProfiles, isLoading: false });
      }, 400);
    },

    setLoading: (isLoading) => {
      set({ isLoading });
    },

    resetSearch: () => {
      set(() => {
        const { allProfiles, filteredProfiles } = computeProfiles("instagram", "");
        return {
          query: "",
          platform: "instagram",
          isLoading: false,
          allProfiles,
          filteredProfiles,
        };
      });
    },
  };
});
