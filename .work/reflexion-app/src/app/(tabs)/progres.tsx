// Progrès : série, record, moyenne par défi et les 14 derniers jours.
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { C, F, INFO, KEYS } from "../../lib/theme";
import { useStore } from "../../lib/useStore";
import { best, dayOffset, done, streak, total } from "../../lib/store";
import { Card, Flame } from "../../components/ui";

export default function Progres() {
  const st = useStore(); const ins = useSafeAreaInsets();
  if (!st) return null;
  const jours = Object.keys(st.days).filter((d) => done(st.days[d]));
  const moy = (k: (typeof KEYS)[number]) => { const v = Object.values(st.days).map((j) => j[k]).filter((x): x is number => typeof x === "number").slice(-14); return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : 0; };
  const sept = [...Array(7).keys()].map((i) => st.days[dayOffset(-i)]).filter(done);
  const indice = sept.length ? Math.round(sept.reduce((a, j) => a + total(j), 0) / sept.length / 4) : 0;
  const quinze = [...Array(14).keys()].reverse().map((i) => ({ d: dayOffset(-i), j: st.days[dayOffset(-i)] }));
  return (
    <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ paddingTop: ins.top + 14, paddingHorizontal: 20, paddingBottom: 40, gap: 14 }}>
      <Text style={s.h1}>Progrès</Text>
      <View style={s.row3}>
        <Card style={s.stat}><Flame size={22} /><Text style={s.statN}>{streak(st)}</Text><Text style={s.statL}>jours de suite</Text></Card>
        <Card style={s.stat}><Text style={s.statE}>🏆</Text><Text style={s.statN}>{best(st)}</Text><Text style={s.statL}>record</Text></Card>
        <Card style={s.stat}><Text style={s.statE}>📅</Text><Text style={s.statN}>{jours.length}</Text><Text style={s.statL}>séances</Text></Card>
      </View>
      <View style={s.hero}>
        <Text style={s.heroK}>Indice Réflexion · 7 derniers jours</Text>
        <Text style={s.heroN}>{indice}<Text style={s.heroU}>/100</Text></Text>
        <Text style={s.heroS}>{sept.length ? "La moyenne de vos séances complètes de la semaine." : "Terminez une séance pour voir votre indice."}</Text>
      </View>
      <Card>
        <Text style={s.h2}>Par défi</Text>
        {KEYS.map((k) => (
          <View key={k} style={{ marginTop: 14 }}>
            <View style={s.lbl}><Text style={s.lblT}>{INFO[k].emoji}  {INFO[k].nom}</Text><Text style={[s.lblV, { color: C[k] }]}>{moy(k)}</Text></View>
            <View style={s.track}><View style={[s.fill, { width: `${moy(k)}%`, backgroundColor: C[k] }]} /></View>
          </View>
        ))}
      </Card>
      <Card>
        <Text style={s.h2}>14 derniers jours</Text>
        <View style={s.chart}>
          {quinze.map(({ d, j }) => {
            const t = j ? total(j) : 0; const h = Math.max(4, (t / 400) * 120);
            return (
              <View key={d} style={s.col}>
                <View style={[s.bar, { height: h, backgroundColor: done(j) ? C.l : t ? C.l + "55" : C.line }]} />
                <Text style={s.colT}>{new Date(d + "T12:00:00").toLocaleDateString("fr-FR", { weekday: "narrow" })}</Text>
              </View>
            );
          })}
        </View>
      </Card>
    </ScrollView>
  );
}
const s = StyleSheet.create({
  h1: { fontFamily: F.title, fontSize: 38, color: C.ink, letterSpacing: -0.8 },
  h2: { fontFamily: F.title, fontSize: 20, color: C.ink },
  row3: { flexDirection: "row", gap: 10 },
  stat: { flex: 1, alignItems: "center", paddingVertical: 16, paddingHorizontal: 8 },
  statE: { fontSize: 20 }, statN: { fontFamily: F.title, fontSize: 30, color: C.ink, marginTop: 4 }, statL: { fontFamily: F.semi, fontSize: 12, color: C.soft },
  hero: { backgroundColor: C.night, borderRadius: 28, padding: 22 },
  heroK: { fontFamily: F.semi, color: C.gold, fontSize: 14 },
  heroN: { fontFamily: F.title, color: "#fff", fontSize: 60, letterSpacing: -1.5, marginTop: 2 },
  heroU: { fontFamily: F.semi, fontSize: 20, color: "#B8BEE0", letterSpacing: 0 },
  heroS: { fontFamily: F.body, color: "#C9CEEA", fontSize: 14, marginTop: 4 },
  lbl: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6 },
  lblT: { fontFamily: F.semi, fontSize: 15, color: C.ink }, lblV: { fontFamily: F.bold, fontSize: 15 },
  track: { height: 10, borderRadius: 5, backgroundColor: C.bg, overflow: "hidden" }, fill: { height: 10, borderRadius: 5 },
  chart: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", height: 150, marginTop: 14 },
  col: { alignItems: "center", gap: 6, flex: 1 }, bar: { width: 14, borderRadius: 7 }, colT: { fontFamily: F.semi, fontSize: 11, color: C.mist },
});
