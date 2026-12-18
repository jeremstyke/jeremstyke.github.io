// Accueil : les 10 mini-jeux en cartes colorées en relief, et la progression sur 10.
import { router } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { JEUX } from "../jeux/liste";
import { L } from "../lib/i18n";
import { useScores } from "../lib/scores";
import { C, COULEUR_JEU, F } from "../lib/theme";

export default function Accueil() {
  const ins = useSafeAreaInsets();
  const score = useScores();
  const reussis = JEUX.filter((j) => score(j.id).reussites > 0).length;
  const essais = JEUX.reduce((n, j) => n + score(j.id).essais, 0);
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.fond }} contentContainerStyle={{ paddingTop: ins.top + 18, paddingBottom: ins.bottom + 30, paddingHorizontal: 16 }}>
      <View style={{ alignItems: "center", marginBottom: 18 }}>
        <Text style={{ fontFamily: F.titre, fontSize: 54, color: C.jaune, letterSpacing: 1, transform: [{ rotate: "-3deg" }], textShadowColor: C.corail, textShadowOffset: { width: 4, height: 4 }, textShadowRadius: 0 }}>IMPOSSIBLE</Text>
        <Text style={{ fontFamily: F.texte, fontSize: 16, color: C.texte2, marginTop: 6, textAlign: "center" }}>{L("10 mini-jeux. Presque personne ne les finit tous.", "10 mini-games. Almost nobody beats them all.")}</Text>
      </View>

      <View style={{ backgroundColor: C.carte, borderRadius: 22, padding: 16, marginBottom: 18 }}>
        <View style={{ flexDirection: "row", alignItems: "baseline", justifyContent: "space-between" }}>
          <Text style={{ fontFamily: F.titre, fontSize: 30, color: C.texte }}>{reussis}<Text style={{ color: C.texte2, fontSize: 20 }}> / 10</Text></Text>
          <Text style={{ fontFamily: F.texte, fontSize: 14, color: C.texte2 }}>{essais} {L(essais > 1 ? "essais au total" : "essai au total", essais === 1 ? "try in total" : "tries in total")}</Text>
        </View>
        <View style={{ flexDirection: "row", gap: 5, marginTop: 12 }}>
          {JEUX.map((j) => <View key={j.id} style={{ flex: 1, height: 10, borderRadius: 5, backgroundColor: score(j.id).reussites ? COULEUR_JEU[j.id][0] : C.carte2 }} />)}
        </View>
        <Text style={{ fontFamily: F.gras, fontSize: 14, color: reussis === 10 ? C.jaune : C.texte2, marginTop: 10 }}>
          {reussis === 0 ? L("Aucun jeu réussi. Normal.", "No game beaten. That's normal.") : reussis === 10 ? L("Légende absolue.", "Absolute legend.") : L("Continue, tu es meilleur que la plupart.", "Keep going, you're better than most.")}
        </Text>
      </View>

      <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 14 }}>
        {JEUX.map((j) => {
          const s = score(j.id), ok = s.reussites > 0;
          const [fond, socle, txt] = COULEUR_JEU[j.id];
          return (
            <Pressable key={j.id} accessibilityRole="button" accessibilityLabel={j.titre} onPress={() => router.push({ pathname: "/jeu/[id]", params: { id: j.id } })}
              style={{ width: "48%", borderRadius: 22, backgroundColor: socle, paddingBottom: 6 }}>
              {({ pressed }) => (
                <View style={{ borderRadius: 22, backgroundColor: fond, padding: 14, minHeight: 168, transform: [{ translateY: pressed ? 4 : 0 }] }}>
                  <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <View style={{ width: 52, height: 52, borderRadius: 16, backgroundColor: "rgba(255,255,255,0.45)", alignItems: "center", justifyContent: "center" }}>
                      <Text style={{ fontSize: 28 }}>{j.icone}</Text>
                    </View>
                    <Text style={{ fontFamily: F.titre, fontSize: 26, color: txt, opacity: 0.35 }}>{String(j.num).padStart(2, "0")}</Text>
                  </View>
                  <Text style={{ fontFamily: F.titre, fontSize: 21, color: txt, marginTop: 10, lineHeight: 24 }}>{j.titre}</Text>
                  <View style={{ marginTop: "auto", paddingTop: 10, flexDirection: "row" }}>
                    <Text style={{ fontFamily: F.gras, fontSize: 12, color: ok ? "#ffffff" : txt, backgroundColor: ok ? C.noir : "rgba(0,0,0,0.12)", paddingHorizontal: 9, paddingVertical: 4, borderRadius: 999, overflow: "hidden" }}>
                      {ok ? L(`✓ En ${s.premiereReussite} essais`, `✓ In ${s.premiereReussite} tries`) : s.essais ? L(`${s.essais} essais`, `${s.essais} tries`) : L("Jamais tenté", "Never tried")}
                    </Text>
                  </View>
                </View>
              )}
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}
