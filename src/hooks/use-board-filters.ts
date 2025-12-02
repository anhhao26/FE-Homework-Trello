import { useMemo, useReducer } from "react";
import type { Board } from "@/shared/lib/types";

export type FilterState = {
    keyword: string;
    order: 'name-asc' | 'name-desc' | 'date-new' | 'date-old';
    layout: 'grid' | 'list';
};

type Action = 
    | { type: 'SET_KEYWORD'; payload: string }
    | { type: 'SET_ORDER'; payload: FilterState['order'] }
    | { type: 'SET_LAYOUT'; payload: FilterState['layout'] };

const initialState: FilterState = {
    keyword: '',
    order: 'date-new',
    layout: 'grid',
};

function filterReducer(state: FilterState, action: Action): FilterState {
    switch (action.type) {
        case 'SET_KEYWORD': return { ...state, keyword: action.payload };
        case 'SET_ORDER': return { ...state, order: action.payload };
        case 'SET_LAYOUT': return { ...state, layout: action.payload };
        default: return state;
    }
}

export function useBoardFilters(boards: Board[]) {
    const [state, dispatch] = useReducer(filterReducer, initialState);

    const processedBoards = useMemo(() => {
        let result = [...boards];

        if (state.keyword.trim()) {
            const lowerTerm = state.keyword.toLowerCase();
            result = result.filter(b => 
                b.title.toLowerCase().includes(lowerTerm) || 
                b.description?.toLowerCase().includes(lowerTerm)
            );
        }

        result.sort((a, b) => {
            switch (state.order) {
                case 'name-asc': return a.title.localeCompare(b.title);
                case 'name-desc': return b.title.localeCompare(a.title);
                case 'date-new': return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
                case 'date-old': return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
                default: return 0;
            }
        });

        return result;
    }, [boards, state.keyword, state.order]);

    const actions = {
        search: (term: string) => dispatch({ type: 'SET_KEYWORD', payload: term }),
        sort: (order: FilterState['order']) => dispatch({ type: 'SET_ORDER', payload: order }),
        toggleLayout: (mode: FilterState['layout']) => dispatch({ type: 'SET_LAYOUT', payload: mode }),
    };

    return { ...state, processedBoards, actions };
}