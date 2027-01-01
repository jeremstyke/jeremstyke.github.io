// Petits éléments d'interface communs : bouton en dégradé, bouton discret, carte.
import { ReactNode } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View, ViewStyle } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { C, DEG } from "./theme";

export function BoutonG({ titre, onPress, busy, style }: { titre: string; onPress: () => void; busy?: boolean; style?: ViewStyle }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} disabled={busy} style={({ pressed }) => [{ borderRadius: 18, overflow: "hidden", transform: [{ scale: pressed ? 0.98 : 1 }] }, style]}>
      <LinearGradient colors={DEG} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={u.g}>
        {busy ? <ActivityIndicator color="#fff" /> : <Text style={u.gT}>{titre}</Text>}
      </LinearGradient>
    </Pressable>
  );
}
export function Bouton({ titre, onPress, rouge, style }: { titre: string; onPress: () => void; rouge?: boolean; style?: ViewStyle }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [u.b, pressed && { backgroundColor: C.surface2 }, style]}>
      <Text style={[u.bT, rouge && { color: C.rouge }]}>{titre}</Text>
    </Pressable>
  );
}
export function Carte({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[u.c, style]}>{children}</View>;
}
export function CarteG({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return (
    <LinearGradient colors={DEG} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[{ borderRadius: 24, padding: 1.5 }, style]}>
      <View style={{ backgroundColor: C.surface, borderRadius: 22.5, padding: 18 }}>{children}</View>
    </LinearGradient>
  );
}
const u = StyleSheet.create({
  g: { minHeight: 56, alignItems: "center", justifyContent: "center", paddingHorizontal: 18 },
  gT: { color: "#fff", fontSize: 17, fontWeight: "800", letterSpacing: 0.2 },
  b: { minHeight: 52, borderRadius: 16, backgroundColor: C.surface, borderWidth: 1, borderColor: C.ligne, alignItems: "center", justifyContent: "center", paddingHorizontal: 16 },
  bT: { color: C.texte, fontSize: 16, fontWeight: "700" },
  c: { backgroundColor: C.surface, borderRadius: 22, padding: 18, borderWidth: 1, borderColor: C.ligne, shadowColor: "#1B1F5C", shadowOpacity: 0.07, shadowRadius: 14, shadowOffset: { width: 0, height: 6 } },
});

// Ligne d'un lien dans une liste : initiale du site, lien court, site, clics et petites barres sur 14 jours.
import { router } from "expo-router";
import { Lien } from "./api";
import { court, hote, jours } from "./util";
import { t } from "./i18n";
export function Barres({ j, h = 16 }: { j: Record<string, number>; h?: number }) {
  const d = jours(j, 14), max = Math.max(1, ...d.map((x) => x.n));
  return (
    <View style={{ flexDirection: "row", alignItems: "flex-end", height: h, gap: 2 }}>
      {d.map((x) => <View key={x.d} style={{ width: 3, height: Math.max(2, (x.n / max) * h), borderRadius: 2, backgroundColor: x.n ? C.cyan : "rgba(14,17,48,0.06)" }} />)}
    </View>
  );
}
export function LienItem({ item, marge = 20 }: { item: Lien; marge?: number }) {
  return (
    <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: "/lien/[code]", params: { code: item.code } })} style={({ pressed }) => [li.item, { marginHorizontal: marge }, pressed && { backgroundColor: C.surface2 }]}>
      <View style={li.ic}><Text style={li.icT}>{(hote(item.url)[0] || "?").toUpperCase()}</Text></View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={li.iL} numberOfLines={1}>{court(item.code)}</Text>
        <Text style={li.iU} numberOfLines={1}>{item.statut !== "ok" ? t.blocked + " · " : ""}{hote(item.url)}</Text>
      </View>
      <View style={{ alignItems: "flex-end", marginLeft: 12 }}>
        <Text style={li.iN}>{(item.clicks || 0).toLocaleString()}</Text>
        <Barres j={item.jours} />
      </View>
    </Pressable>
  );
}
const li = StyleSheet.create({
  item: { flexDirection: "row", alignItems: "center", backgroundColor: C.surface, marginBottom: 10, padding: 14, borderRadius: 20, borderWidth: 1, borderColor: C.ligne, gap: 12, shadowColor: "#1B1F5C", shadowOpacity: 0.07, shadowRadius: 14, shadowOffset: { width: 0, height: 6 } },
  ic: { width: 40, height: 40, borderRadius: 12, backgroundColor: "rgba(61,107,255,0.10)", alignItems: "center", justifyContent: "center" },
  icT: { color: "#3D4BFF", fontSize: 17, fontWeight: "800" },
  iL: { fontSize: 16, fontWeight: "700", color: C.texte }, iU: { fontSize: 13, color: C.doux, marginTop: 3 },
  iN: { fontSize: 17, fontWeight: "800", color: C.texte, marginBottom: 4 },
});
