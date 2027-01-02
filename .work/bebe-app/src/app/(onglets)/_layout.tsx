import { Tabs } from "expo-router";
import { View } from "react-native";
import { BoutonAjout } from "../../composants/ajout";
import { IconeOnglet } from "../../composants/icones";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useStore } from "../../lib/store";
import { C, F } from "../../lib/theme";

export default function Onglets() {
  const garde = useStore((e) => e.profil?.moi.role === "garde");
  const icone = (nom: any) => ({ focused }: { focused: boolean }) => (
    <View style={{ width: 52, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center", backgroundColor: focused ? C.violetPale : "transparent" }}><IconeOnglet nom={nom} /></View>
  );
  const ins = useSafeAreaInsets();
  return (
    <View style={{ flex: 1 }}>
    <Tabs screenOptions={{
      headerShown: false, tabBarActiveTintColor: C.violet, tabBarInactiveTintColor: C.doux,
      tabBarLabelStyle: { fontFamily: F.gras, fontSize: 12 },
      tabBarStyle: garde ? { display: "none" } : { backgroundColor: C.blanc, borderTopWidth: 0, borderTopLeftRadius: 26, borderTopRightRadius: 26, height: 88, paddingTop: 8, position: "absolute", shadowColor: "#26244A", shadowOpacity: 0.07, shadowRadius: 14, elevation: 8 },
    }}>
      <Tabs.Screen name="index" options={{ title: "Accueil", tabBarIcon: icone("accueil") }} />
      <Tabs.Screen name="stats" options={{ title: "Stats", tabBarIcon: icone("stats"), href: garde ? null : undefined }} />
      <Tabs.Screen name="sante" options={{ title: "Santé", tabBarIcon: icone("sante"), href: garde ? null : undefined }} />
      <Tabs.Screen name="guides" options={{ title: "Guides", tabBarIcon: icone("guides"), href: garde ? null : undefined }} />
      <Tabs.Screen name="famille" options={{ title: "Famille", tabBarIcon: icone("famille"), href: garde ? null : undefined }} />
    </Tabs>
    <BoutonAjout bas={garde ? ins.bottom + 20 : 100} />
    </View>
  );
}
