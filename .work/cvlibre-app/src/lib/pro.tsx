// 15 déc 2026 (Jeremy) : CVLibre+ se vend seulement sur cvlibre.com (Stripe), pas dans l'appli.
// L'appli ne vend rien et n'en parle pas : un compte connecté qui a CVLibre+ (cv_pass) débloque simplement tout.
import React, { createContext, useContext, useEffect, useState } from "react";
import { sb } from "./compte";

type Ctx = { pro: boolean; charge: boolean };
const ProCtx = createContext<Ctx>({ pro: false, charge: false });
export const usePro = () => useContext(ProCtx);

export function ProProvider({ children }: { children: React.ReactNode }) {
  const [pro, setPro] = useState(false), [charge, setCharge] = useState(false);
  useEffect(() => {
    const lire = async () => {
      try {
        const { data } = await sb.auth.getSession();
        if (!data.session) { setPro(false); return; }
        const r = await sb.rpc("my_cv_pass");
        const u = r.data ? Date.parse(String(r.data)) : 0;
        setPro(u > Date.now());
      } catch {} finally { setCharge(true); }
    };
    lire();
    const { data: l } = sb.auth.onAuthStateChange(() => { lire(); });
    return () => l.subscription.unsubscribe();
  }, []);
  return <ProCtx.Provider value={{ pro, charge }}>{children}</ProCtx.Provider>;
}
