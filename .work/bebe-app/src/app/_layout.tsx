import { Fredoka_600SemiBold } from "@expo-google-fonts/fredoka";
import { Nunito_600SemiBold, Nunito_700Bold, Nunito_800ExtraBold } from "@expo-google-fonts/nunito";
import { useFonts } from "expo-font";
import { Redirect, router, Stack, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { ActivityIndicator, Platform, View } from "react-native";
import * as Notifications from "expo-notifications";
import { chargerRappels, replanifierBientot } from "../lib/rappels";
import { majWidget } from "../lib/widget";
import { majActivite } from "../lib/activite";
import { AnnonceSucces } from "../composants/succes";
import { calculerNuit, charger, useStore } from "../lib/store";
import { appliquerTheme, C, F } from "../lib/theme";

export default function Racine() {
  const [polices] = useFonts({ Fredoka_600SemiBold, Nunito_600SemiBold, Nunito_700Bold, Nunito_800ExtraBold });
  const pret = useStore((e) => e.pret);
  const profil = useStore((e) => e.profil);
  const seg = useSegments();
  useEffect(() => { charger(); chargerRappels(); }, []);
  // Rappels : recalculés à chaque nouvelle note (la sienne ou celle de l'autre parent)
  const events = useStore((e) => e.events);
  const chrono = useStore((e) => e.chrono);
  useEffect(() => { if (pret) { replanifierBientot(); majWidget(); } }, [events, pret]);
  useEffect(() => { if (pret) majActivite(); }, [events, chrono, pret]);
  useEffect(() => {
    if (Platform.OS === "web") return;
    const s = Notifications.addNotificationResponseReceivedListener((r) => { const d: any = r.notification.request.content.data || {}; if (d.k === "bib") router.push("/noter?k=bib"); else if (d.k === "photo") router.push("/souvenir?notif=1"); });
    return () => s.remove();
  }, []);
  const [, tic] = useState(0);
  useEffect(() => { const t = setInterval(() => tic((n) => n + 1), 60000); return () => clearInterval(t); }, []);
  const nuit = useStore(calculerNuit);
  appliquerTheme(nuit); // toute l'appli passe en couleurs de nuit (re-montée avec la clé ci-dessous)
  if (!polices || !pret) return <View style={{ flex: 1, backgroundColor: C.fond, alignItems: "center", justifyContent: "center" }}><ActivityIndicator color={C.violet} /></View>;
  const libre = seg[0] === "bienvenue" || seg[0] === "rejoindre" || seg[0] === "confidentialite";
  if (!profil && !libre) return <Redirect href="/bienvenue" />;
  return (
    <View key={nuit ? "nuit" : "jour"} style={{ flex: 1, backgroundColor: C.fond }}>
      <StatusBar style={nuit ? "light" : "dark"} />
      <Stack screenOptions={{ headerShadowVisible: false, headerStyle: { backgroundColor: C.fond }, headerTintColor: C.violet, headerTitleStyle: { fontFamily: F.titre, color: C.encre }, contentStyle: { backgroundColor: C.fond }, headerBackTitle: "Retour" }}>
        <Stack.Screen name="(onglets)" options={{ headerShown: false }} />
        <Stack.Screen name="bienvenue" options={{ headerShown: false }} />
        <Stack.Screen name="rejoindre" options={{ title: "Rejoindre" }} />
        <Stack.Screen name="noter" options={{ presentation: "modal", title: "" }} />
        <Stack.Screen name="guide" options={{ title: "" }} />
        <Stack.Screen name="confidentialite" options={{ title: "Confidentialité" }} />
        <Stack.Screen name="succes" options={{ title: "Succès" }} />
        <Stack.Screen name="livre" options={{ title: "Le livre de bébé" }} />
        <Stack.Screen name="souvenir" options={{ presentation: "modal", title: "" }} />
        <Stack.Screen name="compte" options={{ presentation: "modal", title: "" }} />
        <Stack.Screen name="photo" options={{ presentation: "fullScreenModal", headerShown: false }} />
      </Stack>
      {profil && <AnnonceSucces />}
    </View>
  );
}
