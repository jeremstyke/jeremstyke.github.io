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
  c: { backgroundColor: C.surface, borderRadius: 22, padding: 18, borderWidth: 1, borderColor: C.ligne },
});
