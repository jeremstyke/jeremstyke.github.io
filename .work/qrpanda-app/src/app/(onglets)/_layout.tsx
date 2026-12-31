import { Tabs } from "expo-router";
import { View } from "react-native";
import { Icone, I } from "../../composants/ui";
import { t, LANGUE } from "../../lib/i18n";
import { C } from "../../lib/theme";

export default function Onglets() {
  return (
    <View style={{ flex: 1 }}>
      <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: C.bleu, tabBarInactiveTintColor: C.doux, tabBarLabelStyle: { fontWeight: "700" }, tabBarStyle: { borderTopWidth: 0, shadowColor: "#0b1f5c", shadowOpacity: 0.08, shadowRadius: 12, elevation: 8 } }}>
        <Tabs.Screen name="index" options={{ title: t("creer"), tabBarIcon: ({ color }) => <Icone d={I.plus} c={String(color)} t={24} /> }} />
        <Tabs.Screen name="codes" options={{ title: t("mesCodes"), tabBarIcon: ({ color }) => <Icone d={I.qr} c={String(color)} t={24} /> }} />
        <Tabs.Screen name="stats" options={{ title: LANGUE === "fr" ? "Stats" : "Stats", tabBarIcon: ({ color }) => <Icone d={I.stats} c={String(color)} t={24} /> }} />
        <Tabs.Screen name="scanner" options={{ title: t("scanner"), tabBarIcon: ({ color }) => <Icone d={I.scan} c={String(color)} t={24} /> }} />
      </Tabs>
    </View>
  );
}
