// Publicité AdMob (16 déc 2026, demande de Jeremy) : une seule bannière fixe en bas de l'écran, partout sauf dans le créateur de CV.
// Ordre au lancement : message de consentement Google (RGPD, configuré dans AdMob), puis demande « Autoriser le suivi » d'Apple, puis la pub.
import { usePathname } from "expo-router";
import { getTrackingPermissionsAsync, requestTrackingPermissionsAsync } from "expo-tracking-transparency";
import { useEffect, useState } from "react";
import { Platform, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import mobileAds, { AdsConsent, AdsConsentPrivacyOptionsRequirementStatus, BannerAd, BannerAdSize } from "react-native-google-mobile-ads";
import { C } from "./theme";

export const ADMOB = {
  appId: "ca-app-pub-8638687738606649~8734101524",
  banniere: "ca-app-pub-8638687738606649/6416281134",
};

let pret = false, choixPossibles = false;
const abonnes = new Set<(v: boolean) => void>();
let demarre: Promise<void> | null = null;

export function demarrerPub() {
  if (demarre) return demarre;
  demarre = (async () => {
    try {
      const info = await AdsConsent.gatherConsent();
      choixPossibles = info.privacyOptionsRequirementStatus === AdsConsentPrivacyOptionsRequirementStatus.REQUIRED;
      if (Platform.OS === "ios") {
        const t = await getTrackingPermissionsAsync();
        if (t.status === "undetermined" && t.canAskAgain) await requestTrackingPermissionsAsync();
      }
      const ok = (await AdsConsent.getConsentInfo()).canRequestAds;
      if (!ok) return;
      await mobileAds().initialize();
      pret = true; abonnes.forEach((f) => f(true));
    } catch { /* pas de pub, l'appli marche normalement */ }
  })();
  return demarre;
}

// « Mes choix sur la publicité » (obligatoire en Europe quand le message de consentement s'affiche)
export const choixPubDisponibles = () => choixPossibles;
export async function ouvrirChoixPub() { try { await AdsConsent.showPrivacyOptionsForm(); } catch {} }

// Bannière fixe en bas, sauf dans le créateur de CV (/cv) pour ne pas gêner la saisie.
export function BannierePub() {
  const chemin = usePathname();
  const ins = useSafeAreaInsets();
  const [ok, setOk] = useState(pret);
  const [vide, setVide] = useState(false);
  useEffect(() => { abonnes.add(setOk); demarrerPub(); return () => { abonnes.delete(setOk); }; }, []);
  if (!ok || chemin === "/cv" || chemin.startsWith("/cv/")) return null;
  return (
    <View style={{ backgroundColor: C.fond, paddingBottom: ins.bottom, alignItems: "center", display: vide ? "none" : "flex" }}>
      <BannerAd unitId={ADMOB.banniere} size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER} onAdFailedToLoad={() => setVide(true)} onAdLoaded={() => setVide(false)} />
    </View>
  );
}
