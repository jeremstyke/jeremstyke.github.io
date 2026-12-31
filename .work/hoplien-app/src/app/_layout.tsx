import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { C } from "../lib/theme";
import { t } from "../lib/i18n";

export default function Layout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerStyle: { backgroundColor: C.bleu }, headerTintColor: C.blanc, headerTitleStyle: { fontWeight: "800" }, contentStyle: { backgroundColor: C.ciel }, headerShadowVisible: false, headerBackTitle: "" }}>
        <Stack.Screen name="index" options={{ title: "Hoplien" }} />
        <Stack.Screen name="connexion" options={{ title: t.login, presentation: "modal" }} />
        <Stack.Screen name="lien/[code]" options={{ title: "" }} />
        <Stack.Screen name="compte" options={{ title: t.account }} />
      </Stack>
    </>
  );
}
