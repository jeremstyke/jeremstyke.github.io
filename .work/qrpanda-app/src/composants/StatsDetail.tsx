import React from "react";
import { View, Text } from "react-native";
import { C } from "../lib/theme";
import { L } from "../lib/dyn";

// Statistiques détaillées : 30 derniers jours, appareils, pays (fuseau horaire)
export default function StatsDetail({ st }: { st: any }) {
  const m: Record<string, number> = {}; (st.jours || []).forEach((x: any) => { m[x.day] = x.n; });
  const jours: [string, number][] = []; let max = 1;
  for (let i = 29; i >= 0; i--) { const d = new Date(Date.now() - i * 864e5).toISOString().slice(0, 10); const n = m[d] || 0; jours.push([d, n]); if (n > max) max = n; }
  const top = (o: Record<string, number>) => Object.keys(o || {}).sort((a, b) => o[b] - o[a]).slice(0, 5);
  const OS: Record<string, string> = { iphone: "iPhone", android: "Android", windows: "Windows", mac: "Mac", linux: "Linux", autre: L("Autre", "Other") };
  const os = st.det?.os || {}, tz = st.det?.tz || {};
  const tot = (o: Record<string, number>) => Object.values(o).reduce((a: number, b: any) => a + (b as number), 0) || 1;
  return (
    <View style={{ marginTop: 10 }}>
      <Text style={{ fontWeight: "800", color: C.encre, marginBottom: 6 }}>{L("30 derniers jours", "Last 30 days")}</Text>
      <View style={{ flexDirection: "row", alignItems: "flex-end", height: 60, gap: 2 }}>
        {jours.map(([d, n]) => <View key={d} style={{ flex: 1, height: Math.max(2, Math.round((n / max) * 60)), backgroundColor: n ? C.bleu : C.ligne, borderRadius: 2 }} />)}
      </View>
      {top(os).length ? <Text style={{ fontWeight: "800", color: C.encre, marginTop: 12 }}>{L("Appareils", "Devices")}</Text> : null}
      {top(os).map((k) => <Text key={k} style={{ color: C.doux, marginTop: 2 }}>{(OS[k] || k) + " : " + Math.round((os[k] / tot(os)) * 100) + " %"}</Text>)}
      {top(tz).length ? <Text style={{ fontWeight: "800", color: C.encre, marginTop: 12 }}>{L("Régions", "Regions")}</Text> : null}
      {top(tz).map((k) => <Text key={k} style={{ color: C.doux, marginTop: 2 }}>{k.split("/").pop()!.replace(/_/g, " ") + " : " + Math.round((tz[k] / tot(tz)) * 100) + " %"}</Text>)}
    </View>
  );
}
