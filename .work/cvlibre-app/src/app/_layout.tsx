import { router, Stack } from "expo-router";
import { L, EN, PAYS, PAGE } from "../lib/i18n";
import * as Notifications from "expo-notifications";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useEffect } from "react";
import { Platform, View } from "react-native";
import { BannierePub } from "../lib/pub";
import { appliquerTheme, C } from "../lib/theme";
import { ProProvider } from "../lib/pro";
import { stat } from "../lib/stats";
import { verifierAlerte } from "../lib/alerte";


export default function Layout() {
  // Mode sombre (1.3) : on suit le réglage de l'iPhone, avant de dessiner les écrans.
  // 17 déc 2026 (Jeremy) : mode sombre retiré, l'appli reste toujours en clair. Pour le remettre : appliquerTheme(useColorScheme()) et userInterfaceStyle "automatic".
  const schema = "light";
  appliquerTheme(schema);
  // Toucher la notification de relance ouvre « Mes candidatures ».
  useEffect(() => { stat("app_open"); if (Platform.OS !== "web") verifierAlerte().catch(() => {}); }, []);
  const derniere = Platform.OS === "web" ? null : Notifications.useLastNotificationResponse();
  useEffect(() => {
    const url = derniere?.notification.request.content.data?.url;
    if (typeof url === "string" && url === "/candidatures") router.push("/candidatures");
    if (typeof url === "string" && url === "/offres") {
      const d: any = derniere?.notification.request.content.data || {};
      stat(d.q || d.ville ? "alerte_push_ouverte" : "alerte_offres_ouverte");
      router.push({ pathname: "/offres", params: d.q || d.ville ? { q: String(d.q || ""), ville: String(d.ville || ""), auto: String(Date.now()) } : { auto: String(Date.now()) } });
    }
  }, [derniere]);
  return (
    <SafeAreaProvider>
      <ProProvider>
      <StatusBar style="dark" />
      <View style={{ flex: 1, backgroundColor: C.fond }}>
      {/* iPad (1.3) : l'appli reste en colonne centrée, largeur max 760, pour garder des lignes lisibles. */}
      <View style={{ flex: 1, width: "100%", maxWidth: 760, alignSelf: "center" }}>
      <Stack screenOptions={{ headerStyle: { backgroundColor: C.fond }, headerShadowVisible: false, headerTintColor: C.bleu, headerTitleStyle: { color: C.encre, fontWeight: "800" }, contentStyle: { backgroundColor: C.fond }, headerBackButtonDisplayMode: "minimal" }}>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="cv" options={{ title: L("Mon CV", "My resume") }} />
        <Stack.Screen name="apercu" options={{ title: L("Aperçu", "Preview") }} />
        <Stack.Screen name="lettre" options={{ title: L("Lettre de motivation", "Cover letter") }} />
        <Stack.Screen name="offres" options={{ title: L("Offres d'emploi", "Jobs") }} />
        <Stack.Screen name="candidatures" options={{ title: L("Mes candidatures", "My applications") }} />
        <Stack.Screen name="connexion" options={{ title: L("Mon compte", "My account") }} />
        <Stack.Screen name="compte" options={{ title: L("Mes CV et lettres", "My resumes and letters") }} />
        <Stack.Screen name="conseils" options={{ title: L("Conseils et guides", "Tips and guides") }} />
        <Stack.Screen name="entretien" options={{ title: L("Entraînement à l'entretien", "Interview practice") }} />
      </Stack>
      </View>
      <BannierePub />
      </View>
      </ProProvider>
    </SafeAreaProvider>
  );
}
