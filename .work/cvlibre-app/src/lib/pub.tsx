// Publicité AdMob (16 déc 2026, demande de Jeremy) : une seule bannière fixe en bas de l'écran, partout sauf dans le créateur de CV.
// Ordre au lancement : message de consentement Google (RGPD, configuré dans AdMob), puis demande « Autoriser le suivi » d'Apple, puis la pub.
import { usePathname } from "expo-router";
import { getTrackingPermissionsAsync, requestTrackingPermissionsAsync } from "expo-tracking-transparency";
import { useEffect, useState } from "react";
import { Image, Platform, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import mobileAds, { AdEventType, AdsConsent, AdsConsentPrivacyOptionsRequirementStatus, BannerAd, BannerAdSize, InterstitialAd, RewardedInterstitialAd, RewardedAdEventType, NativeAdView, NativeAsset, NativeAssetType, NativeMediaView, useNativeAd } from "react-native-google-mobile-ads";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { C } from "./theme";
import { EN } from "./i18n";

export const ADMOB = {
  appId: "ca-app-pub-8638687738606649~8734101524",
  banniere: "ca-app-pub-8638687738606649/6416281134",
  interstitiel: "ca-app-pub-8638687738606649/7229448169",
  recompense: "ca-app-pub-8638687738606649/7835042693", // 31 déc 2026 (Jeremy) : « Récompense CVLibre » (interstitiel avec récompense), entraînement à l'entretien
  natifAccueil: "ca-app-pub-8638687738606649/8955135363", // 31 déc 2026 (Jeremy) : bloc « Natif accueil » (natif avancé)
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

// Interstitiel (16 déc 2026, demande de Jeremy) : au clic sur « Offres d'emploi » (17 déc), « Mes candidatures » ou « Lettre de motivation » depuis l'accueil, 1 h minimum entre deux (délai commun aux deux).
// Jamais à l'ouverture depuis une notification ou un lien. Si aucune pub n'est prête, on ouvre l'écran directement.
// 17 déc 2026 (Jeremy) : la pub plein écran reste possible dès la première ouverture, comme dans la 1.2.
const CLE_INTER = "cvlibre.pub.inter";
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
    if (pret && inter && interPret) {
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

// Pub native « Natif accueil » (31 déc 2026, Jeremy) : une carte au style de l'appli sur l'accueil, avec la mention « Annonce ».
// Rien ne s'affiche si aucune pub n'est prête ou si le consentement ne le permet pas.
export function PubNative() {
  const [ok, setOk] = useState(pret);
  useEffect(() => { abonnes.add(setOk); demarrerPub(); return () => { abonnes.delete(setOk); }; }, []);
  const { status, nativeAd } = useNativeAd({ adUnitId: ok ? ADMOB.natifAccueil : null });
  if (status !== "loaded" || !nativeAd) return null;
  return (
    <NativeAdView nativeAd={nativeAd} style={{ backgroundColor: C.carte, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: C.trait }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        {nativeAd.icon ? <NativeAsset assetType={NativeAssetType.ICON}><Image source={{ uri: nativeAd.icon.url }} style={{ width: 40, height: 40, borderRadius: 10 }} /></NativeAsset> : null}
        <View style={{ flex: 1 }}>
          <NativeAsset assetType={NativeAssetType.HEADLINE}><Text numberOfLines={1} style={{ fontSize: 15, fontWeight: "800", color: C.encre }}>{nativeAd.headline}</Text></NativeAsset>
          {nativeAd.advertiser ? <NativeAsset assetType={NativeAssetType.ADVERTISER}><Text numberOfLines={1} style={{ fontSize: 12.5, color: C.gris }}>{nativeAd.advertiser}</Text></NativeAsset> : null}
        </View>
        <Text style={{ fontSize: 11, fontWeight: "800", color: C.gris, borderWidth: 1, borderColor: C.trait, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2, overflow: "hidden" }}>{EN ? "Ad" : "Annonce"}</Text>
      </View>
      <NativeMediaView style={{ width: "100%", aspectRatio: 1.91, marginTop: 10, borderRadius: 12, overflow: "hidden" }} resizeMode="cover" />
      {nativeAd.body ? <NativeAsset assetType={NativeAssetType.BODY}><Text numberOfLines={2} style={{ fontSize: 14, color: C.encre2, marginTop: 8, lineHeight: 19 }}>{nativeAd.body}</Text></NativeAsset> : null}
      {nativeAd.callToAction ? <NativeAsset assetType={NativeAssetType.CALL_TO_ACTION}><Text style={{ marginTop: 10, textAlign: "center", backgroundColor: C.bleu, color: "#ffffff", fontWeight: "800", fontSize: 15, paddingVertical: 11, borderRadius: 12, overflow: "hidden" }}>{nativeAd.callToAction}</Text></NativeAsset> : null}
    </NativeAdView>
  );
}

// Entraînement à l'entretien (31 déc 2026, Jeremy) : le premier entraînement de chaque jour est gratuit ;
// ensuite, une vidéo avec récompense débloque 24 h d'entraînements. Si aucune vidéo n'est disponible, on laisse passer.
const CLE_LIBRE = "cvlibre.entretien.jusqua", CLE_JOUR = "cvlibre.entretien.jour";
const jourIci = () => new Date().toDateString();
export async function entretienAccès(): Promise<"libre" | "video"> {
  const jusqua = Number(await AsyncStorage.getItem(CLE_LIBRE).catch(() => 0)) || 0;
  if (jusqua > Date.now()) return "libre";
  const j = await AsyncStorage.getItem(CLE_JOUR).catch(() => null);
  return j === jourIci() ? "video" : "libre";
}
export async function entretienCommence() { await AsyncStorage.setItem(CLE_JOUR, jourIci()).catch(() => {}); }
export function videoEntretien(): Promise<"ok" | "pasfini" | "indispo"> {
  return new Promise((fin) => {
    if (!pret) { fin("indispo"); return; }
    let gagne = false, fait = false;
    const ad = RewardedInterstitialAd.createForAdRequest(ADMOB.recompense);
    const finir = (r: "ok" | "pasfini" | "indispo") => { if (fait) return; fait = true; try { off.forEach((f) => f()); } catch {} fin(r); };
    const off = [
      ad.addAdEventListener(RewardedAdEventType.LOADED, () => { ad.show().catch(() => finir("indispo")); }),
      ad.addAdEventListener(RewardedAdEventType.EARNED_REWARD, () => { gagne = true; AsyncStorage.setItem(CLE_LIBRE, String(Date.now() + 24 * 3600 * 1000)).catch(() => {}); }),
      ad.addAdEventListener(AdEventType.CLOSED, () => finir(gagne ? "ok" : "pasfini")),
      ad.addAdEventListener(AdEventType.ERROR, () => finir("indispo")),
    ];
    setTimeout(() => finir(gagne ? "ok" : "indispo"), 20000);
    ad.load();
  });
}
