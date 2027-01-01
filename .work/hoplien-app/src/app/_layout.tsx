import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { C } from "../lib/theme";
import { t } from "../lib/i18n";

export default function Layout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerStyle: { backgroundColor: C.fond }, headerTintColor: C.texte, headerTitleStyle: { fontWeight: "700" }, contentStyle: { backgroundColor: C.fond }, headerShadowVisible: false, headerBackTitle: "" }}>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="connexion" options={{ title: "", presentation: "modal", headerStyle: { backgroundColor: C.fond } }} />
        <Stack.Screen name="lien/[code]" options={{ title: "" }} />
        <Stack.Screen name="compte" options={{ title: t.account }} />
      </Stack>
    </>
  );
}
