import { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View, ViewStyle } from "react-native";
import { C, F } from "./theme";

// Boutons et cartes comme sur jetboxmail.com : jaune pour l'action, cartes blanches sur fond nuit.
export function Button({ title, onPress, kind = "main", disabled, style }: { title: string; onPress: () => void; kind?: "main" | "sun" | "soft" | "ghost"; disabled?: boolean; style?: ViewStyle }) {
  const bg = kind === "sun" || kind === "main" ? C.sun : kind === "soft" ? C.deep : "transparent";
  const fg = kind === "sun" || kind === "main" ? C.navy : C.white;
  return (
    <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress}
      style={({ pressed }) => [s.btn, { backgroundColor: bg }, kind === "ghost" && { borderWidth: 1, borderColor: C.dash }, kind === "soft" && { borderWidth: 1, borderColor: C.line2 }, (pressed || disabled) && { opacity: 0.6 }, style]}>
      <Text style={[s.btnT, { color: fg }]}>{title}</Text>
    </Pressable>
  );
}
export const Card = ({ children, style }: { children: ReactNode; style?: ViewStyle }) => <View style={[s.card, style]}>{children}</View>;
export const H = ({ children, style }: { children: ReactNode; style?: object }) => <Text style={[s.h, style]}>{children}</Text>;

const s = StyleSheet.create({
  btn: { minHeight: 50, borderRadius: 14, alignItems: "center", justifyContent: "center", paddingHorizontal: 16 },
  btnT: { fontWeight: "800", fontSize: 16 },
  card: { backgroundColor: C.white, borderRadius: 18, padding: 18, marginBottom: 14 },
  h: { fontFamily: F.title, fontSize: 22, color: C.text, letterSpacing: -0.3, marginBottom: 8 },
});
