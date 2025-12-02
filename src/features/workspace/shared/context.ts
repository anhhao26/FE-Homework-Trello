import { createContext, type Dispatch } from "react";
import type { SortOption, ViewMode } from "./types";
import type { Board } from "@/shared/lib/types";

export type WorkspaceContextType = {
  searchQuery: string;
  sortBy: SortOption;
  viewMode: ViewMode;
  boards: Board[];
};

export type WorkspaceDispatchContextType = Dispatch<
  | { type: "SET_SEARCH_QUERY"; payload: string }
  | { type: "SET_SORT_BY"; payload: SortOption }
  | { type: "SET_VIEW_MODE"; payload: ViewMode }
  | { type: "SET_BOARDS"; payload: Board[] }
>;

export const WorkspaceContext = createContext<WorkspaceContextType>({
  searchQuery: "",
  sortBy: "az",
  viewMode: "grid",
  boards: [],
});

export const WorkspaceDispatchContext =
  createContext<WorkspaceDispatchContextType>(() => {});
  

let searchQuery = "";
let subscribers: Array<() => void> = [];

export const searchStore = {
  getSnapshot() {
    return searchQuery;
  },
  changeSnapshot(newSearchQuery: string) {
    searchQuery = newSearchQuery;
    subscribers.forEach((fn) => fn());
  },
  subscribe(listener: () => void) {
    subscribers.push(listener);
    return () => {
      subscribers = subscribers.filter((l) => l !== listener);
    };
  },
};
