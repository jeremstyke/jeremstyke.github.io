// Daily Blocks : le jeu (src/jeu.js, généré depuis le jeu web par tools/gen.py) tourne dans une WebView.
// Pubs AdMob (20 déc 2026, 1.1) : bannière en bas et vidéo avec récompense (une bombe) quand le joueur est bloqué.
import { useEffect, useRef, useState } from "react";
import mobileAds, { AdEventType, AdsConsent, BannerAd, BannerAdSize, InterstitialAd, RewardedAd, RewardedAdEventType, TestIds } from "react-native-google-mobile-ads";
import { getTrackingPermissionsAsync, requestTrackingPermissionsAsync } from "expo-tracking-transparency";
import { StatusBar } from "expo-status-bar";
import * as Haptics from "expo-haptics";
import * as StoreReview from "expo-store-review";
import * as Notifications from "expo-notifications";
import { View, Linking, Share, AppState } from "react-native";
import { WebView } from "react-native-webview";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";
import JEU from "./src/jeu";
import GC from "./modules/game-center";

const IDS = __DEV__ ? { banniere: TestIds.ADAPTIVE_BANNER, video: TestIds.REWARDED, inter: TestIds.INTERSTITIAL } : { banniere: "ca-app-pub-8638687738606649/9002484825", video: "ca-app-pub-8638687738606649/8100466698", inter: "ca-app-pub-8638687738606649/9908372380" };
let pretPub = null;
// Ordre imposé : consentement RGPD (Google), puis autorisation de suivi Apple, puis la pub. Rien ne doit faire planter l'appli.
function demarrerPub() {
  pretPub ??= (async () => {
    let ok = true;
    try { ok = (await AdsConsent.gatherConsent()).canRequestAds; } catch {}
    try { const t = await getTrackingPermissionsAsync(); if (t.status === "undetermined") await requestTrackingPermissionsAsync(); } catch {}
    if (!ok) return false;
    try { await mobileAds().initialize(); } catch { return false; }
    return true;
  })();
  return pretPub;
}

// Game Center (20 déc 2026, Jeremy : il remplace le classement maison dans l'appli). Identifiants des classements créés dans App Store Connect.
const CLASSEMENTS = { jour: "dailyblocks.jour", libre: "dailyblocks.record" };
try { GC && GC.connecter(); } catch {}


// Les vibrations du jeu passent par le retour haptique de l'iPhone
// iCloud : la progression enregistrée sur un autre iPhone (ou avant une réinstallation) est remise avant le chargement du jeu
let CLOUD = null;
try { CLOUD = GC ? GC.lire() : null; } catch {}
const RESTAURE = `try{var c=${JSON.stringify(CLOUD || "")};if(c){c=JSON.parse(c);var l=JSON.parse(localStorage.getItem("bdj2")||"{}");if(c.p&&(c.p.parties||0)>(l.parties||0))localStorage.setItem("bdj2",JSON.stringify(c.p));if(c.k&&c.v!=null&&localStorage.getItem(c.k)==null)localStorage.setItem(c.k,JSON.stringify(c.v))}}catch(e){}`;
const PONT = `window.__app=1;window.__gc=${GC ? 1 : 0};window.__icloud=${GC ? 1 : 0};${RESTAURE};navigator.vibrate=function(p){try{window.ReactNativeWebView.postMessage(JSON.stringify({v:Array.isArray(p)?p.length:1}))}catch(e){}return true};true;`;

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

