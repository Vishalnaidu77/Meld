import { createContext, useContext, useMemo, useReducer } from "react";

function reducer(state, action) {
  switch (action.type) {
    case "set":
      return { ...state, [action.key]: action.value };
    case "merge":
      return { ...state, ...action.value };
    case "update":
      return { ...state, [action.key]: action.update(state[action.key]) };
    case "append": {
      const current = state[action.key];
      if (typeof current === "string") {
        return { ...state, [action.key]: `${current}${action.value}`.slice(action.limit ? -action.limit : undefined) };
      }
      return { ...state, [action.key]: [...current, action.value].slice(action.limit ? -action.limit : undefined) };
    }
    default:
      return state;
  }
}

export function createFeatureState(initialState, featureName) {
  const Context = createContext(null);

  function Provider({ children }) {
    const [state, dispatch] = useReducer(reducer, initialState);
    const value = useMemo(() => ({ state, dispatch }), [state]);
    return <Context.Provider value={value}>{children}</Context.Provider>;
  }

  Provider.displayName = `${featureName}Provider`;

  function useFeatureState() {
    const value = useContext(Context);
    if (!value) throw new Error(`use${featureName}State must be used within ${featureName}Provider.`);
    return value;
  }

  return { Provider, useFeatureState };
}
