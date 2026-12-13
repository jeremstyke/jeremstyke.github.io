// Pubs AdMob (version 1.1) : jamais avec CVLibre+. D'abord le consentement (formulaire Google UMP, obligatoire en Europe),
// puis la demande Apple de suivi (ATT), puis seulement le démarrage des pubs.
// Une bannière en bas de l'accueil ; un interstitiel après l'enregistrement d'un PDF, 1 fois par session au maximum.
import { useEffect, useState } from "react";
import { View } from "react-native";
import mobileAds, { AdEventType, AdsConsent, AdsConsentPrivacyOptionsRequirementStatus, BannerAd, BannerAdSize, InterstitialAd } from "react-native-google-mobile-ads";
import { getTrackingPermissionsAsync, requestTrackingPermissionsAsync } from "expo-tracking-transparency";
import { ADMOB } from "./pub";

let etat: "attente" | "pret" | "non" = "attente", demarre = false, interVu = false;
let inter: InterstitialAd | null = null;
const abonnes = new Set<(e: typeof etat) => void>();
const maj = (e: typeof etat) => { etat = e; abonnes.forEach((f) => f(e)); };

export async function demarrerPubs() {
  if (demarre) return; demarre = true;
  try {
    const info = await AdsConsent.gatherConsent();
    try { const t = await getTrackingPermissionsAsync(); if (t.canAskAgain && t.status === "undetermined") await requestTrackingPermissionsAsync(); } catch {}
    if (!info.canRequestAds) { maj("non"); return; }
    await mobileAds().initialize();
    inter = InterstitialAd.createForAdRequest(ADMOB.interstitiel);
    inter.addAdEventListener(AdEventType.CLOSED, () => { inter?.load(); });
    inter.load();
    maj("pret");
  } catch { maj("non"); }
}
const usePubs = () => { const [e, setE] = useState(etat); useEffect(() => { abonnes.add(setE); return () => { abonnes.delete(setE); }; }, []); return e; };

// Bannière (rien du tout avec CVLibre+, sans consentement ou si Google n'a pas de pub à montrer).
export function Banniere({ pro }: { pro: boolean }) {
  const e = usePubs(); const [vide, setVide] = useState(false);
  if (pro || e !== "pret" || vide) return null;
  return <View style={{ alignItems: "center", marginTop: 14 }}><BannerAd unitId={ADMOB.banniere} size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER} onAdFailedToLoad={() => setVide(true)} /></View>;
}
// Après un PDF : un interstitiel, une seule fois par session.
export function interstitielApresPdf(pro: boolean) {
  if (pro || interVu || etat !== "pret" || !inter?.loaded) return;
  interVu = true; inter.show().catch(() => {});
}
// Mon compte : lien pour revoir ses choix de pub (quand Google l'exige, en Europe).
export async function choixPubPossible() {
  try { return (await AdsConsent.getConsentInfo()).privacyOptionsRequirementStatus === AdsConsentPrivacyOptionsRequirementStatus.REQUIRED; } catch { return false; }
}
export async function revoirChoixPub() { try { await AdsConsent.showPrivacyOptionsForm(); } catch {} }
