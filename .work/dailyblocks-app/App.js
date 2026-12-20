// Daily Blocks : le jeu (src/jeu.js, généré depuis le jeu web par tools/gen.py) tourne dans une WebView.
// Pubs AdMob retirées le 20 déc 2026 : l'appli plantait au lancement avec react-native-google-mobile-ads (à réintégrer après analyse du plantage).
import { useEffect, useRef } from "react";
import { StatusBar } from "expo-status-bar";
import * as Haptics from "expo-haptics";
import * as StoreReview from "expo-store-review";
import * as Notifications from "expo-notifications";
import { View, Linking, Share } from "react-native";
import { WebView } from "react-native-webview";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";
import JEU from "./src/jeu";
import GC from "./modules/game-center";

// Game Center (20 déc 2026, Jeremy : il remplace le classement maison dans l'appli). Identifiants des classements créés dans App Store Connect.
const CLASSEMENTS = { jour: "dailyblocks.jour", libre: "dailyblocks.record" };
try { GC && GC.connecter(); } catch {}


// Les vibrations du jeu passent par le retour haptique de l'iPhone
const PONT = `window.__app=1;window.__gc=${GC ? 1 : 0};navigator.vibrate=function(p){try{window.ReactNativeWebView.postMessage(JSON.stringify({v:Array.isArray(p)?p.length:1}))}catch(e){}return true};true;`;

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
    return () => s.remove();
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
            if (d.ad) return;
            if (d.gc) { const id = CLASSEMENTS[d.gc.mode]; if (GC && id) GC.envoyer(Math.round(d.gc.score), [id]).catch(() => {}); return; }
            if (d.gcVoir) {
              const id = CLASSEMENTS[d.gcVoir] || CLASSEMENTS.jour;
              if (GC) GC.voir(id).then((ok) => { if (!ok) web.current && web.current.injectJavaScript("try{window.__gcNon&&window.__gcNon()}catch(e){}true;"); }).catch(() => {});
              return;
            }
            if (d.pret) { pret.current = true; return void envoieDefi(); }
            if (d.share) { const t = d.share.text + "\n" + d.share.url; Share.share(d.share.image ? { message: t, url: d.share.image } : { message: t }).catch(() => {}); return; }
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
