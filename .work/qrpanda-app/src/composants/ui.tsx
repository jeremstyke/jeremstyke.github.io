import React from "react";
import { Pressable, Text, TextInput, View, StyleSheet, TextInputProps } from "react-native";
import Svg, { Path } from "react-native-svg";
import { C } from "../lib/theme";

export function Bouton({ titre, onPress, type = "plein", icone, desactive }: { titre: string; onPress: () => void; type?: "plein" | "contour" | "danger" | "doux"; icone?: string; desactive?: boolean }) {
  const st = type === "plein" ? { bg: C.bleu, fg: C.blanc, bd: C.bleu } : type === "danger" ? { bg: C.blanc, fg: C.rouge, bd: C.rouge } : type === "doux" ? { bg: C.panneau, fg: C.encre, bd: C.panneau } : { bg: C.blanc, fg: C.bleu, bd: C.bleu };
  return (
    <Pressable onPress={onPress} disabled={desactive} style={({ pressed }) => [s.btn, { backgroundColor: st.bg, borderColor: st.bd, opacity: desactive ? 0.5 : pressed ? 0.85 : 1 }]}>
      {icone ? <Icone d={icone} c={st.fg} /> : null}<Text style={[s.btnT, { color: st.fg }]}>{titre}</Text>
    </Pressable>
  );
}
export function Icone({ d, c = C.encre, t = 20 }: { d: string; c?: string; t?: number }) {
  return <Svg width={t} height={t} viewBox="0 0 24 24"><Path d={d} fill="none" stroke={c} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></Svg>;
}
export const I = {
  stats: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  partager: "M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6",
  photo: "M4 7h3l2-3h6l2 3h3v12H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
  enregistrer: "M5 3h11l3 3v15H5zM8 3v5h7M8 21v-7h8v7",
  plus: "M12 5v14M5 12h14",
  qr: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2v2h-2zM14 18h2v2h-2zM18 18h2v2h-2z",
  scan: "M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M4 12h16",
  liste: "M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01",
  crayon: "M4 20h4L19 9l-4-4L4 16zM14 6l4 4",
  poubelle: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13",
  lien: "M9 15l6-6M11 6l.5-.5a5 5 0 0 1 7 7l-.5.5M13 18l-.5.5a5 5 0 0 1-7-7l.5-.5",
  texte: "M6 6h12M12 6v13M9 19h6",
  wifi: "M12 18h.01M9.2 15.2a4 4 0 0 1 5.6 0M6.4 12.4a8 8 0 0 1 11.2 0M3.5 9.5a12 12 0 0 1 17 0",
  contact: "M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM5 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2",
  email: "M3 6h18v12H3zM3 7l9 6 9-6",
  sms: "M4 5h16v11H9l-5 4z",
  tel: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2",
  fleche: "M9 6l6 6-6 6",
  coeur: "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z",
  photoSeule: "M4 6h16v12H4zM4 15l4-4 5 5M14 14l2-2 4 4M15 9h.01",
};
// Couleur et icône de chaque type de QR code (tuiles de l'accueil).
export const TYPE_DECO: Record<string, { i: string; c: string; f: string }> = {
  lien: { i: I.lien, c: "#2f45e0", f: "#e8ebff" }, wifi: { i: I.wifi, c: "#0d8a5f", f: "#e3f6ee" },
  contact: { i: I.contact, c: "#c2410c", f: "#fdeee4" }, texte: { i: I.texte, c: "#7b2cbf", f: "#f3e8fd" },
  email: { i: I.email, c: "#0a66c2", f: "#e5f0fb" }, sms: { i: I.sms, c: "#be185d", f: "#fce7f1" },
  tel: { i: I.tel, c: "#15803d", f: "#e6f6ea" },
};
export function Marque({ taille = 30 }: { taille?: number }) {
  return <Text style={{ fontSize: taille, fontWeight: "900", color: C.nuit, letterSpacing: -0.5 }} accessibilityRole="header">QR Code <Text style={{ color: C.bleu }}>Panda</Text></Text>;
}
export function Champ(p: TextInputProps & { label: string }) {
  return (<View style={{ marginBottom: 10 }}><Text style={s.lab}>{p.label}</Text><TextInput placeholderTextColor="#9aa1ad" {...p} style={[s.in, p.multiline && { minHeight: 90, textAlignVertical: "top" }]} /></View>);
}
export function Onglets<K extends string>({ choix, actif, onChange }: { choix: [K, string][]; actif: K; onChange: (k: K) => void }) {
  return (
    <View style={{ flexDirection: "row", backgroundColor: "#eef1f6", borderRadius: 14, padding: 4, marginBottom: 14 }}>
      {choix.map(([k, l]) => <Pressable key={k} accessibilityRole="tab" accessibilityState={{ selected: actif === k }} onPress={() => onChange(k)} style={[{ flex: 1, paddingVertical: 9, borderRadius: 11, alignItems: "center" }, actif === k && { backgroundColor: C.blanc, shadowColor: "#0b1f5c", shadowOpacity: 0.08, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 1 }]}><Text style={{ fontWeight: "800", color: actif === k ? C.bleu : C.doux }}>{l}</Text></Pressable>)}
    </View>
  );
}
export function Puce({ titre, actif, onPress }: { titre: string; actif: boolean; onPress: () => void }) {
  return <Pressable onPress={onPress} style={[s.puce, actif && { backgroundColor: C.bleu, borderColor: C.bleu }]}><Text style={[s.puceT, actif && { color: C.blanc }]}>{titre}</Text></Pressable>;
}
export const s = StyleSheet.create({
  ecran: { flex: 1, backgroundColor: C.fond },
  carte: { backgroundColor: C.blanc, borderRadius: 18, padding: 16, marginBottom: 14, shadowColor: "#0b1f5c", shadowOpacity: 0.07, shadowRadius: 14, shadowOffset: { width: 0, height: 5 }, elevation: 2 },
  hero: { backgroundColor: C.bleu, borderRadius: 22, padding: 16, marginBottom: 14, alignItems: "center", shadowColor: "#0b1f5c", shadowOpacity: 0.12, shadowRadius: 16, shadowOffset: { width: 0, height: 6 }, elevation: 3 },
  h1: { fontSize: 30, fontWeight: "900", color: C.nuit, letterSpacing: -0.5 }, sous: { fontSize: 16, color: C.doux, marginTop: 4, lineHeight: 22 },
  h2: { fontSize: 17, fontWeight: "800", color: C.encre, marginBottom: 10 },
  btn: { flexDirection: "row", gap: 8, alignItems: "center", justifyContent: "center", borderRadius: 14, minHeight: 52, paddingVertical: 12, paddingHorizontal: 14, borderWidth: 2, flex: 1 },
  btnT: { fontSize: 16, fontWeight: "800" },
  lab: { fontSize: 14, fontWeight: "700", color: C.encre, marginBottom: 5 },
  in: { borderWidth: 1, borderColor: C.ligne, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 13, fontSize: 17, color: C.encre, backgroundColor: "#eef1f6" },
  puce: { paddingHorizontal: 15, paddingVertical: 9, borderRadius: 20, borderWidth: 0, backgroundColor: C.blanc, marginRight: 8, marginBottom: 8, shadowColor: "#0b1f5c", shadowOpacity: 0.06, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 1 },
  puceT: { fontSize: 14, fontWeight: "700", color: C.encre },
});
