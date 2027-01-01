// Un lien : le lien court à copier ou partager, ses clics (total, aujourd'hui, 7 jours, 30 derniers jours) et la suppression.
import { useState } from "react";
import { Alert, Linking, Pressable, ScrollView, Share, StyleSheet, Text, View } from "react-native";
import { Stack, router, useLocalSearchParams } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import { memo, supprimer } from "../../lib/api";
import { t, LOCALE } from "../../lib/i18n";
import { C, DEG, SITE } from "../../lib/theme";
import { Bouton, Carte, CarteG } from "../../lib/ui";
import { court, jours, quand } from "../../lib/util";

export default function LienPage() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const l = memo.liens.find((x) => x.code === code);
  const [copied, setCopied] = useState(false);
  if (!l) return <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: C.fond }}><Text style={{ color: C.doux }}>…</Text></View>;
  const full = SITE + "/" + l.code;
  const d = jours(l.jours), max = Math.max(1, ...d.map((x) => x.n));
  const auj = d[d.length - 1].n, sem = d.slice(-7).reduce((a, x) => a + x.n, 0);
  const copier = async () => { await Clipboard.setStringAsync(full); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 1500); };
  const del = () => Alert.alert(t.delQ, t.delS, [{ text: t.cancel, style: "cancel" }, { text: t.delete, style: "destructive", onPress: async () => {
    await supprimer(l.code).catch(() => {}); memo.liens = memo.liens.filter((x) => x.code !== l.code); router.back();
  } }]);
  return (
    <ScrollView style={{ backgroundColor: C.fond }} contentContainerStyle={{ padding: 20, paddingBottom: 48 }}>
      <Stack.Screen options={{ title: "" }} />
      <CarteG>
        <Text style={s.big} selectable>{court(l.code)}</Text>
        <Text style={s.dest} numberOfLines={2} selectable>{l.url}</Text>
        <View style={s.row}>
          <Pressable accessibilityRole="button" onPress={copier} style={({ pressed }) => [s.act, { backgroundColor: C.texte }, pressed && { opacity: 0.85 }]}><Text style={[s.actT, { color: C.fond }]}>{copied ? t.copied : t.copy}</Text></Pressable>
          <Pressable accessibilityRole="button" onPress={() => Share.share({ message: full }).catch(() => {})} style={({ pressed }) => [s.act, pressed && { opacity: 0.85 }]}><Text style={s.actT}>{t.share}</Text></Pressable>
        </View>
      </CarteG>

      <View style={s.stats}>
        <LinearGradient colors={DEG} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[s.tile, { borderWidth: 0 }]}>
          <Text style={s.n}>{(l.clicks || 0).toLocaleString(LOCALE)}</Text><Text style={[s.kk, { color: "rgba(255,255,255,0.85)" }]}>{t.total}</Text>
        </LinearGradient>
        <View style={s.tile}><Text style={s.n}>{auj}</Text><Text style={s.kk}>{t.today}</Text></View>
        <View style={s.tile}><Text style={s.n}>{sem}</Text><Text style={s.kk}>{t.week}</Text></View>
      </View>

      <Carte style={{ marginBottom: 16 }}>
        <Text style={s.h}>{t.days30}</Text>
        <View style={s.chart}>
          {d.map((x, i) => x.n ? (
            <LinearGradient key={x.d} colors={[DEG[2], DEG[0]]} style={{ flex: 1, height: Math.max(4, (x.n / max) * 130), borderRadius: 4 }} />
          ) : <View key={x.d} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: i === d.length - 1 ? C.doux : "rgba(255,255,255,0.10)" }} />)}
        </View>
        <View style={s.axis}><Text style={s.ax}>{new Date(d[0].d).toLocaleDateString(LOCALE, { day: "numeric", month: "short" })}</Text><Text style={s.ax}>{t.today}</Text></View>
        <View style={s.sep} />
        <Text style={s.last}>{t.last} <Text style={{ color: C.texte, fontWeight: "700" }}>{l.last_click ? quand(l.last_click) : t.never}</Text></Text>
      </Carte>

      <Bouton titre={t.open} onPress={() => Linking.openURL(l.url).catch(() => {})} style={{ marginBottom: 10 }} />
      <Bouton titre={t.del} rouge onPress={del} />
    </ScrollView>
  );
}
const s = StyleSheet.create({
  big: { fontSize: 28, fontWeight: "800", color: C.texte, letterSpacing: -0.6 },
  dest: { fontSize: 14, color: C.doux, marginTop: 6, lineHeight: 19 },
  row: { flexDirection: "row", gap: 10, marginTop: 18 },
  act: { flex: 1, minHeight: 48, borderRadius: 14, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(255,255,255,0.08)" },
  actT: { fontSize: 16, fontWeight: "800", color: C.texte },
  stats: { flexDirection: "row", gap: 10, marginVertical: 16 },
  tile: { flex: 1, backgroundColor: C.surface, borderRadius: 20, paddingVertical: 16, paddingHorizontal: 14, borderWidth: 1, borderColor: C.ligne },
  n: { fontSize: 28, fontWeight: "800", color: C.texte, letterSpacing: -0.8 }, kk: { fontSize: 13, color: C.doux, fontWeight: "600", marginTop: 2 },
  h: { fontSize: 17, fontWeight: "800", color: C.texte, marginBottom: 16 },
  chart: { flexDirection: "row", alignItems: "flex-end", gap: 3, height: 130 },
  axis: { flexDirection: "row", justifyContent: "space-between", marginTop: 8 }, ax: { fontSize: 12, color: C.faible },
  sep: { height: 1, backgroundColor: C.ligne, marginVertical: 14 },
  last: { fontSize: 14, color: C.doux },
});
