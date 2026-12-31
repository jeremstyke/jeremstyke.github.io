// Un lien : le lien court à copier ou partager, ses clics (total, aujourd'hui, 7 jours, 30 derniers jours) et la suppression.
import { useState } from "react";
import { Alert, Linking, Pressable, ScrollView, Share, StyleSheet, Text, View } from "react-native";
import { Stack, router, useLocalSearchParams } from "expo-router";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import { memo, supprimer } from "../../lib/api";
import { t, LOCALE } from "../../lib/i18n";
import { C, SITE } from "../../lib/theme";
import { court, jours, quand } from "../../lib/util";

export default function LienPage() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const l = memo.liens.find((x) => x.code === code);
  const [copied, setCopied] = useState(false);
  if (!l) return <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}><Text style={{ color: C.gris }}>…</Text></View>;
  const full = SITE + "/" + l.code;
  const d = jours(l.jours), max = Math.max(1, ...d.map((x) => x.n));
  const auj = d[d.length - 1].n, sem = d.slice(-7).reduce((a, x) => a + x.n, 0);
  const copier = async () => { await Clipboard.setStringAsync(full); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 1500); };
  const del = () => Alert.alert(t.delQ, t.delS, [{ text: t.cancel, style: "cancel" }, { text: t.delete, style: "destructive", onPress: async () => {
    await supprimer(l.code).catch(() => {}); memo.liens = memo.liens.filter((x) => x.code !== l.code); router.back();
  } }]);
  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <Stack.Screen options={{ title: court(l.code) }} />
      <View style={s.card}>
        <Text style={s.big} selectable>{court(l.code)}</Text>
        <Text style={s.dest} numberOfLines={2} selectable>{l.url}</Text>
        <View style={s.row}>
          <Pressable accessibilityRole="button" onPress={copier} style={({ pressed }) => [s.b, { backgroundColor: C.bleu }, pressed && { opacity: 0.8 }]}><Text style={[s.bT, { color: C.blanc }]}>{copied ? t.copied : t.copy}</Text></Pressable>
          <Pressable accessibilityRole="button" onPress={() => Share.share({ message: full }).catch(() => {})} style={({ pressed }) => [s.b, s.ghost, pressed && { opacity: 0.8 }]}><Text style={s.bT}>{t.share}</Text></Pressable>
        </View>
      </View>
      <View style={s.stats}>
        <View style={s.tile}><Text style={s.n}>{(l.clicks || 0).toLocaleString(LOCALE)}</Text><Text style={s.k}>{t.total}</Text></View>
        <View style={s.tile}><Text style={s.n}>{auj}</Text><Text style={s.k}>{t.today}</Text></View>
        <View style={s.tile}><Text style={s.n}>{sem}</Text><Text style={s.k}>{t.week}</Text></View>
      </View>
      <View style={s.card}>
        <Text style={s.h}>{t.days30}</Text>
        <View style={s.chart}>
          {d.map((x) => <View key={x.d} style={{ flex: 1, height: Math.max(3, (x.n / max) * 120), borderRadius: 3, backgroundColor: x.n ? C.bleu : C.trait }} />)}
        </View>
        <View style={s.axis}><Text style={s.ax}>{new Date(d[0].d).toLocaleDateString(LOCALE, { day: "numeric", month: "short" })}</Text><Text style={s.ax}>{t.today}</Text></View>
        <Text style={s.last}>{t.last} : {l.last_click ? quand(l.last_click) : t.never}</Text>
      </View>
      <Pressable accessibilityRole="button" onPress={() => Linking.openURL(l.url).catch(() => {})} style={({ pressed }) => [s.wide, pressed && { opacity: 0.8 }]}><Text style={s.wideT}>{t.open}</Text></Pressable>
      <Pressable accessibilityRole="button" onPress={del} style={({ pressed }) => [s.wide, { borderColor: "#f1c6c9" }, pressed && { opacity: 0.8 }]}><Text style={[s.wideT, { color: C.rouge }]}>{t.del}</Text></Pressable>
    </ScrollView>
  );
}
const s = StyleSheet.create({
  card: { backgroundColor: C.blanc, borderRadius: 20, padding: 18, marginBottom: 14 },
  big: { fontSize: 26, fontWeight: "800", color: C.encre, letterSpacing: -0.4 },
  dest: { fontSize: 14, color: C.gris, marginTop: 6, lineHeight: 19 },
  row: { flexDirection: "row", gap: 10, marginTop: 16 },
  b: { flex: 1, minHeight: 48, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  ghost: { borderWidth: 1.5, borderColor: C.trait }, bT: { fontSize: 16, fontWeight: "800", color: C.encre },
  stats: { flexDirection: "row", gap: 10, marginBottom: 14 },
  tile: { flex: 1, backgroundColor: C.blanc, borderRadius: 18, paddingVertical: 14, paddingHorizontal: 12 },
  n: { fontSize: 26, fontWeight: "800", color: C.bleu, letterSpacing: -0.5 }, k: { fontSize: 13, color: C.gris, fontWeight: "600", marginTop: 2 },
  h: { fontSize: 18, fontWeight: "800", color: C.encre, marginBottom: 14 },
  chart: { flexDirection: "row", alignItems: "flex-end", gap: 3, height: 120 },
  axis: { flexDirection: "row", justifyContent: "space-between", marginTop: 6 }, ax: { fontSize: 12, color: C.gris },
  last: { fontSize: 14, color: C.gris, marginTop: 14 },
  wide: { minHeight: 50, borderRadius: 14, borderWidth: 1.5, borderColor: C.trait, backgroundColor: C.blanc, alignItems: "center", justifyContent: "center", marginBottom: 10 },
  wideT: { fontSize: 16, fontWeight: "800", color: C.bleu },
});
