// Un défi : présentation, jeu, résultat, puis défi suivant.
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { C, F, INFO, K, KEYS } from "../../lib/theme";
import { setScore, today, done } from "../../lib/store";
import { plan } from "../../lib/notif";
import { Btn } from "../../components/ui";
import { Calcul, Logique, Memoire, Mots } from "../../components/games";

const MOT = (n: number) => (n >= 90 ? "Impressionnant !" : n >= 70 ? "Très bien joué" : n >= 40 ? "Pas mal du tout" : "Demain sera meilleur");
export default function Jeu() {
  const { k } = useLocalSearchParams<{ k: K }>(); const key = (KEYS.includes(k as K) ? k : "l") as K;
  const ins = useSafeAreaInsets(); const [phase, setPhase] = useState<"intro" | "play" | "end">("intro"); const [sc, setSc] = useState(0); const [next, setNext] = useState<K | null>(null); const [rest, setRest] = useState(0);
  const day = today(); const col = C[key]; const info = INFO[key];
  const fin = async (n: number) => { setSc(n); const st = await setScore(key, n); const j = st.days[day] || {}; setNext(KEYS.find((x) => typeof j[x] !== "number") || null); setRest(KEYS.filter((x) => typeof j[x] !== "number").length); if (done(j)) plan(); setPhase("end"); };
  return (
    <View style={{ flex: 1, backgroundColor: phase === "intro" || phase === "end" ? col : C.bg, paddingTop: ins.top + 8, paddingBottom: ins.bottom + 16, paddingHorizontal: 20 }}>
      <View style={s.bar}>
        <Pressable accessibilityRole="button" accessibilityLabel="Fermer" onPress={() => router.back()} hitSlop={12} style={[s.close, phase === "play" && { backgroundColor: C.card }]}><Text style={[s.closeT, phase === "play" && { color: C.ink }]}>✕</Text></Pressable>
        <Text style={[s.barT, phase === "play" && { color: C.ink }]}>{info.nom}</Text>
        <View style={{ width: 40 }} />
      </View>
      {phase === "intro" && (
        <View style={s.center}>
          <Text style={s.emoji}>{info.emoji}</Text>
          <Text style={s.big}>{info.nom}</Text>
          <Text style={s.rule}>{info.regle}</Text>
          <View style={{ width: "100%", marginTop: 34 }}><Btn title="C'est parti" color="#fff" text={col} onPress={() => setPhase("play")} /></View>
        </View>
      )}
      {phase === "play" && (
        <View style={{ flex: 1, paddingTop: 18 }}>
          {key === "l" && <Logique day={day} fin={fin} />}
          {key === "m" && <Memoire day={day} fin={fin} />}
          {key === "c" && <Calcul day={day} fin={fin} />}
          {key === "w" && <Mots day={day} fin={fin} />}
        </View>
      )}
      {phase === "end" && (
        <View style={s.center}>
          <Text style={s.kick}>{MOT(sc)}</Text>
          <Text style={s.score}>{sc}<Text style={s.scoreU}>/100</Text></Text>
          <Text style={s.rule}>{next ? `Encore ${rest} défi${rest > 1 ? "s" : ""} pour finir la séance.` : "Séance terminée ! Votre score du jour vous attend."}</Text>
          <View style={{ width: "100%", marginTop: 34, gap: 12 }}>
            {next ? <Btn title={`Défi suivant : ${INFO[next].nom}`} color="#fff" text={col} onPress={() => router.replace({ pathname: "/jeu/[k]", params: { k: next } })} />
              : <Btn title="Voir mon score du jour" color="#fff" text={col} onPress={() => router.back()} />}
            {next && <Pressable onPress={() => router.back()} style={{ alignItems: "center", padding: 8 }}><Text style={s.later}>Plus tard</Text></Pressable>}
          </View>
        </View>
      )}
    </View>
  );
}
const s = StyleSheet.create({
  bar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  close: { width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center" },
  closeT: { color: "#fff", fontSize: 17, fontFamily: F.bold },
  barT: { fontFamily: F.semi, color: "#fff", fontSize: 16 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 6 },
  emoji: { fontSize: 64, marginBottom: 10 },
  big: { fontFamily: F.title, fontSize: 46, color: "#fff", letterSpacing: -1 },
  rule: { fontFamily: F.body, fontSize: 17, color: "rgba(255,255,255,0.9)", textAlign: "center", lineHeight: 25, marginTop: 12, maxWidth: 340 },
  kick: { fontFamily: F.semi, fontSize: 18, color: "rgba(255,255,255,0.9)" },
  score: { fontFamily: F.title, fontSize: 110, color: "#fff", letterSpacing: -3, lineHeight: 120 },
  scoreU: { fontFamily: F.semi, fontSize: 26, letterSpacing: 0 },
  later: { fontFamily: F.semi, color: "rgba(255,255,255,0.9)", fontSize: 16, textDecorationLine: "underline" },
});
