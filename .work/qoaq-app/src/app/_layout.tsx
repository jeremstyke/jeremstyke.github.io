import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { View } from "react-native";
import { C } from "../lib/theme";
import { Banniere } from "../lib/pub";

export default function Racine() {
  return (
    <View style={{ flex: 1, backgroundColor: C.fond }}>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerTintColor: C.or, headerStyle: { backgroundColor: C.nuit }, headerShadowVisible: false, headerTitleStyle: { color: C.blanc, fontWeight: "800" }, contentStyle: { backgroundColor: C.fond }, headerBackTitle: "Retour" }}>
        <Stack.Screen name="(onglets)" options={{ headerShown: false }} />
        <Stack.Screen name="nouveau" options={{ title: "Nouveau tirage" }} />
        <Stack.Screen name="tirage/[id]" options={{ title: "Mon tirage" }} />
        <Stack.Screen name="resultat" options={{ title: "Mon tirage au sort" }} />
        <Stack.Screen name="voir-liste" options={{ title: "Liste d'envies" }} />
      </Stack>
      <Banniere />
    </View>
  );
}
