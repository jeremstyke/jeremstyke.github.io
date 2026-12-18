import { Tabs } from "expo-router";
import { Text } from "react-native";
import { C } from "../../lib/theme";

const icone = (e: string) => ({ focused }: { focused: boolean }) => <Text style={{ fontSize: 22, opacity: focused ? 1 : 0.55 }}>{e}</Text>;

export default function Onglets() {
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: C.vert, tabBarInactiveTintColor: C.doux, tabBarLabelStyle: { fontWeight: "700" }, sceneStyle: { backgroundColor: C.fond } }}>
      <Tabs.Screen name="index" options={{ title: "Tirages", tabBarIcon: icone("🎁") }} />
      <Tabs.Screen name="repas" options={{ title: "Repas", tabBarIcon: icone("🍽️") }} />
      <Tabs.Screen name="idees" options={{ title: "Idées cadeaux", tabBarIcon: icone("✨") }} />
      <Tabs.Screen name="liste" options={{ title: "Ma liste", tabBarIcon: icone("📝") }} />
    </Tabs>
  );
}
