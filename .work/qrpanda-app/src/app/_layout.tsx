import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { C } from "../lib/theme";
import { useEffect } from "react";
import { demarrerPubs } from "../lib/pubs";

export default function Racine() {
  // Pubs : consentement (UMP), demande Apple de suivi (ATT), puis démarrage.
  useEffect(() => { const t = setTimeout(demarrerPubs, 800); return () => clearTimeout(t); }, []);
  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerTintColor: C.bleu, headerStyle: { backgroundColor: C.blanc }, headerTitleStyle: { color: C.encre, fontWeight: "800" }, contentStyle: { backgroundColor: C.fond } }}>
        <Stack.Screen name="(onglets)" options={{ headerShown: false }} />
        <Stack.Screen name="creer" options={{ title: "", headerBackTitle: "Retour" }} />
        <Stack.Screen name="code/[id]" options={{ title: "" }} />
        <Stack.Screen name="dyn/[id]" options={{ title: "" }} />
        <Stack.Screen name="dyn/compte" options={{ title: "Mon compte" }} />
      </Stack>
    </>
  );
}
