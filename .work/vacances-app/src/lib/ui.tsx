import React from "react";
import { Text, TextProps, Pressable, View, ViewStyle, StyleProp } from "react-native";
import * as Haptics from "expo-haptics";
import { C, F } from "./theme";
export function T({ style, w = "body", ...p }: TextProps & { w?: "body" | "semi" | "bold" }) {
  return <Text {...p} style={[{ fontFamily: F[w], color: C.ink, fontSize: 15 }, style]} />;
}
export function Btn({ title, onPress, kind = "main", style, icon }: { title: string; onPress: () => void; kind?: "main" | "light" | "ghost"; style?: StyleProp<ViewStyle>; icon?: React.ReactNode }) {
  const bg = kind === "main" ? C.blue : kind === "light" ? C.card : "transparent";
  const fg = kind === "main" ? "#fff" : C.blue;
  return (
    <Pressable onPress={() => { Haptics.selectionAsync().catch(() => { }); onPress(); }} style={({ pressed }) => [{ backgroundColor: bg, borderRadius: 14, paddingVertical: 13, paddingHorizontal: 14, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, opacity: pressed ? 0.75 : 1, borderWidth: kind === "light" ? 1 : 0, borderColor: C.line }, style]}>
      {icon}<T w="bold" style={{ color: fg, fontSize: 14.5 }}>{title}</T>
    </Pressable>
  );
}
export function Card({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ backgroundColor: C.card, borderRadius: 18, padding: 16, borderWidth: 1, borderColor: C.line }, style]}>{children}</View>;
}
