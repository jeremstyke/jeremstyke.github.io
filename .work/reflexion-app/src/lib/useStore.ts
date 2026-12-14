import { useEffect, useState } from "react";
import { load, State, subscribe } from "./store";
export function useStore() {
  const [s, set] = useState<State | null>(null);
  useEffect(() => { const f = () => load().then((x) => set({ ...x })); f(); return subscribe(f); }, []);
  return s;
}
