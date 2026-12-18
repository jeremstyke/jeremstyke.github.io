// Jours fériés et ponts de l'année.
import { useMemo, useState } from "react";
import { View, ScrollView, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useApp } from "../../lib/ctx";
import { T, Card } from "../../lib/ui";
import { C } from "../../lib/theme";
import { feries, ponts, today, court, diff, jourSemaine, ALSACE, parse } from "../../lib/dates";
export default function Feries() {
  const ins = useSafeAreaInsets(); const { dep } = useApp();
  const y0 = new Date().getFullYear(); const ys = [y0, y0 + 1, y0 + 2];
  const [y, setY] = useState(new Date().getMonth() === 11 && new Date().getDate() > 20 ? y0 + 1 : y0);
  const al = !!dep && ALSACE.includes(dep.c);
  const l = useMemo(() => feries(y, al), [y, al]); const p = useMemo(() => ponts(y, al), [y, al]);
  const t = today(); const prochain = l.find(f => f.d >= t);
  const we = (d: string) => { const w = parse(d).getDay(); return w === 0 || w === 6; };
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ paddingTop: ins.top + 12, paddingHorizontal: 18, paddingBottom: 40, gap: 14 }}>
      <T w="bold" style={{ fontSize: 28 }}>Jours fériés</T>
      {prochain && y === parse(prochain.d).getFullYear() ? (
        <View style={{ backgroundColor: C.blue, borderRadius: 20, padding: 18 }}>
          <T w="bold" style={{ color: "#fff", opacity: 0.9 }}>Prochain jour férié</T>
          <T w="bold" style={{ color: "#fff", fontSize: 24, marginTop: 4 }}>{prochain.n}</T>
          <T style={{ color: "#fff", opacity: 0.9, marginTop: 2 }}>{jourSemaine(prochain.d)} {court(prochain.d).split(" ").slice(1).join(" ")}, {diff(t, prochain.d) === 0 ? "aujourd'hui" : "dans " + diff(t, prochain.d) + " jour" + (diff(t, prochain.d) > 1 ? "s" : "")}</T>
        </View>
      ) : null}
      <View style={{ flexDirection: "row", backgroundColor: C.card, borderRadius: 14, padding: 4, borderWidth: 1, borderColor: C.line }}>
        {ys.map(a => (
          <Pressable key={a} onPress={() => setY(a)} style={{ flex: 1, backgroundColor: a === y ? C.blue : "transparent", borderRadius: 10, paddingVertical: 9, alignItems: "center" }}>
            <T w="bold" style={{ color: a === y ? "#fff" : C.soft }}>{a}</T>
          </Pressable>
        ))}
      </View>
      <Card style={{ paddingVertical: 4 }}>
        {l.map((f, i) => (
          <View key={f.d + f.n} style={{ flexDirection: "row", alignItems: "center", paddingVertical: 12, borderTopWidth: i ? 1 : 0, borderTopColor: C.line, opacity: f.d < t ? 0.45 : 1 }}>
            <View style={{ flex: 1 }}>
              <T w="bold" style={{ fontSize: 15.5 }}>{f.n}{f.am ? " (Alsace-Moselle)" : ""}</T>
              <T style={{ color: C.soft, fontSize: 13.5 }}>{court(f.d)}{we(f.d) ? " · tombe un week-end" : ""}</T>
            </View>
            {f.d >= t ? <T w="bold" style={{ color: C.blue, fontSize: 12.5 }}>J-{diff(t, f.d)}</T> : null}
          </View>
        ))}
      </Card>
      <T w="bold" style={{ fontSize: 20, marginTop: 6 }}>Les ponts de {y}</T>
      <Card style={{ paddingVertical: 4 }}>
        {p.length ? p.map((x, i) => (
          <View key={x.d} style={{ paddingVertical: 12, borderTopWidth: i ? 1 : 0, borderTopColor: C.line, opacity: x.d < t ? 0.45 : 1 }}>
            <T w="bold" style={{ fontSize: 15.5 }}>{x.f.n} : posez le {court(x.d)}</T>
            <T style={{ color: C.soft, fontSize: 13.5 }}>Un jour de congé pour 4 jours de repos.</T>
          </View>
        )) : <T style={{ color: C.soft, paddingVertical: 12 }}>Pas de pont cette année : aucun jour férié ne tombe un mardi ou un jeudi.</T>}
      </Card>
      <T style={{ color: C.mist, fontSize: 12, textAlign: "center" }}>Jours fériés légaux en France (Code du travail). En Alsace-Moselle, 2 jours en plus.</T>
    </ScrollView>
  );
}
