import { Fredoka_600SemiBold } from "@expo-google-fonts/fredoka";
import { Nunito_600SemiBold, Nunito_700Bold, Nunito_800ExtraBold } from "@expo-google-fonts/nunito";
import { useFonts } from "expo-font";
import { Redirect, Stack, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { calculerNuit, charger, useStore } from "../lib/store";
import { appliquerTheme, C, F } from "../lib/theme";

export default function Racine() {
  const [polices] = useFonts({ Fredoka_600SemiBold, Nunito_600SemiBold, Nunito_700Bold, Nunito_800ExtraBold });
  const pret = useStore((e) => e.pret);
  const profil = useStore((e) => e.profil);
  const seg = useSegments();
  useEffect(() => { charger(); }, []);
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
      </Stack>
    </View>
  );
}
