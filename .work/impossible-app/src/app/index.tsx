// Accueil : les 10 mini-jeux, avec ses essais et ses réussites.
import { router } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { JEUX } from "../jeux/liste";
import { L } from "../lib/i18n";
import { useScores } from "../lib/scores";
import { C } from "../lib/theme";

export default function Accueil() {
  const ins = useSafeAreaInsets();
  const score = useScores();
  const reussis = JEUX.filter((j) => score(j.id).reussites > 0).length;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.fond }} contentContainerStyle={{ paddingTop: ins.top + 20, paddingBottom: ins.bottom + 30, paddingHorizontal: 18 }}>
      <Text style={{ fontSize: 44, fontWeight: "900", color: C.jaune, letterSpacing: -1 }}>{L("Impossible", "Impossible")}</Text>
      <Text style={{ fontSize: 17, color: C.texte2, marginTop: 4, lineHeight: 23 }}>{L("10 mini-jeux. Presque personne ne les termine tous.", "10 mini-games. Almost nobody beats them all.")}</Text>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginTop: 16, backgroundColor: C.carte, borderRadius: 14, padding: 14 }}>
        <Text style={{ fontSize: 30, fontWeight: "900", color: C.texte }}>{reussis}/10</Text>
        <Text style={{ flex: 1, fontSize: 15, color: C.texte2, lineHeight: 20 }}>{reussis === 10 ? L("Vous êtes une légende.", "You are a legend.") : L("jeux réussis", "games beaten")}</Text>
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12, marginTop: 16 }}>
        {JEUX.map((j) => {
          const s = score(j.id), ok = s.reussites > 0;
          return (
            <Pressable key={j.id} accessibilityRole="button" accessibilityLabel={j.titre} onPress={() => router.push({ pathname: "/jeu/[id]", params: { id: j.id } })}
              style={({ pressed }) => ({ width: "47.5%", minHeight: 150, backgroundColor: ok ? "#1f4d3a" : C.carte, borderRadius: 18, padding: 14, borderWidth: 2, borderColor: ok ? C.vert : C.trait, opacity: pressed ? 0.8 : 1 })}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <Text style={{ fontSize: 30 }}>{j.icone}</Text>
                <Text style={{ fontSize: 14, fontWeight: "900", color: ok ? C.vert : C.texte2 }}>{ok ? "✓" : "#" + j.num}</Text>
              </View>
              <Text style={{ fontSize: 17, fontWeight: "800", color: C.texte, marginTop: 10, lineHeight: 21 }}>{j.titre}</Text>
              <Text style={{ fontSize: 13, color: C.texte2, marginTop: "auto", paddingTop: 8 }}>
                {s.essais ? (ok ? L(`Réussi en ${s.premiereReussite} essais`, `Beaten in ${s.premiereReussite} tries`) : L(`${s.essais} essais`, `${s.essais} tries`)) : L("Jamais tenté", "Never tried")}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}
