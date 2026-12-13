import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useEffect } from "react";
import { demarrerSync } from "../lib/sync";
import { C } from "../lib/theme";
import { ProProvider, usePro } from "../lib/pro";
import { demarrerPubs } from "../lib/pubs";

// Pubs : seulement sans CVLibre+, une fois le statut CVLibre+ lu sur le téléphone.
function Pubs() {
  const { pro, charge } = usePro();
  useEffect(() => { if (charge && !pro) { const t = setTimeout(demarrerPubs, 800); return () => clearTimeout(t); } }, [charge, pro]);
  return null;
}

export default function Layout() {
  useEffect(() => { demarrerSync(); }, []);
  return (
    <SafeAreaProvider>
      <ProProvider>
      <Pubs />
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerStyle: { backgroundColor: C.fond }, headerShadowVisible: false, headerTintColor: C.bleu, headerTitleStyle: { color: C.encre, fontWeight: "800" }, contentStyle: { backgroundColor: C.fond }, headerBackButtonDisplayMode: "minimal" }}>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="cv" options={{ title: "Mon CV" }} />
        <Stack.Screen name="apercu" options={{ title: "Aperçu" }} />
        <Stack.Screen name="lettre" options={{ title: "Lettre de motivation" }} />
        <Stack.Screen name="compte" options={{ title: "Mes CV et lettres" }} />
        <Stack.Screen name="pro" options={{ title: "CVLibre+" }} />
      </Stack>
      </ProProvider>
    </SafeAreaProvider>
  );
}
