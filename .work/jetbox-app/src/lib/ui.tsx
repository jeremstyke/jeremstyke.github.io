import { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View, ViewStyle } from "react-native";
import { C } from "./theme";

export function Button({ title, onPress, kind = "main", disabled, style }: { title: string; onPress: () => void; kind?: "main" | "sun" | "soft" | "ghost"; disabled?: boolean; style?: ViewStyle }) {
  const bg = kind === "main" ? C.navy : kind === "sun" ? C.sun : kind === "soft" ? C.panel : "transparent";
  const fg = kind === "main" ? C.white : C.navy;
  return (
    <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress}
      style={({ pressed }) => [s.btn, { backgroundColor: bg }, kind === "ghost" && { borderWidth: 1.5, borderColor: C.sky }, (pressed || disabled) && { opacity: 0.6 }, style]}>
      <Text style={[s.btnT, { color: fg }]}>{title}</Text>
    </Pressable>
  );
}
export const Card = ({ children, style }: { children: ReactNode; style?: ViewStyle }) => <View style={[s.card, style]}>{children}</View>;

const s = StyleSheet.create({
  btn: { minHeight: 48, borderRadius: 14, alignItems: "center", justifyContent: "center", paddingHorizontal: 16 },
  btnT: { fontWeight: "800", fontSize: 16 },
  card: { backgroundColor: C.white, borderRadius: 18, padding: 16, marginBottom: 14, borderWidth: 1, borderColor: C.line },
});
