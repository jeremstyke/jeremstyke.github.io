import { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View, ViewStyle } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import * as Haptics from "expo-haptics";
import { C, F } from "../lib/theme";

export function Card({ children, style }: { children: ReactNode; style?: ViewStyle | ViewStyle[] }) {
  return <View style={[s.card, style as ViewStyle]}>{children}</View>;
}
export function Btn({ title, onPress, color = C.ink, text = "#fff", ghost, disabled }: { title: string; onPress: () => void; color?: string; text?: string; ghost?: boolean; disabled?: boolean }) {
  return (
    <Pressable accessibilityRole="button" disabled={disabled} onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}); onPress(); }}
      style={({ pressed }) => [s.btn, ghost ? { borderWidth: 2, borderColor: C.line, backgroundColor: "transparent" } : { backgroundColor: color }, (pressed || disabled) && { opacity: 0.7, transform: [{ scale: 0.985 }] }]}>
      <Text style={[s.btnT, { color: ghost ? C.ink : text }]}>{title}</Text>
    </Pressable>
  );
}
// Anneau de progression du jour : 4 arcs, un par défi.
export function Ring({ size = 120, parts }: { size?: number; parts: { color: string; on: boolean }[] }) {
  const r = size / 2 - 9, cx = size / 2; const seg = (2 * Math.PI) / parts.length; const gap = 0.16;
  const arc = (i: number) => {
    const a0 = -Math.PI / 2 + i * seg + gap / 2, a1 = a0 + seg - gap;
    return `M ${cx + r * Math.cos(a0)} ${cx + r * Math.sin(a0)} A ${r} ${r} 0 0 1 ${cx + r * Math.cos(a1)} ${cx + r * Math.sin(a1)}`;
  };
  return (
    <Svg width={size} height={size}>
      {parts.map((p, i) => <Path key={i} d={arc(i)} stroke={p.on ? p.color : C.line} strokeWidth={12} strokeLinecap="round" fill="none" />)}
    </Svg>
  );
}
export function Flame({ size = 18, color = C.flame }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3-1-5 1-9.5z" fill={color} />
      <Circle cx="12" cy="16" r="2.2" fill="#FFD27A" />
    </Svg>
  );
}
export const s = StyleSheet.create({
  card: { backgroundColor: C.card, borderRadius: 24, padding: 20, shadowColor: "#1b2150", shadowOpacity: 0.06, shadowRadius: 18, shadowOffset: { width: 0, height: 8 } },
  btn: { minHeight: 56, borderRadius: 18, alignItems: "center", justifyContent: "center", paddingHorizontal: 22 },
  btnT: { fontFamily: F.bold, fontSize: 17 },
});
