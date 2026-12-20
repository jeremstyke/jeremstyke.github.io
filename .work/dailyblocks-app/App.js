// Daily Blocks : le jeu (src/jeu.js, généré depuis le jeu web par tools/gen.py) tourne dans une WebView.
import { StatusBar } from "expo-status-bar";
import * as Haptics from "expo-haptics";
import { View } from "react-native";
import { WebView } from "react-native-webview";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";
import JEU from "./src/jeu";

// Les vibrations du jeu passent par le retour haptique de l'iPhone
const PONT = `window.__app=1;navigator.vibrate=function(p){try{window.ReactNativeWebView.postMessage(JSON.stringify({v:Array.isArray(p)?p.length:1}))}catch(e){}return true};true;`;

function Ecran() {
  const i = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: "#1d0f30", paddingTop: i.top }}>
      <StatusBar style="light" />
      <WebView
        originWhitelist={["*"]}
        source={{ html: JEU, baseUrl: "https://dailyblocks.app/" }}
        injectedJavaScriptBeforeContentLoaded={PONT}
        onMessage={(e) => {
          try {
            const d = JSON.parse(e.nativeEvent.data);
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
