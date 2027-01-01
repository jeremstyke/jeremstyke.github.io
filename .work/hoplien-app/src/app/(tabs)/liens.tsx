// Onglet Mes liens : le total des clics, les clics des 7 derniers jours et la liste de tous mes liens.
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { t } from "../../lib/i18n";
import { C, DEG } from "../../lib/theme";
import { Carte, LienItem } from "../../lib/ui";
import { useLiens } from "../../lib/useLiens";
import { jours } from "../../lib/util";

export default function Liens() {
  const ins = useSafeAreaInsets();
  const { email, liens, load, charger } = useLiens();
  const L = liens || [];
  const total = L.reduce((a, l) => a + (l.clicks || 0), 0);
  const d = jours(L.reduce((acc, l) => { for (const k in l.jours || {}) acc[k] = (acc[k] || 0) + l.jours[k]; return acc; }, {} as Record<string, number>), 14);
  const sem = d.slice(-7).reduce((a, x) => a + x.n, 0), max = Math.max(1, ...d.map((x) => x.n));

  const tete = (
    <View style={{ paddingHorizontal: 20, paddingTop: ins.top + 16 }}>
      <Text style={s.h1}>{t.yourLinks}</Text>
      {!email ? (
        <LinearGradient colors={DEG} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.promo}>
          <Text style={s.promoT}>{t.loginTitle}</Text>
          <Text style={s.promoS}>{t.loginSub}</Text>
          <Pressable accessibilityRole="button" onPress={() => router.push("/connexion")} style={({ pressed }) => [s.promoB, pressed && { opacity: 0.9 }]}><Text style={s.promoBT}>{t.login}</Text></Pressable>
        </LinearGradient>
      ) : (
        <>
          <View style={s.tiles}>
            <LinearGradient colors={DEG} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.tile}>
              <Text style={s.n}>{total.toLocaleString()}</Text><Text style={[s.k, { color: "rgba(255,255,255,0.85)" }]}>{t.allClicks}</Text>
            </LinearGradient>
            <View style={[s.tile, s.tile2]}><Text style={s.n}>{sem.toLocaleString()}</Text><Text style={s.k}>{t.week}</Text></View>
            <View style={[s.tile, s.tile2]}><Text style={s.n}>{L.length}</Text><Text style={s.k}>{t.linksK}</Text></View>
          </View>
          {L.length > 0 && (
            <Carte style={{ marginBottom: 22 }}>
              <View style={s.chart}>
                {d.map((x) => x.n ? <LinearGradient key={x.d} colors={[DEG[2], DEG[0]]} style={{ flex: 1, height: Math.max(4, (x.n / max) * 70), borderRadius: 4 }} />
                  : <View key={x.d} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: "rgba(255,255,255,0.10)" }} />)}
              </View>
            </Carte>
          )}
          {load && !liens && <ActivityIndicator color={C.doux} style={{ marginTop: 20 }} />}
          {liens && !liens.length && <Carte><Text style={s.cT}>{t.none}</Text><Text style={s.cS}>{t.noneSub}</Text></Carte>}
        </>
      )}
    </View>
  );
  return (
    <FlatList style={{ backgroundColor: C.fond }} data={email ? L : []} keyExtractor={(l) => l.code} ListHeaderComponent={tete}
      contentContainerStyle={{ paddingBottom: 30 }} renderItem={({ item }) => <LienItem item={item} />}
      refreshControl={<RefreshControl refreshing={false} onRefresh={charger} tintColor={C.doux} />} />
  );
}
const s = StyleSheet.create({
  h1: { color: C.texte, fontSize: 34, fontWeight: "800", letterSpacing: -1, marginBottom: 18 },
  tiles: { flexDirection: "row", gap: 10, marginBottom: 12 },
  tile: { flex: 1, borderRadius: 20, paddingVertical: 16, paddingHorizontal: 14 },
  tile2: { backgroundColor: C.surface, borderWidth: 1, borderColor: C.ligne },
  n: { fontSize: 26, fontWeight: "800", color: C.texte, letterSpacing: -0.8 }, k: { fontSize: 12.5, color: C.doux, fontWeight: "600", marginTop: 2 },
  chart: { flexDirection: "row", alignItems: "flex-end", gap: 4, height: 70 },
  cT: { fontSize: 18, fontWeight: "800", color: C.texte }, cS: { fontSize: 15, color: C.doux, lineHeight: 21, marginTop: 6 },
  promo: { borderRadius: 24, padding: 20 },
  promoT: { color: "#fff", fontSize: 21, fontWeight: "800", letterSpacing: -0.4 },
  promoS: { color: "rgba(255,255,255,0.85)", fontSize: 15, lineHeight: 21, marginTop: 6 },
  promoB: { marginTop: 16, alignSelf: "flex-start", backgroundColor: "#fff", borderRadius: 14, paddingHorizontal: 20, minHeight: 46, justifyContent: "center" },
  promoBT: { color: "#2A1D9E", fontSize: 16, fontWeight: "800" },
});
