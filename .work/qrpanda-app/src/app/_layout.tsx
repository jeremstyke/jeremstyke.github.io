import { t } from "../lib/i18n";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { C } from "../lib/theme";

export default function Racine() {
  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerTintColor: C.bleu, headerStyle: { backgroundColor: C.blanc }, headerTitleStyle: { color: C.encre, fontWeight: "800" }, contentStyle: { backgroundColor: C.fond } }}>
        <Stack.Screen name="(onglets)" options={{ headerShown: false }} />
        <Stack.Screen name="creer" options={{ title: "", headerBackTitle: t("retour") }} />
        <Stack.Screen name="code/[id]" options={{ title: "" }} />
      </Stack>
    </>
  );
}
