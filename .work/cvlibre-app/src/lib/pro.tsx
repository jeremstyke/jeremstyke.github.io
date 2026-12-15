// CVLibre+ : achat unique Apple (4,99 €, 15 déc 2026) qui débloque les 17 modèles, les 16 couleurs, CV et lettres illimités, IA illimitée et export Word.
// Produit à créer dans App Store Connect : achat intégré « non consommable » avec cet identifiant.
import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useIAP } from "expo-iap";
import { activerPlus, sb } from "./compte";

// Garde la transaction signée par Apple : connecté, le serveur la vérifie et débloque CVLibre+ sur le compte.
async function garderJws(p: any) {
  const jws = String(p?.purchaseToken || p?.jwsRepresentationIOS || "");
  if (!jws) return;
  try { if ((await AsyncStorage.getItem("cvlibre.pro_jws")) !== jws) { await AsyncStorage.setItem("cvlibre.pro_jws", jws); await AsyncStorage.removeItem("cvlibre.plus_compte"); } } catch {}
  activerPlus();
}

export const PRO_ID = "com.cvlibre.app.pro";
const CLE = "cvlibre.pro";

type Ctx = { pro: boolean; charge: boolean; prix: string; acheter: () => Promise<string>; restaurer: () => Promise<boolean>; occupe: boolean };
const ProCtx = createContext<Ctx>({ pro: false, charge: false, prix: "", acheter: async () => "", restaurer: async () => false, occupe: false });
export const usePro = () => useContext(ProCtx);

export function ProProvider({ children }: { children: React.ReactNode }) {
  const [pro, setPro] = useState(false), [occupe, setOccupe] = useState(false), [charge, setCharge] = useState(false);
  const attente = useRef<((m: string) => void) | null>(null);
  const iap = useIAP({
    onPurchaseSuccess: async (p) => {
      try { await iap.finishTransaction({ purchase: p, isConsumable: false }); } catch {}
      if (String(p.productId) === PRO_ID) { await marquer(true); garderJws(p); }
      setOccupe(false); attente.current?.(""); attente.current = null;
    },
    onPurchaseError: (e: any) => {
      setOccupe(false);
      attente.current?.(String(e?.code || "").includes("cancel") ? "" : "L'achat n'a pas abouti. Réessayez.");
      attente.current = null;
    },
  });
  async function marquer(v: boolean) { setPro(v); try { await AsyncStorage.setItem(CLE, v ? "1" : "0"); } catch {} }

  useEffect(() => { AsyncStorage.getItem(CLE).then((v) => { if (v === "1") setPro(true); }).catch(() => {}).finally(() => setCharge(true)); }, []);
  // CVLibre+ acheté sur cvlibre.com (Stripe) ou sur un autre appareil : reconnu par le compte connecté (cv_pass).
  const [compte, setCompte] = useState(false);
  useEffect(() => {
    const lire = async () => {
      try {
        const { data } = await sb.auth.getSession();
        if (!data.session) { setCompte(false); return; }
        const r = await sb.rpc("my_cv_pass");
        const u = r.data ? Date.parse(String(r.data)) : 0;
        setCompte(u > Date.now());
      } catch {}
    };
    lire();
    const { data: l } = sb.auth.onAuthStateChange(() => { lire(); });
    return () => l.subscription.unsubscribe();
  }, []);
  useEffect(() => {
    if (!iap.connected) return;
    iap.fetchProducts({ skus: [PRO_ID], type: "in-app" }).catch(() => {});
    iap.getAvailablePurchases().catch(() => {});
  }, [iap.connected]);
  useEffect(() => {
    const a = iap.availablePurchases.find((p) => String(p.productId) === PRO_ID);
    if (a) { marquer(true); garderJws(a); }
  }, [iap.availablePurchases]);

  const prix = (iap.products as any[]).find((p) => p.id === PRO_ID)?.displayPrice || "4,99 €";

  async function acheter() {
    if (!iap.connected) return "Connexion à l'App Store impossible. Réessayez.";
    setOccupe(true);
    return new Promise<string>((res) => {
      attente.current = res;
      iap.requestPurchase({ request: { apple: { sku: PRO_ID } }, type: "in-app" }).catch(() => { setOccupe(false); attente.current = null; res("L'achat n'a pas abouti. Réessayez."); });
    });
  }
  async function restaurer() {
    setOccupe(true);
    let ok = false;
    try { await iap.restorePurchases(); } catch {}
    try { await iap.getAvailablePurchases(); } catch {}
    ok = iap.availablePurchases.some((p) => String(p.productId) === PRO_ID);
    if (ok) await marquer(true);
    setOccupe(false);
    return ok || pro;
  }
  return <ProCtx.Provider value={{ pro: pro || compte, charge, prix, acheter, restaurer, occupe }}>{children}</ProCtx.Provider>;
}
