// Barre d'onglets en bas : Raccourcir, Mes liens, Compte.
import { Tabs } from "expo-router/tabs";
import { SymbolView } from "expo-symbols";
import { C } from "../../lib/theme";
import { t } from "../../lib/i18n";

const ic = (name: "link" | "chart.bar.fill" | "person.crop.circle.fill") => ({ color }: { color: import("react-native").ColorValue }) => <SymbolView name={name} tintColor={color} size={24} />;

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: C.texte, tabBarInactiveTintColor: C.faible,
      tabBarStyle: { backgroundColor: C.surface, borderTopColor: C.ligne, borderTopWidth: 1 },
      tabBarLabelStyle: { fontSize: 11, fontWeight: "700" },
      sceneStyle: { backgroundColor: C.fond },
    }}>
      <Tabs.Screen name="index" options={{ title: t.shorten, tabBarIcon: ic("link") }} />
      <Tabs.Screen name="liens" options={{ title: t.myLinks, tabBarIcon: ic("chart.bar.fill") }} />
      <Tabs.Screen name="compte" options={{ title: t.account, tabBarIcon: ic("person.crop.circle.fill") }} />
    </Tabs>
  );
}
