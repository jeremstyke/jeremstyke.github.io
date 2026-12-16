// Publicité AdMob (16 déc 2026, demande de Jeremy) : une seule bannière fixe en bas de l'écran, partout sauf dans le créateur de CV.
// Ordre au lancement : message de consentement Google (RGPD, configuré dans AdMob), puis demande « Autoriser le suivi » d'Apple, puis la pub.
import { usePathname } from "expo-router";
import { getTrackingPermissionsAsync, requestTrackingPermissionsAsync } from "expo-tracking-transparency";
import { useEffect, useState } from "react";
import { Platform, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import mobileAds, { AdEventType, AdsConsent, AdsConsentPrivacyOptionsRequirementStatus, BannerAd, BannerAdSize, InterstitialAd } from "react-native-google-mobile-ads";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { C } from "./theme";

export const ADMOB = {
  appId: "ca-app-pub-8638687738606649~8734101524",
  banniere: "ca-app-pub-8638687738606649/6416281134",
  interstitiel: "ca-app-pub-8638687738606649/7229448169",
};

let pret = false, choixPossibles = false;
// La bannière est-elle affichée en bas ? (les barres de boutons du bas s'y collent sans marge en plus)
let banVisible = false;
const abonnesBan = new Set<(v: boolean) => void>();
function setBan(v: boolean) { if (v !== banVisible) { banVisible = v; abonnesBan.forEach((f) => f(v)); } }
export function useBanniereVisible() { const [v, setV] = useState(banVisible); useEffect(() => { abonnesBan.add(setV); setV(banVisible); return () => { abonnesBan.delete(setV); }; }, []); return v; }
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
      chargerInter();
    } catch { /* pas de pub, l'appli marche normalement */ }
  })();
  return demarre;
}

// « Mes choix sur la publicité » (obligatoire en Europe quand le message de consentement s'affiche)
export const choixPubDisponibles = () => choixPossibles;
export async function ouvrirChoixPub() { try { await AdsConsent.showPrivacyOptionsForm(); } catch {} }

// Bannière fixe en bas, sauf dans le créateur de CV (/cv) et la lettre de motivation (/lettre) pour ne pas gêner la saisie (16 déc 2026).
export function BannierePub() {
  const chemin = usePathname();
  const ins = useSafeAreaInsets();
  const [ok, setOk] = useState(pret);
  const [vide, setVide] = useState(false);
  useEffect(() => { abonnes.add(setOk); demarrerPub(); return () => { abonnes.delete(setOk); }; }, []);
  const cache = !ok || chemin === "/cv" || chemin.startsWith("/cv/") || chemin === "/lettre" || chemin.startsWith("/lettre/");
  useEffect(() => { setBan(!cache && !vide); }, [cache, vide]);
  if (cache) return null;
  return (
    <View style={{ backgroundColor: C.fond, paddingBottom: ins.bottom, alignItems: "center", display: vide ? "none" : "flex" }}>
      <BannerAd unitId={ADMOB.banniere} size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER} onAdFailedToLoad={() => setVide(true)} onAdLoaded={() => setVide(false)} />
    </View>
  );
}

// Interstitiel (16 déc 2026, demande de Jeremy) : jamais pendant la première ouverture de l'appli ; au clic sur « Mes candidatures » ou « Lettre de motivation » depuis l'accueil, 1 h minimum entre deux (délai commun aux deux).
// Jamais à l'ouverture depuis une notification ou un lien. Si aucune pub n'est prête, on ouvre l'écran directement.
// 1.3 (validé par Jeremy le 16 déc 2026) : aucune pub plein écran pendant la toute première ouverture de l'appli.
const CLE_INTER = "cvlibre.pub.inter";
const CLE_DEJA = "cvlibre.pub.dejaOuverte";
// (Ceux qui avaient déjà vu une pub avec la 1.2 ne sont pas comptés comme nouveaux.)
const premiereOuverture: Promise<boolean> = AsyncStorage.getItem(CLE_DEJA)
  .then(async (v) => { if (v || (await AsyncStorage.getItem(CLE_INTER))) { if (!v) await AsyncStorage.setItem(CLE_DEJA, "1"); return false; } await AsyncStorage.setItem(CLE_DEJA, String(Date.now())); return true; })
  .catch(() => false);
const ECART = 60 * 60 * 1000;
let inter: InterstitialAd | null = null, interPret = false;
function chargerInter() {
  try {
    if (!inter) {
      inter = InterstitialAd.createForAdRequest(ADMOB.interstitiel);
      inter.addAdEventListener(AdEventType.LOADED, () => { interPret = true; });
      inter.addAdEventListener(AdEventType.ERROR, () => { interPret = false; setTimeout(chargerInter, 60000); });
      inter.addAdEventListener(AdEventType.CLOSED, () => { interPret = false; chargerInter(); });
    }
    inter.load();
  } catch {}
}
export async function interstitiel(ensuite: () => void) {
  try {
    if (pret && inter && interPret && !(await premiereOuverture)) {
      const der = Number(await AsyncStorage.getItem(CLE_INTER)) || 0;
      if (Date.now() - der >= ECART) {
        await AsyncStorage.setItem(CLE_INTER, String(Date.now()));
        ensuite();
        await inter.show();
        return;
      }
    }
  } catch {}
  ensuite();
}

// Pavé pub 300 x 250 (16 déc 2026, demande de Jeremy) : sous la carte de l'écran Mon compte. Rien ne s'affiche si aucune pub n'est prête.
export function PavePub() {
  const [ok, setOk] = useState(pret);
  const [vide, setVide] = useState(false);
  useEffect(() => { abonnes.add(setOk); demarrerPub(); return () => { abonnes.delete(setOk); }; }, []);
  if (!ok) return null;
  return (
    <View style={{ alignItems: "center", marginTop: 4, marginBottom: 16, display: vide ? "none" : "flex" }}>
      <BannerAd unitId={ADMOB.banniere} size={BannerAdSize.MEDIUM_RECTANGLE} onAdFailedToLoad={() => setVide(true)} onAdLoaded={() => setVide(false)} />
    </View>
  );
}
