// Publicité AdMob de Mon suivi bébé (1er janv. 2027). Règle de Jeremy : l'UX d'abord, mais des revenus aussi.
// - Bannière discrète en bas de l'accueil et des stats. Jamais en mode nuit, jamais pour la personne qui garde l'enfant,
//   jamais dans les formulaires.
// - Parrainage : aucune pub pendant les mois sans pub gagnés (sansPub).
// - Interstitiel seulement à l'ouverture d'un guide (arrive avec les guides), au plus une fois par heure. Jamais après avoir noté.
// Ordre au lancement : demande « Autoriser le suivi » d'Apple, puis message de consentement Google (RGPD), puis la pub.
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getTrackingPermissionsAsync, requestTrackingPermissionsAsync } from "expo-tracking-transparency";
import { useEffect, useState } from "react";
import { AppState, Platform, View } from "react-native";
import { sansPub, useStore } from "./store";
import mobileAds, { AdEventType, AdsConsent, AdsConsentPrivacyOptionsRequirementStatus, BannerAd, BannerAdSize, InterstitialAd } from "react-native-google-mobile-ads";

export const ADMOB = {
  appId: "ca-app-pub-8638687738606649~4701572302",
  banniere: "ca-app-pub-8638687738606649/8038182080",
  natif: "ca-app-pub-8638687738606649/1991648483",
  interstitiel: "ca-app-pub-8638687738606649/6641339932",
};

let pret = false, choixPossibles = false, demarre: Promise<void> | null = null;
const abonnes = new Set<(v: boolean) => void>();
function appliActive(): Promise<void> {
  if (AppState.currentState === "active") return Promise.resolve();
  return new Promise((r) => { const s = AppState.addEventListener("change", (e) => { if (e === "active") { s.remove(); r(); } }); });
}

export function demarrerPub() {
  if (demarre) return demarre;
  demarre = (async () => {
    if (Platform.OS === "ios") {
      try { await appliActive(); await new Promise((r) => setTimeout(r, 800)); const t = await getTrackingPermissionsAsync(); if (t.status === "undetermined") await requestTrackingPermissionsAsync(); } catch {}
    }
    try { const info = await AdsConsent.gatherConsent(); choixPossibles = info.privacyOptionsRequirementStatus === AdsConsentPrivacyOptionsRequirementStatus.REQUIRED; } catch {}
    let ok = false;
    try { ok = (await AdsConsent.getConsentInfo()).canRequestAds; } catch {}
    if (!ok) return;
    try { await mobileAds().initialize(); pret = true; abonnes.forEach((f) => f(true)); chargerInter(); } catch {}
  })();
  return demarre;
}

export const choixPubDisponibles = () => choixPossibles;
export async function ouvrirChoixPub() { try { await AdsConsent.showPrivacyOptionsForm(); } catch {} }

export function BannierePub() {
  const [ok, setOk] = useState(pret);
  const [vide, setVide] = useState(false);
  const [essai, setEssai] = useState(0);
  useStore((e) => e.parrainage); // se met à jour quand le parrainage offre un mois sans pub
  useEffect(() => { abonnes.add(setOk); demarrerPub(); return () => { abonnes.delete(setOk); }; }, []);
  useEffect(() => { if (!vide) return; const t = setTimeout(() => { setVide(false); setEssai((n) => n + 1); }, 60000); return () => clearTimeout(t); }, [vide]);
  if (!ok || sansPub()) return null;
  return (
    <View style={{ alignItems: "center", display: vide ? "none" : "flex", marginTop: 8 }}>
      <BannerAd key={essai} unitId={ADMOB.banniere} size={BannerAdSize.BANNER} onAdFailedToLoad={() => setVide(true)} onAdLoaded={() => setVide(false)} />
    </View>
  );
}

const CLE_INTER = "msb.pub.inter";
let inter: InterstitialAd | null = null, interPret = false, finInter: (() => void) | null = null;
function chargerInter() {
  try {
    if (!inter) {
      inter = InterstitialAd.createForAdRequest(ADMOB.interstitiel);
      inter.addAdEventListener(AdEventType.LOADED, () => { interPret = true; });
      inter.addAdEventListener(AdEventType.ERROR, () => { interPret = false; const f = finInter; finInter = null; f?.(); setTimeout(chargerInter, 60000); });
      inter.addAdEventListener(AdEventType.CLOSED, () => { interPret = false; const f = finInter; finInter = null; f?.(); chargerInter(); });
    }
    inter.load();
  } catch {}
}
// À appeler seulement à l'ouverture d'un guide : au plus une fois par heure
export async function interstitielGuide(): Promise<void> {
  try {
    if (!pret || !inter || !interPret || sansPub()) return;
    const der = Number(await AsyncStorage.getItem(CLE_INTER)) || 0;
    if (Date.now() - der < 3600000) return;
    await AsyncStorage.setItem(CLE_INTER, String(Date.now()));
    await new Promise<void>((ok) => { finInter = ok; inter!.show().catch(() => { finInter = null; ok(); }); });
  } catch {}
}