function Ecran() {
  const i = useSafeAreaInsets();
  const web = useRef(null);
  const [pubOk, setPubOk] = useState(false);
  // Consentement, suivi et pubs seulement après la 1re partie (le jeu envoie { pubs: 1 })
  const lancerPubs = () => { demarrerPub().then(setPubOk).catch(() => {}); };
  const video = useRef({ ad: null, pret: false });
  const chargerVideo = () => {
    try {
      const ad = RewardedAd.createForAdRequest(IDS.video);
      video.current = { ad, pret: false };
      ad.addAdEventListener(RewardedAdEventType.LOADED, () => { video.current.pret = true; });
      ad.addAdEventListener(AdEventType.ERROR, () => { video.current.pret = false; });
      ad.load();
    } catch {}
  };
  // Interstitiel : une fin de partie sur deux (le jeu le demande), chargé à l'avance
  const inter = useRef({ ad: null, pret: false });
  const chargerInter = () => {
    try {
      const ad = InterstitialAd.createForAdRequest(IDS.inter);
      inter.current = { ad, pret: false };
      ad.addAdEventListener(AdEventType.LOADED, () => { inter.current.pret = true; });
      ad.addAdEventListener(AdEventType.ERROR, () => { inter.current.pret = false; });
      ad.load();
    } catch {}
  };
  const montrerInter = () => {
    const { ad, pret } = inter.current;
    if (!ad || !pret) { if (pubOk) chargerInter(); return; }
    try {
      const b = ad.addAdEventListener(AdEventType.CLOSED, () => { b(); chargerInter(); });
      ad.show().catch(() => { b(); chargerInter(); });
    } catch {}
  };
  useEffect(() => { if (pubOk) { chargerVideo(); chargerInter(); web.current?.injectJavaScript("window.__pubs=1;true;"); } }, [pubOk]);
  const repondre = (r) => web.current?.injectJavaScript(`window.__pub&&window.__pub(${JSON.stringify(r)});true;`);
  const montrerVideo = () => {
    const { ad, pret } = video.current;
    if (!ad || !pret) { repondre("non"); if (pubOk) chargerVideo(); return; }
    let gagne = false;
    try {
      const a = ad.addAdEventListener(RewardedAdEventType.EARNED_REWARD, () => { gagne = true; });
      const b = ad.addAdEventListener(AdEventType.CLOSED, () => { a(); b(); repondre(gagne ? "ok" : "non"); chargerVideo(); });
      ad.show().catch(() => { a(); b(); repondre("non"); chargerVideo(); });
    } catch { repondre("non"); }
  };
  // Défi entre amis : lien dailyblocks://defi?s=...&p=...&n=... ouvert depuis la page jeremstyke.github.io/dailyblocks/d/
  const pret = useRef(false), attente = useRef(null);
  const envoieDefi = () => {
    if (!pret.current || !attente.current || !web.current) return;
    try {
      const u = new URL(attente.current.replace("dailyblocks://", "https://x/"));
      const d = { s: u.searchParams.get("s"), p: u.searchParams.get("p"), n: u.searchParams.get("n") };
      web.current.injectJavaScript(`window.ouvreDefi&&window.ouvreDefi(${JSON.stringify(d)});true;`);
    } catch {}
    attente.current = null;
  };
  useEffect(() => {
    Linking.getInitialURL().then((u) => { if (u && u.includes("defi")) { attente.current = u; envoieDefi(); } }).catch(() => {});
    const s = Linking.addEventListener("url", ({ url }) => { if (url && url.includes("defi")) { attente.current = url; envoieDefi(); } });
    // 20 déc 2026 : au retour dans l'appli (par exemple après Réglages > Game Center), on relance la connexion
    // Game Center puis on renvoie scores et succès
    const a = AppState.addEventListener("change", (st) => {
      if (st !== "active" || !GC) return;
      try { GC.connecter(); } catch {}
      setTimeout(() => { try { web.current && web.current.injectJavaScript("try{typeof gcSync==='function'&&gcSync()}catch(e){}true;"); } catch {} }, 3000);
    });
    return () => { s.remove(); a.remove(); };
  }, []);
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
            if (d.pubs) return void lancerPubs();
            if (d.ad) { if (d.ad === "reward") montrerVideo(); else if (d.ad === "inter") montrerInter(); return; }
            if (d.cloud) { clearTimeout(Ecran.t); Ecran.t = setTimeout(() => { try { GC && GC.ecrire(JSON.stringify(d.cloud)); } catch {} }, 2000); return; }
            if (d.gcSync) {
              if (!GC) return;
              const g = d.gcSync;
              if (g.succes && g.succes.length) GC.succes(g.succes).catch(() => {});
              if (g.record > 0) GC.envoyer(Math.round(g.record), [CLASSEMENTS.libre]).catch(() => {});
              if (g.jour > 0) GC.envoyer(Math.round(g.jour), [CLASSEMENTS.jour]).catch(() => {});
              return;
            }
            if (d.gc) { const id = CLASSEMENTS[d.gc.mode]; if (GC && id) GC.envoyer(Math.round(d.gc.score), [id]).catch(() => {}); return; }
            if (d.gcVoir) {
              const id = CLASSEMENTS[d.gcVoir] || CLASSEMENTS.jour;
              if (GC) GC.voir(id).then((ok) => { if (!ok) web.current && web.current.injectJavaScript("try{window.__gcNon&&window.__gcNon()}catch(e){}true;"); }).catch(() => {});
              return;
            }
            if (d.pret) { pret.current = true; return void envoieDefi(); }
            if (d.share) { const t = d.share.text + "\n" + d.share.url; Share.share(d.share.image ? { message: t, url: d.share.image } : { message: t }).catch(() => {}); return; }
            if (d.notif) return void rappels(d.notif);
            if (d.url && /^https:\/\/apps\.apple\.com\//.test(d.url)) { Linking.openURL(d.url).catch(() => {}); return; }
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
      {/* 22 déc 2026 (Jeremy) : plus de bannière en bas du jeu. */}
      <View style={{ backgroundColor: "#1d0f30", height: i.bottom }} />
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
