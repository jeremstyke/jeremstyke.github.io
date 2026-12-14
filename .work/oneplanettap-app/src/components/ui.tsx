// Petits éléments communs : fond étoilé, carte, barre de progression, bouton, icônes.
import React, { useMemo } from "react";
import { View, Text, Pressable, StyleSheet, ViewStyle, Dimensions } from "react-native";
import Svg, { Path, Circle } from "react-native-svg";
import { LinearGradient } from "expo-linear-gradient";
import { C, F } from "../lib/theme";

export function Space({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  const { width, height } = Dimensions.get("window");
  const stars = useMemo(() => { let x = 7; const r = () => (x = (x * 9301 + 49297) % 233280) / 233280; return Array.from({ length: 70 }, () => ({ l: r() * width, t: r() * height, s: r() < 0.15 ? 2.5 : 1.4, o: 0.25 + r() * 0.6 })); }, [width, height]);
  return (
    <LinearGradient colors={["#0B1340", C.space, "#05071A"]} style={[{ flex: 1 }, style]}>
      {stars.map((s, i) => <View key={i} pointerEvents="none" style={{ position: "absolute", left: s.l, top: s.t, width: s.s, height: s.s, borderRadius: 2, backgroundColor: "#fff", opacity: s.o }} />)}
      {children}
    </LinearGradient>
  );
}
export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle | ViewStyle[] }) {
  return <View style={[st.card, style as ViewStyle]}>{children}</View>;
}
export function Bar({ value, color = C.gold, h = 10, back = "#1F2A55" }: { value: number; color?: string; h?: number; back?: string }) {
  const v = Math.max(0, Math.min(1, value || 0));
  return <View style={{ height: h, borderRadius: h, backgroundColor: back, overflow: "hidden" }}><View style={{ width: `${v * 100}%`, height: "100%", borderRadius: h, backgroundColor: color }} /></View>;
}
export function Button({ title, onPress, kind = "gold", disabled }: { title: string; onPress: () => void; kind?: "gold" | "ghost" | "danger"; disabled?: boolean }) {
  const bg = kind === "gold" ? C.gold : "transparent", fg = kind === "gold" ? "#2A1A00" : kind === "danger" ? C.red : C.text;
  return (
    <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress} style={({ pressed }) => [st.btn, { backgroundColor: bg, borderColor: kind === "gold" ? C.gold : kind === "danger" ? C.red : C.line2, opacity: disabled ? 0.5 : pressed ? 0.85 : 1 }]}>
      <Text style={{ color: fg, fontFamily: F.bodyX, fontSize: 17 }}>{title}</Text>
    </Pressable>
  );
}
export const H1 = ({ children }: { children: React.ReactNode }) => <Text accessibilityRole="header" style={st.h1}>{children}</Text>;
export const Label = ({ children }: { children: React.ReactNode }) => <Text style={st.label}>{children}</Text>;

const P = { planet: "M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18z M3.6 9h16.8 M3.6 15h16.8 M11.5 3a17 17 0 0 0 0 18 M12.5 3a17 17 0 0 1 0 18", trophy: "M8 21h8 M12 17v4 M7 4h10v5a5 5 0 0 1-10 0z M17 5h3v2a3 3 0 0 1-3 3 M7 5H4v2a3 3 0 0 0 3 3", swords: "M14.5 17.5L3 6V3h3l11.5 11.5 M13 19l6-6 M16 16l4 4 M19 21l2-2 M9.5 6.5L13 3h3v3l-3.5 3.5", user: "M12 12a4 4 0 1 0 0-8a4 4 0 0 0 0 8z M4 21a8 8 0 0 1 16 0", share: "M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7 M16 6l-4-4-4 4 M12 2v13", flag: "M5 21V4 M5 4h11l-2 4 2 4H5" };
export function Icon({ n, c = C.text, s = 24 }: { n: keyof typeof P; c?: string; s?: number }) {
  return <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">{P[n].split(" M").map((d, i) => <Path key={i} d={(i ? "M" : "") + d} />)}</Svg>;
}
export const Dot = ({ c }: { c: string }) => <Svg width={8} height={8}><Circle cx={4} cy={4} r={4} fill={c} /></Svg>;

export const st = StyleSheet.create({
  card: { backgroundColor: "rgba(20,29,66,0.86)", borderRadius: 22, borderWidth: 1, borderColor: C.line, padding: 16 },
  btn: { borderRadius: 16, borderWidth: 1.5, paddingVertical: 15, alignItems: "center", justifyContent: "center", flexGrow: 1 },
  h1: { fontFamily: F.display, fontSize: 32, color: C.text, letterSpacing: 0.3 },
  label: { fontFamily: F.body, fontSize: 13, color: C.soft, letterSpacing: 0.4 },
});
