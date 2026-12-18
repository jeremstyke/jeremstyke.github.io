// Petits composants partagés.
import { ReactNode } from "react";
import { Pressable, StyleSheet, Text, TextInput, TextInputProps, View, ViewStyle } from "react-native";
import { C } from "./theme";

export function Bouton({ titre, onPress, type = "plein", desactive, style }: { titre: string; onPress: () => void; type?: "plein" | "bord" | "doux"; desactive?: boolean; style?: ViewStyle }) {
  const plein = type === "plein";
  return (
    <Pressable accessibilityRole="button" disabled={desactive} onPress={onPress}
      style={({ pressed }) => [s.btn, plein ? { backgroundColor: C.vert } : type === "bord" ? { borderWidth: 2, borderColor: C.vert, backgroundColor: C.blanc } : { backgroundColor: C.panneau }, (pressed || desactive) && { opacity: 0.6 }, style]}>
      <Text style={[s.btnT, { color: plein ? C.blanc : C.vert }]}>{titre}</Text>
    </Pressable>
  );
}

export function Puce({ titre, actif, onPress }: { titre: string; actif: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: actif }} onPress={onPress}
      style={[s.puce, actif ? { backgroundColor: C.vert, borderColor: C.vert } : { backgroundColor: C.blanc, borderColor: C.ligne }]}>
      <Text style={{ color: actif ? C.blanc : C.encre, fontWeight: "700", fontSize: 15 }}>{titre}</Text>
    </Pressable>
  );
}

export const Carte = ({ children, style }: { children: ReactNode; style?: ViewStyle }) => <View style={[s.carte, style]}>{children}</View>;
export const Titre = ({ children }: { children: ReactNode }) => <Text style={s.titre}>{children}</Text>;
export const Etiquette = ({ children }: { children: ReactNode }) => <Text style={s.etiq}>{children}</Text>;
export const Champ = (p: TextInputProps) => <TextInput placeholderTextColor="#94a39d" {...p} style={[s.champ, p.style]} />;

const s = StyleSheet.create({
  btn: { minHeight: 50, borderRadius: 14, alignItems: "center", justifyContent: "center", paddingHorizontal: 18 },
  btnT: { fontWeight: "800", fontSize: 16 },
  puce: { paddingHorizontal: 14, minHeight: 40, borderRadius: 20, borderWidth: 1.5, justifyContent: "center", marginRight: 8, marginBottom: 8 },
  carte: { backgroundColor: C.blanc, borderRadius: 18, padding: 16, marginBottom: 14, borderWidth: 1, borderColor: C.ligne },
  titre: { fontSize: 18, fontWeight: "800", color: C.encre, marginBottom: 10 },
  etiq: { fontSize: 14, fontWeight: "700", color: C.encre, marginBottom: 6, marginTop: 4 },
  champ: { backgroundColor: C.panneau, borderRadius: 12, paddingHorizontal: 14, minHeight: 48, fontSize: 16, color: C.encre, marginBottom: 10 },
});

// 18 déc 2026 (Jeremy) : en-tête vert de la marque, en haut de chaque onglet (passe sous l'heure et la batterie)
import { useSafeAreaInsets } from "react-native-safe-area-context";
export function Entete({ titre, sous, children }: { titre: string; sous?: string; children?: ReactNode }) {
  const h = useSafeAreaInsets().top;
  return (
    <View style={{ backgroundColor: C.nuit, paddingTop: h + 18, paddingHorizontal: 18, paddingBottom: 26, borderBottomLeftRadius: 26, borderBottomRightRadius: 26 }}>
      <View style={{ width: 36, height: 4, borderRadius: 2, backgroundColor: C.or, marginBottom: 12 }} />
      <Text style={{ color: C.blanc, fontSize: 28, fontWeight: "900", letterSpacing: -0.5 }}>{titre}</Text>
      {sous ? <Text style={{ color: "#cfe3da", fontSize: 15, lineHeight: 21, marginTop: 6 }}>{sous}</Text> : null}
      {children}
    </View>
  );
}
