// Aujourd'hui : la séance du jour (4 défis), la série et le partage du score.
import { useEffect, useRef } from "react";
import { Animated, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { C, F, INFO, K, KEYS } from "../../lib/theme";
import { useStore } from "../../lib/useStore";
import { done, streak, today, total } from "../../lib/store";
import { Btn, Card, Flame, Ring } from "../../components/ui";
import { partager } from "../../lib/share";
import { ask } from "../../lib/notif";

const PHRASES = ["Quatre défis, cinq minutes. Votre tête s'en souviendra.", "Pas d'IA ici : c'est vous qui réfléchissez.", "Un petit effort chaque jour vaut mieux qu'un gros de temps en temps.", "Logique, mémoire, calcul, mots : votre gym du jour."];

export default function Today() {
  const st = useStore(); const ins = useSafeAreaInsets();
  const pop = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.spring(pop, { toValue: 1, useNativeDriver: true, friction: 7 }).start(); }, []);
  if (!st) return null;
  const j = st.days[today()] || {}; const fini = done(j); const serie = streak(st);
  const next = KEYS.find((k) => typeof j[k] !== "number");
  const n = KEYS.filter((k) => typeof j[k] === "number").length;
  const date = new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
  const phrase = PHRASES[new Date().getDate() % PHRASES.length];
  return (
    <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ paddingTop: ins.top + 14, paddingHorizontal: 20, paddingBottom: 40 }}>
      <View style={s.top}>
        <View>
          <Text style={s.date}>{date.charAt(0).toUpperCase() + date.slice(1)}</Text>
          <Text style={s.logo}>Réflexion<Text style={{ color: C.flame }}>.</Text></Text>
        </View>
        <View style={s.streak}><Flame size={20} color={serie ? C.flame : C.mist} /><Text style={[s.streakN, !serie && { color: C.mist }]}>{serie}</Text></View>
      </View>

      <Animated.View style={{ transform: [{ scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1] }) }], opacity: pop }}>
        <View style={s.hero}>
          <View style={{ flex: 1, paddingRight: 12 }}>
            <Text style={s.heroK}>{fini ? "Séance terminée" : n ? "Séance en cours" : "Séance du jour"}</Text>
            <Text style={s.heroT}>{fini ? `${total(j)}` : `${n}/4`}<Text style={s.heroU}>{fini ? " /400" : " défis"}</Text></Text>
            <Text style={s.heroS}>{fini ? "Revenez demain pour de nouveaux défis." : phrase}</Text>
          </View>
          <View>
            <Ring size={112} parts={KEYS.map((k) => ({ color: C[k], on: typeof j[k] === "number" }))} />
            <Text style={s.ringT}>{fini ? "✓" : `${n * 25}%`}</Text>
          </View>
        </View>
      </Animated.View>

      <View style={{ gap: 12, marginTop: 18 }}>
        {KEYS.map((k: K) => {
          const v = j[k]; const fait = typeof v === "number";
          return (
            <Pressable key={k} accessibilityRole="button" disabled={fait} onPress={() => router.push({ pathname: "/jeu/[k]", params: { k } })} style={({ pressed }) => [pressed && { opacity: 0.85 }]}>
              <Card style={s.row}>
                <View style={[s.chip, { backgroundColor: C[k] }]}><Text style={s.chipE}>{INFO[k].emoji}</Text></View>
                <View style={{ flex: 1 }}>
                  <Text style={s.rowT}>{INFO[k].nom}</Text>
                  <Text style={s.rowS}>{INFO[k].court}</Text>
                </View>
                {fait ? <View style={[s.score, { backgroundColor: C[k] + "1A" }]}><Text style={[s.scoreT, { color: C[k] }]}>{v}</Text></View> : <Text style={s.go}>›</Text>}
              </Card>
            </Pressable>
          );
        })}
      </View>

      <View style={{ marginTop: 22, gap: 12 }}>
        {!fini && next && <Btn title={n ? "Continuer la séance" : "Commencer la séance"} onPress={() => router.push({ pathname: "/jeu/[k]", params: { k: next } })} />}
        {fini && <Btn title="Partager mon score" color={C.flame} onPress={() => partager(j, serie)} />}
        {fini && !st.asked && (
          <Card style={{ marginTop: 6 }}>
            <Text style={s.noteT}>Un rappel chaque soir ?</Text>
            <Text style={s.noteS}>On vous prévient à {st.hour} h si vous n'avez pas encore fait votre séance. Rien d'autre.</Text>
            <View style={{ marginTop: 14 }}><Btn title="Activer le rappel" color={C.l} onPress={() => { ask(); }} /></View>
          </Card>
        )}
      </View>
    </ScrollView>
  );
}
const s = StyleSheet.create({
  top: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 18 },
  date: { fontFamily: F.semi, color: C.soft, fontSize: 14 },
  logo: { fontFamily: F.title, color: C.ink, fontSize: 38, letterSpacing: -0.8, marginTop: 2 },
  streak: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: C.card, paddingHorizontal: 14, height: 42, borderRadius: 21, marginBottom: 6 },
  streakN: { fontFamily: F.bold, fontSize: 18, color: C.ink },
  hero: { backgroundColor: C.night, borderRadius: 28, padding: 22, flexDirection: "row", alignItems: "center", overflow: "hidden" },
  heroK: { fontFamily: F.semi, color: C.gold, fontSize: 14 },
  heroT: { fontFamily: F.title, color: "#fff", fontSize: 54, letterSpacing: -1, marginTop: 4 },
  heroU: { fontFamily: F.semi, fontSize: 18, color: "#B8BEE0", letterSpacing: 0 },
  heroS: { fontFamily: F.body, color: "#C9CEEA", fontSize: 14.5, lineHeight: 20, marginTop: 6 },
  ringT: { position: "absolute", width: 112, top: 42, textAlign: "center", fontFamily: F.bold, fontSize: 20, color: "#fff" },
  row: { flexDirection: "row", alignItems: "center", gap: 14, paddingVertical: 16 },
  chip: { width: 48, height: 48, borderRadius: 15, alignItems: "center", justifyContent: "center" },
  chipE: { fontSize: 23 },
  rowT: { fontFamily: F.title, fontSize: 19, color: C.ink },
  rowS: { fontFamily: F.body, fontSize: 13.5, color: C.soft, marginTop: 2 },
  score: { minWidth: 52, height: 36, borderRadius: 12, alignItems: "center", justifyContent: "center", paddingHorizontal: 8 },
  scoreT: { fontFamily: F.bold, fontSize: 17 },
  go: { fontFamily: F.bold, fontSize: 30, color: C.mist, marginTop: -4 },
  noteT: { fontFamily: F.title, fontSize: 19, color: C.ink },
  noteS: { fontFamily: F.body, fontSize: 14, color: C.soft, marginTop: 4, lineHeight: 20 },
});
