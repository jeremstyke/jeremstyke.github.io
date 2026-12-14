// État du jeu partagé par tous les écrans : rafraîchi toutes les 4 s, taps envoyés par paquets toutes les 1,2 s.
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { AppState } from "react-native";
import * as api from "./api";

type Ctx = { s: api.State | null; pending: number; tapOnce: () => void; refresh: () => Promise<void>; error: boolean };
const G = createContext<Ctx>({ s: null, pending: 0, tapOnce: () => {}, refresh: async () => {}, error: false });
export const useGame = () => useContext(G);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [s, setS] = useState<api.State | null>(null);
  const [pending, setPending] = useState(0);
  const [error, setError] = useState(false);
  const queue = useRef(0), sending = useRef(false);

  const refresh = useCallback(async () => {
    try { const x = await api.state(); setS(x); setError(false); } catch { setError(true); }
  }, []);

  const flush = useCallback(async () => {
    if (sending.current || queue.current <= 0) return;
    sending.current = true;
    const n = Math.min(queue.current, 200);
    try {
      const r = await api.tap(n);
      queue.current -= n; setPending(queue.current);
      // Les points acceptés sont ajoutés tout de suite à l'affichage, sans attendre le prochain rafraîchissement
      if (r.ok > 0) setS((p) => p && {
        ...p, season: { ...p.season, total: p.season.total + r.ok },
        me: { ...p.me, taps: p.me.taps + r.ok, season_taps: p.me.season_taps + r.ok },
        country: { ...p.country, pts: p.country.pts + r.ok, today: p.country.today + r.ok },
        nations: p.nations.map((x) => x.cc === p.country.cc ? { ...x, pts: x.pts + r.ok } : x),
        duel: p.duel ? { ...p.duel, a_pts: p.duel.a_pts + (p.duel.a === p.country.cc ? r.ok : 0), b_pts: p.duel.b_pts + (p.duel.b === p.country.cc ? r.ok : 0) } : null,
      });
      // Trop rapide : l'excédent est simplement perdu (anti-triche du serveur)
      if (r.ok < n) { queue.current = Math.max(0, queue.current - (n - r.ok)); setPending(queue.current); }
    } catch { /* on réessaiera */ }
    sending.current = false;
  }, []);

  useEffect(() => {
    refresh();
    const a = setInterval(refresh, 4000), b = setInterval(flush, 1200);
    const sub = AppState.addEventListener("change", (st) => { if (st === "active") refresh(); else flush(); });
    return () => { clearInterval(a); clearInterval(b); sub.remove(); };
  }, [refresh, flush]);

  const tapOnce = useCallback(() => { queue.current += 1; setPending(queue.current); }, []);
  return <G.Provider value={{ s, pending, tapOnce, refresh, error }}>{children}</G.Provider>;
}
