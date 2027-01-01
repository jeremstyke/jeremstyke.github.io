import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { C } from "../lib/theme";

export default function Layout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerStyle: { backgroundColor: C.fond }, headerTintColor: C.texte, headerTitleStyle: { fontWeight: "700" }, contentStyle: { backgroundColor: C.fond }, headerShadowVisible: false, headerBackTitle: "" }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="connexion" options={{ title: "", presentation: "modal" }} />
        <Stack.Screen name="lien/[code]" options={{ title: "" }} />
      </Stack>
    </>
  );
}
