// Boucle de jeu : appelle f(dt en secondes, temps total) à chaque image tant que actif est vrai.
import { useEffect, useRef } from "react";

export function useBoucle(f: (dt: number, t: number) => void, actif = true) {
  const ref = useRef(f);
  ref.current = f;
  useEffect(() => {
    if (!actif) return;
    let id = 0, avant = 0, debut = 0, fini = false;
    const tick = (ms: number) => {
      if (fini) return;
      if (!avant) { avant = ms; debut = ms; }
      const dt = Math.min(0.05, (ms - avant) / 1000);
      avant = ms;
      ref.current(dt, (ms - debut) / 1000);
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => { fini = true; cancelAnimationFrame(id); };
  }, [actif]);
}

export const hasard = (a: number, b: number) => a + Math.random() * (b - a);
