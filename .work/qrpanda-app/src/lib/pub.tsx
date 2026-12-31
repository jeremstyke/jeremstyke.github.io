// Publicité AdMob (23 déc 2026, demande de Jeremy), sur le modèle de CVLibre.
// Ordre au lancement : demande « Autoriser le suivi » d'Apple, puis message de consentement Google (RGPD, configuré dans AdMob), puis la pub.
// Bannière fixe en bas, sauf sur le Scanner (caméra) et pendant la création d'un QR code.
// Interstitiel juste après la création d'un nouveau QR code, 3 minutes minimum entre deux.
import { usePathname } from "expo-router";
import { getTrackingPermissionsAsync, requestTrackingPermissionsAsync } from "expo-tracking-transparency";
import { useEffect, useState } from "react";
import { AppState, Platform, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import mobileAds, { AdEventType, AdsConsent, AdsConsentPrivacyOptionsRequirementStatus, BannerAd, BannerAdSize, InterstitialAd, RewardedAd, RewardedAdEventType } from "react-native-google-mobile-ads";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { C } from "./theme";

export const ADMOB = {
  appId: "ca-app-pub-8638687738606649~7842062346",
  banniere: "ca-app-pub-8638687738606649/3929728334",
  interstitiel: "ca-app-pub-8638687738606649/3738156646",
  recompense: "ca-app-pub-8638687738606649/8182261124", // 31 déc 2026 : vidéo qui débloque les stats des QR codes dynamiques pour 24 h
};

let pret = false, choixPossibles = false;
// Diagnostic (29 déc 2026) : appui long sur la version en bas de « Mes codes » pour voir où en est la pub.
const journal: string[] = [];
const note = (m: string) => { journal.push(new Date().toLocaleTimeString() + " " + m); if (journal.length > 12) journal.shift(); };
export const etatPub = () => (pret ? "Pub prête" : "Pub pas prête") + "\n" + journal.join("\n");
// La bannière est-elle affichée en bas ? (la barre d'onglets se colle alors dessus, sans la marge du bas de l'écran)
let banVisible = false;
const abonnesBan = new Set<(v: boolean) => void>();
function setBan(v: boolean) { if (v !== banVisible) { banVisible = v; abonnesBan.forEach((f) => f(v)); } }
export function useBanniereVisible() { const [v, setV] = useState(banVisible); useEffect(() => { abonnesBan.add(setV); setV(banVisible); return () => { abonnesBan.delete(setV); }; }, []); return v; }
const abonnes = new Set<(v: boolean) => void>();
let demarre: Promise<void> | null = null;
function appliActive(): Promise<void> {
  if (AppState.currentState === "active") return Promise.resolve();
  return new Promise((r) => { const sub = AppState.addEventListener("change", (e) => { if (e === "active") { sub.remove(); r(); } }); });
}

export function demarrerPub() {
  if (demarre) return demarre;
  demarre = (async () => {
    // 1) La demande « Autoriser le suivi » d'Apple d'abord, toujours, avant toute collecte (refus Apple du 24 déc 2026 :
    //    la demande n'apparaissait pas sur iPad). Elle n'est montrée que quand l'appli est active au premier plan.
    if (Platform.OS === "ios") {
      try {
        await appliActive();
        await new Promise((r) => setTimeout(r, 800));
        const t = await getTrackingPermissionsAsync();
        if (t.status === "undetermined") await requestTrackingPermissionsAsync();
      } catch {}
    }
    // 2) Consentement Google. S'il échoue, on regarde quand même si Google autorise la pub (réponse gardée d'une ouverture précédente).
    try {
      const info = await AdsConsent.gatherConsent();
      choixPossibles = info.privacyOptionsRequirementStatus === AdsConsentPrivacyOptionsRequirementStatus.REQUIRED;
      note("consentement : " + info.status);
    } catch (e: any) { note("consentement erreur : " + (e?.message || e)); }
    let ok = false;
    try { ok = (await AdsConsent.getConsentInfo()).canRequestAds; } catch (e: any) { note("info erreur : " + (e?.message || e)); }
    note("pub autorisée : " + ok);
    if (!ok) return;
    try {
      await mobileAds().initialize();
      pret = true; abonnes.forEach((f) => f(true));
      note("AdMob démarré");
      chargerInter();
    } catch (e: any) { note("AdMob erreur : " + (e?.message || e)); }
  })();
  return demarre;
}

// « Mes choix sur la publicité » (obligatoire en Europe quand le message de consentement s'affiche)
export const choixPubDisponibles = () => choixPossibles;
export async function ouvrirChoixPub() { try { await AdsConsent.showPrivacyOptionsForm(); } catch {} }

export function BannierePub() {
  const chemin = usePathname();
  const ins = useSafeAreaInsets();
  const [ok, setOk] = useState(pret);
  const [vide, setVide] = useState(false);
  const [essai, setEssai] = useState(0);
  useEffect(() => { if (!vide) return; const t = setTimeout(() => { setVide(false); setEssai((n) => n + 1); }, 60000); return () => clearTimeout(t); }, [vide]);
  useEffect(() => { abonnes.add(setOk); demarrerPub(); return () => { abonnes.delete(setOk); }; }, []);
  const cache = !ok || chemin === "/scanner" || chemin === "/creer" || chemin.startsWith("/creer");
  useEffect(() => { setBan(!cache && !vide); }, [cache, vide]);
  if (cache) return null;
  return (
    <View style={{ backgroundColor: C.blanc, paddingBottom: ins.bottom, alignItems: "center", display: vide ? "none" : "flex" }}>
      <BannerAd key={essai} unitId={ADMOB.banniere} size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER} onAdFailedToLoad={(e: any) => { note("bannière : " + (e?.code || e?.message || "échec")); setVide(true); }} onAdLoaded={() => { note("bannière affichée"); setVide(false); }} />
    </View>
  );
}

