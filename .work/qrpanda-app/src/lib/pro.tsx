// QR Code Panda Pro : abonnement Apple (mensuel ou annuel, sans essai gratuit) qui débloque la création de QR codes modifiables.
// Les QR codes modifiables créés avant l'abonnement restent gratuits et modifiables.
// Les produits sont à créer dans App Store Connect (groupe « QR Code Panda Pro ») avec ces identifiants.
import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useIAP } from "expo-iap";
import { setApple } from "./dyn";

export const PRO_MENSUEL = "fr.qrcodegratuit.panda.pro.mensuel";
export const PRO_ANNUEL = "fr.qrcodegratuit.panda.pro.annuel";
const SKUS = [PRO_MENSUEL, PRO_ANNUEL];
const CLE = "panda_pro";

type Offre = { id: string; prix: string };
type Ctx = {
  pro: boolean;
  pret: boolean;
  offres: Record<string, Offre>;
  acheter: (sku: string) => Promise<string>;
  restaurer: () => Promise<boolean>;
  occupe: boolean;
};
const ProCtx = createContext<Ctx>({ pro: false, pret: false, offres: {}, acheter: async () => "", restaurer: async () => false, occupe: false });
export const usePro = () => useContext(ProCtx);

export function ProProvider({ children }: { children: React.ReactNode }) {
  const [pro, setPro] = useState(false), [occupe, setOccupe] = useState(false);
  const attente = useRef<((m: string) => void) | null>(null);
  const iap = useIAP({
    onPurchaseSuccess: async (p) => {
      if ((p as any).purchaseToken) setApple(String((p as any).purchaseToken));
      try { await iap.finishTransaction({ purchase: p, isConsumable: false }); } catch {}
      await marquer(true); setOccupe(false);
      attente.current?.(""); attente.current = null;
    },
    onPurchaseError: (e: any) => {
      setOccupe(false);
      const m = String(e?.code || "").includes("cancel") ? "" : "L'achat n'a pas abouti. Réessayez.";
      attente.current?.(m); attente.current = null;
    },
  });

  async function marquer(v: boolean) { setPro(v); try { await AsyncStorage.setItem(CLE, v ? "1" : "0"); } catch {} }

  useEffect(() => { AsyncStorage.getItem(CLE).then((v) => { if (v === "1") setPro(true); }).catch(() => {}); }, []);

  useEffect(() => {
    if (!iap.connected) return;
    iap.fetchProducts({ skus: SKUS, type: "subs" }).catch(() => {});
    iap.getActiveSubscriptions(SKUS).catch(() => {});
  }, [iap.connected]);

  useEffect(() => {
    if (!iap.connected) return;
    const actif = iap.activeSubscriptions.find((s) => s.isActive && SKUS.includes(String(s.productId)));
    if (actif?.purchaseToken) setApple(String(actif.purchaseToken));
    marquer(!!actif);
  }, [iap.activeSubscriptions, iap.connected]);

  const offres: Record<string, Offre> = {};
  for (const s of iap.subscriptions as any[]) offres[s.id] = { id: s.id, prix: s.displayPrice };

  async function acheter(sku: string) {
    if (!iap.connected) return "Connexion à l'App Store impossible. Réessayez.";
    setOccupe(true);
    return new Promise<string>((res) => {
      attente.current = res;
      iap.requestPurchase({ request: { apple: { sku } }, type: "subs" }).catch(() => { setOccupe(false); attente.current = null; res("L'achat n'a pas abouti. Réessayez."); });
    });
  }
  async function restaurer() {
    setOccupe(true);
    try { await iap.restorePurchases(); await iap.getActiveSubscriptions(SKUS); } catch {}
    setOccupe(false);
    const ok = await iap.hasActiveSubscriptions(SKUS).catch(() => false);
    await marquer(!!ok);
    return !!ok;
  }

  return <ProCtx.Provider value={{ pro, pret: iap.connected, offres, acheter, restaurer, occupe }}>{children}</ProCtx.Provider>;
}
