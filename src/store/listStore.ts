import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { UserProfileSummary } from "../types";
import { useUIStore } from "./uiStore";

// ─── Store Interface ─────────────────────────────────────────────
interface ListState {
  // State
  lists: Record<string, UserProfileSummary[]>;
  selectedList: string;

  // Actions
  setSelectedList: (listName: string) => void;
  createList: (listName: string) => boolean;
  deleteList: (listName: string) => void;
  addToList: (profile: UserProfileSummary) => void;
  removeFromList: (userId: string) => void;
  clearList: (listName?: string) => void;
  getTotalCount: () => number;
}

// Helper to fire toasts from the UI store
const toast = (message: string, type: "success" | "error" | "info" = "success") => {
  useUIStore.getState().addToast(message, type);
};

// ─── Store Implementation ────────────────────────────────────────
export const useListStore = create<ListState>()(
  persist(
    (set, get) => ({
      lists: {
        "My List": [],
      },
      selectedList: "My List",

      setSelectedList: (listName) => {
        set({ selectedList: listName });
      },

      createList: (listName) => {
        const trimmed = listName.trim();
        if (!trimmed) {
          toast("List name cannot be empty", "error");
          return false;
        }
        const currentLists = get().lists;
        if (currentLists[trimmed]) {
          toast(`List "${trimmed}" already exists`, "info");
          return false;
        }
        set((state) => ({
          lists: { ...state.lists, [trimmed]: [] },
          selectedList: trimmed,
        }));
        toast(`Created list "${trimmed}"`, "success");
        return true;
      },

      deleteList: (listName) => {
        if (listName === "My List") {
          toast("Cannot delete the default list", "error");
          return;
        }
        const currentLists = { ...get().lists };
        delete currentLists[listName];

        set((state) => ({
          lists: currentLists,
          selectedList: state.selectedList === listName ? "My List" : state.selectedList,
        }));
        toast(`Deleted list "${listName}"`, "success");
      },

      addToList: (profile) => {
        const activeList = get().selectedList;
        const currentListItems = get().lists[activeList] || [];

        // Duplicate prevention
        const exists = currentListItems.some((item) => item.user_id === profile.user_id);
        if (exists) {
          toast(`@${profile.username} is already in ${activeList}!`, "error");
          return;
        }

        set((state) => ({
          lists: {
            ...state.lists,
            [activeList]: [...currentListItems, profile],
          },
        }));
        toast(`Added @${profile.username} to ${activeList}`, "success");
      },

      removeFromList: (userId) => {
        const activeList = get().selectedList;
        const currentListItems = get().lists[activeList] || [];
        const profile = currentListItems.find((item) => item.user_id === userId);

        if (!profile) return;

        set((state) => ({
          lists: {
            ...state.lists,
            [activeList]: currentListItems.filter((item) => item.user_id !== userId),
          },
        }));
        toast(`Removed @${profile.username} from ${activeList}`, "success");
      },

      clearList: (listName) => {
        const target = listName ?? get().selectedList;
        set((state) => ({
          lists: {
            ...state.lists,
            [target]: [],
          },
        }));
        toast(`Cleared "${target}"`, "success");
      },

      getTotalCount: () => {
        const lists = get().lists;
        return Object.values(lists).reduce((sum, items) => sum + items.length, 0);
      },
    }),
    {
      name: "influencer-lists",
      version: 1,
      partialize: (state) => ({
        lists: state.lists,
        selectedList: state.selectedList,
      }),
      migrate: (persisted: unknown, version: number) => {
        // Handle future schema migrations
        if (version === 0 || !persisted) {
          return {
            lists: { "My List": [] },
            selectedList: "My List",
          };
        }

        // Validate persisted state shape
        const state = persisted as Record<string, unknown>;
        const lists = state.lists as Record<string, unknown[]> | undefined;
        const selectedList = state.selectedList as string | undefined;

        // If lists is not a valid object, reset
        if (!lists || typeof lists !== "object" || Array.isArray(lists)) {
          return {
            lists: { "My List": [] },
            selectedList: "My List",
          };
        }

        // Filter out any invalid entries in each list
        const cleanedLists: Record<string, UserProfileSummary[]> = {};
        for (const [key, items] of Object.entries(lists)) {
            cleanedLists[key] = items.filter(
              (item: unknown): item is UserProfileSummary =>
                !!item &&
                typeof item === "object" &&
                "user_id" in item &&
                typeof (item as Record<string, unknown>).user_id === "string" &&
                "username" in item &&
                typeof (item as Record<string, unknown>).username === "string"
            );
        }

        // Ensure at least the default list exists
        if (!cleanedLists["My List"]) {
          cleanedLists["My List"] = [];
        }

        // Ensure selectedList points to a valid list
        const validSelected =
          selectedList && cleanedLists[selectedList]
            ? selectedList
            : "My List";

        return {
          lists: cleanedLists,
          selectedList: validSelected,
        };
      },
    }
  )
);