const CLE_INTER = "qrpanda.pub.inter";
const ECART = 3 * 60 * 1000;
let inter: InterstitialAd | null = null, interPret = false, finInter: (() => void) | null = null;
function chargerInter() {
  try {
    if (!inter) {
      inter = InterstitialAd.createForAdRequest(ADMOB.interstitiel);
      inter.addAdEventListener(AdEventType.LOADED, () => { interPret = true; });
      inter.addAdEventListener(AdEventType.ERROR, (e: any) => { note("interstitiel : " + (e?.code || e?.message || "échec")); interPret = false; const f = finInter; finInter = null; f?.(); setTimeout(chargerInter, 60000); });
      inter.addAdEventListener(AdEventType.CLOSED, () => { interPret = false; const f = finInter; finInter = null; f?.(); chargerInter(); });
    }
    inter.load();
  } catch {}
}

// Montre l'interstitiel s'il est prêt et que la dernière pub date d'au moins 3 minutes. Se termine quand la pub est fermée (ou tout de suite sinon).
export async function interstitiel(): Promise<void> {
  try {
    if (!pret || !inter || !interPret) return;
    const der = Number(await AsyncStorage.getItem(CLE_INTER)) || 0;
    if (Date.now() - der < ECART) return;
    await AsyncStorage.setItem(CLE_INTER, String(Date.now()));
    await new Promise<void>((ok) => { finInter = ok; inter!.show().catch(() => { finInter = null; ok(); }); });
  } catch {}
}

// Vidéo avec récompense (31 déc 2026, Jeremy) : regarder une vidéo débloque les stats des QR codes dynamiques pendant 24 h.
const CLE_STATS = "qrpanda.stats.jusqua";
export async function statsJusqua(): Promise<number> { return Number(await AsyncStorage.getItem(CLE_STATS).catch(() => 0)) || 0; }
export async function statsDebloquees(): Promise<boolean> { const t = Number(await AsyncStorage.getItem(CLE_STATS).catch(() => 0)) || 0; return t > Date.now(); }
export function videoRecompense(): Promise<"ok" | "pasfini" | "indispo"> {
  return new Promise((fin) => {
    if (!pret) { fin("indispo"); return; }
    let gagne = false, fait = false;
    const finir = (r: "ok" | "pasfini" | "indispo") => { if (fait) return; fait = true; try { off.forEach((f) => f()); } catch {} fin(r); };
    const ad = RewardedAd.createForAdRequest(ADMOB.recompense);
    const off = [
      ad.addAdEventListener(RewardedAdEventType.LOADED, () => { ad.show().catch(() => finir("indispo")); }),
      ad.addAdEventListener(RewardedAdEventType.EARNED_REWARD, () => { gagne = true; AsyncStorage.setItem(CLE_STATS, String(Date.now() + 24 * 3600 * 1000)).catch(() => {}); }),
      ad.addAdEventListener(AdEventType.CLOSED, () => finir(gagne ? "ok" : "pasfini")),
      ad.addAdEventListener(AdEventType.ERROR, () => finir("indispo")),
    ];
    setTimeout(() => finir(gagne ? "ok" : "indispo"), 20000);
    ad.load();
  });
}
