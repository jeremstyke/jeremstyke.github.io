// Bannière AdMob en bas de l'appli. Ordre imposé : consentement RGPD (Google), puis autorisation de suivi Apple, puis la pub.
import { useEffect, useState } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import mobileAds, { AdEventType, AdsConsent, BannerAd, BannerAdSize, InterstitialAd, TestIds } from "react-native-google-mobile-ads";
import { getTrackingPermissionsAsync, requestTrackingPermissionsAsync } from "expo-tracking-transparency";
import { C } from "./theme";

const BANNIERE = __DEV__ ? TestIds.ADAPTIVE_BANNER : "ca-app-pub-8638687738606649/6803249784";

const INTER = __DEV__ ? TestIds.INTERSTITIAL : "ca-app-pub-8638687738606649/4177086449";

let pret: Promise<boolean> | null = null;
export function demarrerPub(): Promise<boolean> {
  pret ??= (async () => {
    let ok = true;
    try { ok = (await AdsConsent.gatherConsent()).canRequestAds; } catch {}
    try {
      const t = await getTrackingPermissionsAsync();
      if (t.status === "undetermined") await requestTrackingPermissionsAsync();
    } catch {}
    if (!ok) return false;
    try { await mobileAds().initialize(); } catch { return false; }
    return true;
  })();
  return pret;
}

export function Banniere() {
  const [ok, setOk] = useState(false);
  const [vue, setVue] = useState(false);
  const bas = useSafeAreaInsets().bottom;
  useEffect(() => { demarrerPub().then(setOk); }, []);
  if (!ok) return null;
  return (
    <View style={{ alignItems: "center", backgroundColor: C.fond, paddingBottom: vue ? bas : 0 }}>
      <BannerAd unitId={BANNIERE} size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER} onAdLoaded={() => setVue(true)} onAdFailedToLoad={() => setVue(false)} />
    </View>
  );
}

// Interstitiel montré juste après un tirage : chargé à l'avance quand on ouvre « Nouveau tirage »
let inter: InterstitialAd | null = null;
let interPret = false;
export async function prechargerInter() {
  if (inter || !(await demarrerPub())) return;
  const a = InterstitialAd.createForAdRequest(INTER);
  inter = a;
  const fin = () => { interPret = false; inter = null; };
  a.addAdEventListener(AdEventType.LOADED, () => { interPret = true; });
  a.addAdEventListener(AdEventType.CLOSED, fin);
  a.addAdEventListener(AdEventType.ERROR, fin);
  a.load();
}
export function montrerInter() {
  if (inter && interPret) { try { inter.show(); } catch {} }
}
