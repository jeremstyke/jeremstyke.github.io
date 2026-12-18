// État partagé : département choisi, zone et dates (embarquées puis mises à jour en ligne).
import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { load, save, S } from "./store";
import { DEPTS, Dep } from "./vacdata";
import { setLive, telecharger } from "./dates";
import { plan } from "./notif";
type Ctx = { s: S | null; dep: Dep | null; v: number; choisir: (c: string) => Promise<void>; maj: (p: Partial<S>) => Promise<void> };
const C = createContext<Ctx>({ s: null, dep: null, v: 0, choisir: async () => { }, maj: async () => { } });
export function Prov({ children }: { children: React.ReactNode }) {
  const [s, setS] = useState<S | null>(null); const [v, setV] = useState(0);
  const dep = s?.dep ? DEPTS.find(x => x.c === s.dep) || null : null;
  const rafraichir = useCallback(async (st: S) => {
    const d = st.dep ? DEPTS.find(x => x.c === st.dep) : null; if (!d) return;
    const c = st.live[d.z]; if (c) { setLive(d.z, c.l); setV(x => x + 1); }
    if (!c || Date.now() - c.at > 24 * 3600000) {
      const l = await telecharger(d.z);
      if (l) { setLive(d.z, l); const n = await save({ live: { ...st.live, [d.z]: { at: Date.now(), l } } }); setS(n); setV(x => x + 1); plan(); }
    }
  }, []);
  useEffect(() => { (async () => { const st = await save({ opens: (await load()).opens + 1 }); setS(st); rafraichir(st); plan(); })(); }, []);
  const choisir = async (c: string) => { const n = await save({ dep: c }); setS(n); await rafraichir(n); plan(); };
  const maj = async (p: Partial<S>) => { const n = await save(p); setS(n); };
  return <C.Provider value={{ s, dep, v, choisir, maj }}>{children}</C.Provider>;
}
export const useApp = () => useContext(C);
