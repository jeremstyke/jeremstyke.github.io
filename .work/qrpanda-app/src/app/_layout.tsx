import { t } from "../lib/i18n";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { View } from "react-native";
import { SafeAreaInsetsContext, useSafeAreaInsets } from "react-native-safe-area-context";
import { BannierePub, useBanniereVisible } from "../lib/pub";
import { C } from "../lib/theme";

export default function Racine() {
  const ins = useSafeAreaInsets();
  const ban = useBanniereVisible();
  return (
    <View style={{ flex: 1, backgroundColor: C.blanc }}>
      <StatusBar style="dark" />
      {/* Quand la bannière est affichée, elle prend la marge du bas de l'écran : la barre d'onglets se colle dessus */}
      <SafeAreaInsetsContext.Provider value={ban ? { ...ins, bottom: 0 } : ins}>
        <Stack screenOptions={{ headerTintColor: C.bleu, headerStyle: { backgroundColor: C.blanc }, headerTitleStyle: { color: C.encre, fontWeight: "800" }, contentStyle: { backgroundColor: C.fond } }}>
          <Stack.Screen name="(onglets)" options={{ headerShown: false }} />
          <Stack.Screen name="creer" options={{ title: "", headerBackTitle: t("retour") }} />
          <Stack.Screen name="code/[id]" options={{ title: "" }} />
          <Stack.Screen name="dynamique" options={{ title: "", headerBackTitle: t("retour") }} />
          <Stack.Screen name="compte" options={{ title: "", headerBackTitle: t("retour") }} />
        </Stack>
      </SafeAreaInsetsContext.Provider>
      <BannierePub />
    </View>
  );
}
