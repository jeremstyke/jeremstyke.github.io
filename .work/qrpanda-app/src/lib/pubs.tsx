// Pubs AdMob (version 1.1), pour tout le monde (l'appli est entièrement gratuite). D'abord le consentement (formulaire Google UMP, obligatoire en Europe),
// puis la demande Apple de suivi (ATT), puis seulement le démarrage des pubs.
// Une bannière en bas de l'accueil ; un interstitiel après le partage ou l'enregistrement d'un QR code, 1 fois par session au maximum ;
// une vidéo récompensée pour voir les statistiques des QR codes modifiables.
import { useEffect, useState } from "react";
import { View } from "react-native";
import mobileAds, { AdEventType, AdsConsent, AdsConsentPrivacyOptionsRequirementStatus, BannerAd, BannerAdSize, InterstitialAd, RewardedAd, RewardedAdEventType } from "react-native-google-mobile-ads";
import { getTrackingPermissionsAsync, requestTrackingPermissionsAsync } from "expo-tracking-transparency";
import { ADMOB } from "./pub";

let etat: "attente" | "pret" | "non" = "attente", demarre = false, interVu = false;
let inter: InterstitialAd | null = null, video: RewardedAd | null = null, videoPrete = false;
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
    if (ADMOB.recompense) {
      video = RewardedAd.createForAdRequest(ADMOB.recompense);
      video.addAdEventListener(RewardedAdEventType.LOADED, () => { videoPrete = true; });
      video.addAdEventListener(AdEventType.CLOSED, () => { videoPrete = false; video?.load(); });
      video.load();
    }
    maj("pret");
  } catch { maj("non"); }
}
const usePubs = () => { const [e, setE] = useState(etat); useEffect(() => { abonnes.add(setE); return () => { abonnes.delete(setE); }; }, []); return e; };

// Bannière (rien sans consentement ou si Google n'a pas de pub à montrer).
export function Banniere() {
  const e = usePubs(); const [vide, setVide] = useState(false);
  if (e !== "pret" || vide) return null;
  return <View style={{ alignItems: "center", marginTop: 14 }}><BannerAd unitId={ADMOB.banniere} size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER} onAdFailedToLoad={() => setVide(true)} /></View>;
}
// Après un partage ou un enregistrement : un interstitiel, une seule fois par session.
export function interstitielApresAction() {
  if (interVu || etat !== "pret" || !inter?.loaded) return;
  interVu = true; inter.show().catch(() => {});
}
// Mon compte : lien pour revoir ses choix de pub (quand Google l'exige, en Europe).
export async function choixPubPossible() {
  try { return (await AdsConsent.getConsentInfo()).privacyOptionsRequirementStatus === AdsConsentPrivacyOptionsRequirementStatus.REQUIRED; } catch { return false; }
}
export async function revoirChoixPub() { try { await AdsConsent.showPrivacyOptionsForm(); } catch {} }

// Vidéo récompensée : renvoie true si la personne l'a regardée jusqu'au bout.
// S'il n'y a pas de vidéo disponible (pas de bloc, pas de consentement, pas de pub à montrer), on débloque quand même :
// la personne ne doit jamais rester bloquée à cause de la pub.
export function regarderVideo(): Promise<boolean> {
  if (!video || !videoPrete) return Promise.resolve(true);
  return new Promise((ok) => {
    let gagne = false;
    const a = video!.addAdEventListener(RewardedAdEventType.EARNED_REWARD, () => { gagne = true; });
    const b = video!.addAdEventListener(AdEventType.CLOSED, () => { a(); b(); ok(gagne); });
    video!.show().catch(() => { a(); b(); ok(true); });
  });
}
