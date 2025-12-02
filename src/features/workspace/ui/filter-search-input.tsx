import { memo, useCallback, useContext } from "react";
import { Search } from "lucide-react";
import { Input } from "@/shared/ui/input";
import { WorkspaceDispatchContext } from "../shared/context";

function FilterSearchInputInner() {
  const dispatch = useContext(WorkspaceDispatchContext);

  console.log("%cFilterSearchInput rendered", "color: blue");

  const onChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) =>
      dispatch({ type: "SET_SEARCH_QUERY", payload: e.target.value }),
    [dispatch]
  );

  return (
    <div className="relative flex-1 max-w-sm">
      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
      <Input placeholder="Search boards..." onChange={onChange} className="pl-10" />
    </div>
  );
}

export const FilterSearchInput = memo(FilterSearchInputInner);
