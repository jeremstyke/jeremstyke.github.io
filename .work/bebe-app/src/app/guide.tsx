// Lecture d'un guide. Interstitiel au plus une fois par heure à l'ouverture (règle validée par Jeremy).
import { Stack, useLocalSearchParams } from "expo-router";
import { useEffect } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { T } from "../composants/ui";
import { guideParId, useGuides } from "../lib/guides";
import { interstitielGuide } from "../lib/pub";
import { C } from "../lib/theme";

export default function LireGuide() {
  const { id } = useLocalSearchParams<{ id: string }>();
  useGuides();
  const g = guideParId(String(id));
  const ins = useSafeAreaInsets();
  useEffect(() => { interstitielGuide(); }, []);
  if (!g) return <View style={{ flex: 1, backgroundColor: C.fond, padding: 24 }}><T>Ce guide n'existe plus.</T></View>;
  return (
    <ScrollView style={{ backgroundColor: C.fond }} contentContainerStyle={{ padding: 22, paddingBottom: ins.bottom + 40 }}>
      <Stack.Screen options={{ title: "" }} />
      <T style={{ fontSize: 44 }}>{g.emoji}</T>
      <T f="titre" style={{ fontSize: 28, marginTop: 6 }}>{g.titre}</T>
      <T style={{ color: C.doux, fontSize: 16, marginTop: 6, marginBottom: 10 }}>{g.resume}</T>
      {g.blocs.map((b, i) => {
        const [type, ...txt] = b;
        if (type === "h") return <T key={i} f="titre" style={{ fontSize: 20, marginTop: 18, marginBottom: 6 }}>{txt[0]}</T>;
        if (type === "l") return (
          <View key={i} style={{ backgroundColor: C.blanc, borderRadius: 18, padding: 14, gap: 8 }}>
            {txt.map((x, j) => <View key={j} style={{ flexDirection: "row", gap: 10 }}><T style={{ color: C.violet, fontSize: 16 }}>•</T><T style={{ flex: 1, fontSize: 16, lineHeight: 23 }}>{x}</T></View>)}
          </View>
        );
        return <T key={i} style={{ fontSize: 16, lineHeight: 24, marginTop: 8 }}>{txt[0]}</T>;
      })}
      <T style={{ color: C.doux, fontSize: 12, marginTop: 24 }}>Repères généraux, qui ne remplacent pas l'avis d'un médecin. En cas d'urgence, appelle le 15.</T>
    </ScrollView>
  );
}
