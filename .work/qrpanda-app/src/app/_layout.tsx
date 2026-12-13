import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { C } from "../lib/theme";

export default function Racine() {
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
