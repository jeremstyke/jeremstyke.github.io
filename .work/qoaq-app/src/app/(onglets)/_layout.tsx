import { Tabs } from "expo-router";
import { Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { C } from "../../lib/theme";

const icone = (e: string) => ({ focused }: { focused: boolean }) => <Text style={{ fontSize: 22, opacity: focused ? 1 : 0.55 }}>{e}</Text>;

export default function Onglets() {
  const h = useSafeAreaInsets().top;
  return (
    <View style={{ flex: 1 }}>
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: C.vert, tabBarInactiveTintColor: C.doux, tabBarLabelStyle: { fontWeight: "700" }, sceneStyle: { backgroundColor: C.fond } }}>
      <Tabs.Screen name="index" options={{ title: "Tirages", tabBarIcon: icone("🎁") }} />
      <Tabs.Screen name="repas" options={{ title: "Repas", tabBarIcon: icone("🍽️") }} />
      <Tabs.Screen name="idees" options={{ title: "Idées cadeaux", tabBarIcon: icone("✨") }} />
      <Tabs.Screen name="liste" options={{ title: "Mes envies", tabBarIcon: icone("💝") }} />
    </Tabs>
    {/* bandeau opaque sous l'heure et la batterie : le contenu ne passe plus dessous en défilant */}
    <View pointerEvents="none" style={{ position: "absolute", top: 0, left: 0, right: 0, height: h, backgroundColor: C.nuit }} />
    </View>
  );
}
