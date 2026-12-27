// Publicité AdMob (27 déc 2026, demande de Jeremy), sur le modèle de QR Code Panda :
// bannière fixe en bas + pub à l'ouverture (au lancement, et au retour dans l'appli après 30 s ailleurs, 4 min minimum entre deux).
// Ordre au lancement : demande « Autoriser le suivi » d'Apple, puis message de consentement Google (RGPD, configuré dans AdMob), puis la pub.
import { getTrackingPermissionsAsync, requestTrackingPermissionsAsync } from "expo-tracking-transparency";
import { useEffect, useState } from "react";
import { AppState, Platform, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import mobileAds, { AdEventType, AppOpenAd, AdsConsent, AdsConsentPrivacyOptionsRequirementStatus, BannerAd, BannerAdSize } from "react-native-google-mobile-ads";
import { C } from "./theme";

export const ADMOB = {
  appId: "ca-app-pub-8638687738606649~6943941895",
  banniere: "ca-app-pub-8638687738606649/1614071083",
  ouverture: "ca-app-pub-8638687738606649/3102888906",
};

let pret = false, choixPossibles = false;
const abonnes = new Set<(v: boolean) => void>();
let demarre: Promise<void> | null = null;
function appliActive(): Promise<void> {
  if (AppState.currentState === "active") return Promise.resolve();
  return new Promise((r) => { const sub = AppState.addEventListener("change", (e) => { if (e === "active") { sub.remove(); r(); } }); });
}

export function demarrerPub() {
  if (demarre) return demarre;
  demarre = (async () => {
    if (Platform.OS === "web") return;
    if (Platform.OS === "ios") {
      try {
        await appliActive();
        await new Promise((r) => setTimeout(r, 800));
        const t = await getTrackingPermissionsAsync();
        if (t.status === "undetermined") await requestTrackingPermissionsAsync();
      } catch {}
    }
    try {
      const info = await AdsConsent.gatherConsent();
      choixPossibles = info.privacyOptionsRequirementStatus === AdsConsentPrivacyOptionsRequirementStatus.REQUIRED;
      if (!(await AdsConsent.getConsentInfo()).canRequestAds) return;
      await mobileAds().initialize();
      pret = true; abonnes.forEach((f) => f(true));
      chargerOuverture(true);
      suivreRetours();
    } catch { /* pas de pub, l'appli marche normalement */ }
  })();
  return demarre;
}

// « Ad choices » (obligatoire en Europe quand le message de consentement s'affiche)
export const choixPubDisponibles = () => choixPossibles;
export async function ouvrirChoixPub() { try { await AdsConsent.showPrivacyOptionsForm(); } catch {} }

export function BannierePub() {
  const ins = useSafeAreaInsets();
  const [ok, setOk] = useState(pret);
  const [vide, setVide] = useState(false);
  useEffect(() => { abonnes.add(setOk); demarrerPub(); return () => { abonnes.delete(setOk); }; }, []);
  if (!ok || Platform.OS === "web") return null;
  return (
    <View style={{ backgroundColor: C.white, paddingBottom: ins.bottom, alignItems: "center", display: vide ? "none" : "flex" }}>
      <BannerAd unitId={ADMOB.banniere} size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER} onAdFailedToLoad={() => setVide(true)} onAdLoaded={() => setVide(false)} />
    </View>
  );
}

// Pub à l'ouverture
const ECART = 4 * 60 * 1000, ABSENCE = 30 * 1000;
let ouv: AppOpenAd | null = null, ouvPrete = false, enCours = false, derniere = 0, partiA = 0, auLancement = false;
function chargerOuverture(lancement = false) {
  try {
    auLancement = lancement;
    if (!ouv) {
      ouv = AppOpenAd.createForAdRequest(ADMOB.ouverture);
      ouv.addAdEventListener(AdEventType.LOADED, () => { ouvPrete = true; if (auLancement) { auLancement = false; montrerOuverture(); } });
      ouv.addAdEventListener(AdEventType.ERROR, () => { ouvPrete = false; enCours = false; auLancement = false; setTimeout(() => chargerOuverture(), 60000); });
      ouv.addAdEventListener(AdEventType.CLOSED, () => { ouvPrete = false; enCours = false; chargerOuverture(); });
    }
    ouv.load();
    // Au lancement, la pub n'est montrée que si elle arrive vite (8 s), pour ne pas surprendre quelqu'un déjà en train d'utiliser l'appli.
    if (lancement) setTimeout(() => { auLancement = false; }, 8000);
  } catch {}
}
function montrerOuverture() {
  if (!pret || !ouv || !ouvPrete || enCours || Date.now() - derniere < ECART) return;
  enCours = true; derniere = Date.now();
  ouv.show().catch(() => { enCours = false; });
}
let suivi = false;
function suivreRetours() {
  if (suivi) return; suivi = true;
  AppState.addEventListener("change", (e) => {
    if (e === "background") partiA = Date.now();
    else if (e === "active" && partiA && Date.now() - partiA > ABSENCE) { partiA = 0; montrerOuverture(); }
  });
}
