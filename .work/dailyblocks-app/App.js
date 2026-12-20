// Daily Blocks : le jeu (src/jeu.js, généré depuis le jeu web par tools/gen.py) tourne dans une WebView.
// Pubs AdMob : bannière en bas, vidéo avec récompense quand le joueur est bloqué, interstitiel une partie sur deux.
// PUBS DE TEST pour l'instant (identifiants de test Google) : remplacer IDS par les vrais blocs d'annonces AdMob.
import { useEffect, useRef, useState } from "react";
import { StatusBar } from "expo-status-bar";
import * as Haptics from "expo-haptics";
import * as StoreReview from "expo-store-review";
import * as Notifications from "expo-notifications";
import { View } from "react-native";
import { WebView } from "react-native-webview";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";
import mobileAds, { AdEventType, AdsConsent, BannerAd, BannerAdSize, InterstitialAd, RewardedAd, RewardedAdEventType, TestIds } from "react-native-google-mobile-ads";
import { getTrackingPermissionsAsync, requestTrackingPermissionsAsync } from "expo-tracking-transparency";
import JEU from "./src/jeu";

const IDS = { banniere: TestIds.ADAPTIVE_BANNER, inter: TestIds.INTERSTITIAL, video: TestIds.REWARDED };

// Les vibrations du jeu passent par le retour haptique de l'iPhone
const PONT = `window.__app=1;navigator.vibrate=function(p){try{window.ReactNativeWebView.postMessage(JSON.stringify({v:Array.isArray(p)?p.length:1}))}catch(e){}return true};true;`;

// Rappels locaux (rien n'est envoyé par un serveur) : le défi du jour à 18h, pour garder sa série
Notifications.setNotificationHandler({ handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }) });
async function rappels({ joue, serie, en, demander }) {
  try {
    let p = await Notifications.getPermissionsAsync();
    if (p.status !== "granted" && demander && p.canAskAgain) p = await Notifications.requestPermissionsAsync();
    if (p.status !== "granted") return;
    await Notifications.cancelAllScheduledNotificationsAsync();
    const T = (fr, an) => (en ? an : fr);
    const a18 = (j) => { const d = new Date(); d.setDate(d.getDate() + j); d.setHours(18, 0, 0, 0); return d; };
    const plan = [];
    if (!joue && a18(0) > new Date()) plan.push([a18(0), serie >= 2 ? T(`🔥 Ta série de ${serie} jours t'attend`, `🔥 Your ${serie}-day streak is waiting`) : T("📅 Le défi du jour t'attend", "📅 Today's challenge is waiting"), T("Les mêmes pièces pour tout le monde. Une seule partie compte !", "Same pieces for everyone. Only one game counts!")]);
    plan.push([a18(1), T("📅 Nouveau défi du jour !", "📅 New daily challenge!"), serie >= 1 ? T("Joue aujourd'hui pour garder ta série 🔥", "Play today to keep your streak 🔥") : T("Une nouvelle image à découvrir sous le plateau 🖼️", "A new hidden picture to uncover 🖼️")]);
    plan.push([a18(3), T("🧩 Le plateau t'attend", "🧩 The board is waiting"), T("Un nouveau défi chaque jour, viens battre ton record.", "A new challenge every day, come beat your best.")]);
    for (const [date, title, body] of plan) await Notifications.scheduleNotificationAsync({ content: { title, body }, trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date } });
  } catch {}
}

let pret = null;
function demarrerPub() {
  pret ??= (async () => {
    let ok = true;
    try { ok = (await AdsConsent.gatherConsent()).canRequestAds; } catch {}
    try { const t = await getTrackingPermissionsAsync(); if (t.status === "undetermined") await requestTrackingPermissionsAsync(); } catch {}
    if (!ok) return false;
    try { await mobileAds().initialize(); } catch { return false; }
    return true;
  })();
  return pret;
}

// Charge une pub plein écran et la garde prête ; recharge après chaque affichage
function usePleinEcran(creer, ok) {
  const ref = useRef({ ad: null, pret: false });
  const charger = () => {
    const ad = creer();
    ref.current = { ad, pret: false };
    ad.addAdEventListener(AdEventType.LOADED, () => { ref.current.pret = true; });
    ad.addAdEventListener(AdEventType.ERROR, () => { ref.current.pret = false; });
    ad.load();
    return ad;
  };
  useEffect(() => { if (ok) charger(); }, [ok]);
  return { ref, charger };
}

function Ecran() {
  const i = useSafeAreaInsets();
  const web = useRef(null);
  const [ok, setOk] = useState(false);
  useEffect(() => { demarrerPub().then(setOk); }, []);
  const inter = usePleinEcran(() => InterstitialAd.createForAdRequest(IDS.inter), ok);
  const video = usePleinEcran(() => RewardedAd.createForAdRequest(IDS.video), ok);
  const repondre = (r) => web.current?.injectJavaScript(`window.__pub&&window.__pub(${JSON.stringify(r)});true;`);

  const montrerVideo = () => {
    const { ad, pret } = video.ref.current;
    if (!ad || !pret) { repondre("non"); if (ok) video.charger(); return; }
    let gagne = false;
    const a = ad.addAdEventListener(RewardedAdEventType.EARNED_REWARD, () => { gagne = true; });
    const b = ad.addAdEventListener(AdEventType.CLOSED, () => { a(); b(); repondre(gagne ? "ok" : "non"); video.charger(); });
    ad.show().catch(() => { a(); b(); repondre("non"); video.charger(); });
  };
  const montrerInter = () => {
    const { ad, pret } = inter.ref.current;
    if (!ad || !pret) { if (ok) inter.charger(); return; }
    const b = ad.addAdEventListener(AdEventType.CLOSED, () => { b(); inter.charger(); });
    ad.show().catch(() => { b(); inter.charger(); });
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#1d0f30", paddingTop: i.top }}>
      <StatusBar style="light" />
      <WebView
        ref={web}
        originWhitelist={["*"]}
        source={{ html: JEU, baseUrl: "https://dailyblocks.app/" }}
        injectedJavaScriptBeforeContentLoaded={PONT}
        onMessage={(e) => {
          try {
            const d = JSON.parse(e.nativeEvent.data);
            if (d.ad === "reward") return montrerVideo();
            if (d.ad === "inter") return montrerInter();
            if (d.notif) return void rappels(d.notif);
            if (d.avis) { StoreReview.isAvailableAsync().then((o) => o && StoreReview.requestReview()).catch(() => {}); return; }
            Haptics.impactAsync(d.v >= 3 ? Haptics.ImpactFeedbackStyle.Heavy : d.v === 2 ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light);
          } catch {}
        }}
        bounces={false}
        overScrollMode="never"
        setSupportMultipleWindows={false}
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        style={{ backgroundColor: "#1d0f30" }}
      />
      {ok && (
        <View style={{ alignItems: "center", backgroundColor: "#1d0f30", paddingBottom: i.bottom }}>
          <BannerAd unitId={IDS.banniere} size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER} />
        </View>
      )}
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <Ecran />
    </SafeAreaProvider>
  );
}
