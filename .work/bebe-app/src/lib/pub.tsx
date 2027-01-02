// Publicité AdMob de Mon suivi bébé (1er janv. 2027). Règle de Jeremy : l'UX d'abord, mais des revenus aussi.
// - Bannière discrète en bas de l'accueil et des stats. Jamais en mode nuit, jamais pour la personne qui garde l'enfant,
//   jamais dans les formulaires.
// - Parrainage : aucune pub pendant les mois sans pub gagnés (sansPub).
// - Interstitiel à l'ouverture d'un guide ou des Stats : un seul plein écran toutes les 3 h, jamais les 2 premiers jours. Jamais après avoir noté.
// Ordre au lancement : demande « Autoriser le suivi » d'Apple, puis message de consentement Google (RGPD), puis la pub.
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getTrackingPermissionsAsync, requestTrackingPermissionsAsync } from "expo-tracking-transparency";
import { useEffect, useState } from "react";
import { AppState, Image, Platform, Text, View } from "react-native";
import { calculerNuit, lire, sansPub, useStore } from "./store";
import mobileAds, { AdEventType, AdsConsent, AdsConsentPrivacyOptionsRequirementStatus, BannerAd, BannerAdSize, InterstitialAd, NativeAdView, NativeAsset, NativeAssetType, NativeMediaView, useNativeAd } from "react-native-google-mobile-ads";
import { C } from "./theme";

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
    AsyncStorage.getItem("msb.pub.debut").then((v) => { if (!v) AsyncStorage.setItem("msb.pub.debut", String(Date.now())); }).catch(() => {});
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
      <BannerAd key={essai} unitId={ADMOB.banniere} size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER} onAdFailedToLoad={() => setVide(true)} onAdLoaded={() => setVide(false)} />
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
// Interstitiel (2 janv. 2027, Jeremy : « privilégie toujours l'UX, mais je dois gagner de l'argent ») :
// 2 janv. 2027 (Jeremy : « plus de pubs, sans faire de problème à l'UX ») : aux moments de pause seulement (guide, Stats, Santé,
// Famille, Succès, après le PDF), jamais pendant une saisie ; au plus UN plein écran par heure, jamais le premier jour, jamais en mode nuit, jamais pour la personne qui garde, jamais pendant un mois sans pub.
const CLE_DEBUT = "msb.pub.debut";
export async function interstitiel(): Promise<void> {
  try {
    const e = lire();
    if (!pret || !inter || !interPret || sansPub() || calculerNuit(e) || e.profil?.moi.role === "garde") return;
    let debut = Number(await AsyncStorage.getItem(CLE_DEBUT)) || 0;
    if (!debut) { debut = Date.now(); await AsyncStorage.setItem(CLE_DEBUT, String(debut)); }
    if (Date.now() - debut < 86400000) return;
    const der = Number(await AsyncStorage.getItem(CLE_INTER)) || 0;
    if (Date.now() - der < 3600000) return;
    await AsyncStorage.setItem(CLE_INTER, String(Date.now()));
    await new Promise<void>((ok) => { finInter = ok; inter!.show().catch(() => { finInter = null; ok(); }); });
  } catch {}
}
export const interstitielGuide = interstitiel;

// Pub native dans la liste des guides (2 janv. 2027) : une carte au style de l'appli, avec la mention « Annonce ».
// Rien ne s'affiche sans pub prête, sans consentement, ou pendant un mois sans pub gagné par parrainage.
export function PubNative() {
  const [ok, setOk] = useState(pret);
  useStore((e) => e.parrainage);
  useEffect(() => { abonnes.add(setOk); demarrerPub(); return () => { abonnes.delete(setOk); }; }, []);
  const { status, nativeAd } = useNativeAd({ adUnitId: ok && !sansPub() ? ADMOB.natif : null });
  if (status !== "loaded" || !nativeAd || sansPub()) return null;
  return (
    <NativeAdView nativeAd={nativeAd} style={{ backgroundColor: C.blanc, borderRadius: 22, padding: 14 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        {nativeAd.icon ? <NativeAsset assetType={NativeAssetType.ICON}><Image source={{ uri: nativeAd.icon.url }} style={{ width: 40, height: 40, borderRadius: 10 }} /></NativeAsset> : null}
        <View style={{ flex: 1 }}>
          <NativeAsset assetType={NativeAssetType.HEADLINE}><Text numberOfLines={1} style={{ fontSize: 15, fontFamily: "Nunito_800ExtraBold", color: C.encre }}>{nativeAd.headline}</Text></NativeAsset>
          {nativeAd.advertiser ? <NativeAsset assetType={NativeAssetType.ADVERTISER}><Text numberOfLines={1} style={{ fontSize: 12.5, color: C.doux }}>{nativeAd.advertiser}</Text></NativeAsset> : null}
        </View>
        <Text style={{ fontSize: 11, fontFamily: "Nunito_800ExtraBold", color: C.doux, borderWidth: 1, borderColor: C.ligne, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2, overflow: "hidden" }}>Annonce</Text>
      </View>
      <NativeMediaView style={{ width: "100%", aspectRatio: 1.91, marginTop: 10, borderRadius: 14, overflow: "hidden" }} resizeMode="cover" />
      {nativeAd.body ? <NativeAsset assetType={NativeAssetType.BODY}><Text numberOfLines={2} style={{ fontSize: 14, color: C.encre, marginTop: 8, lineHeight: 19 }}>{nativeAd.body}</Text></NativeAsset> : null}
      {nativeAd.callToAction ? <NativeAsset assetType={NativeAssetType.CALL_TO_ACTION}><Text style={{ marginTop: 10, textAlign: "center", backgroundColor: C.violet, color: C.blanc, fontFamily: "Nunito_800ExtraBold", fontSize: 15, paddingVertical: 11, borderRadius: 14, overflow: "hidden" }}>{nativeAd.callToAction}</Text></NativeAsset> : null}
    </NativeAdView>
  );
}
