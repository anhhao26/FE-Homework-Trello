import React, { useMemo, useReducer } from "react";
import { WorkspaceContext, WorkspaceDispatchContext } from "../shared/context";
import type { SortOption, ViewMode } from "@/features/workspace/shared/types";
import type { Board } from "@/shared/lib/types";
import { useBoardStore } from "@/shared/stores/useBoardStore";
import { useParams } from "react-router";

type State = {
  searchQuery: string;
  sortBy: SortOption;
  viewMode: ViewMode;
  boards: Board[];
};

type Action = { type: string; payload?: any };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "SET_SEARCH_QUERY":
      return { ...state, searchQuery: action.payload };
    case "SET_SORT_BY":
      return { ...state, sortBy: action.payload };
    case "SET_VIEW_MODE":
      return { ...state, viewMode: action.payload };
    case "SET_BOARDS":
      return { ...state, boards: action.payload };
    default:
      return state;
  }
}

export function WorkspaceContextProvider({ children }: { children: React.ReactNode }) {
  console.log("%cWorkspaceContextProvider rendered", "color: green");

  const { workspaceId } = useParams<{ workspaceId: string }>();
  const { boards } = useBoardStore();

  const [state, dispatch] = useReducer(reducer, {
    searchQuery: "",
    sortBy: "recent" as SortOption,
    viewMode: "grid" as ViewMode,
    boards: [],
  });

  const workspaceBoards = useMemo(
    () => boards.filter((board) => board.workspaceId === workspaceId),
    [boards, workspaceId]
  );

  const filteredAndSortedBoards = useMemo(() => {
    const q = state.searchQuery.trim().toLowerCase();
    const filtered = workspaceBoards.filter(
      (b) =>
        b.title.toLowerCase().includes(q) ||
        b.description?.toLowerCase().includes(q)
    );

    const copy = [...filtered];
    switch (state.sortBy) {
      case "az":
        copy.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case "za":
        copy.sort((a, b) => b.title.localeCompare(a.title));
        break;
      case "recent":
        copy.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        break;
      case "oldest":
        copy.sort(
          (a, b) =>
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        );
        break;
    }
    return copy;
  }, [workspaceBoards, state.searchQuery, state.sortBy]);

  const contextValue = useMemo(
    () => ({
      searchQuery: state.searchQuery,
      sortBy: state.sortBy,
      viewMode: state.viewMode,
      boards: filteredAndSortedBoards,
    }),
    [state.searchQuery, state.sortBy, state.viewMode, filteredAndSortedBoards]
  );

  return (
    <WorkspaceContext.Provider value={contextValue}>
      <WorkspaceDispatchContext.Provider value={dispatch}>
        {children}
      </WorkspaceDispatchContext.Provider>
    </WorkspaceContext.Provider>
  );
}