// Composants communs : boutons, champs, sections repliables
import { L, EN, PAYS, PAGE } from "./i18n";
import { useEffect, useState, type ReactNode } from "react";
import { ActivityIndicator, Linking, Platform, Pressable, StyleSheet, Text, TextInput, View, type TextInputProps, type ViewStyle } from "react-native";
import Constants from "expo-constants";
import Svg, { Path } from "react-native-svg";
import { C, R, sombre, surTheme } from "./theme";

export function Bouton({ titre, onPress, type = "plein", charge, desactive, style, couleurTexte }: { titre: string; onPress: () => void; type?: "plein" | "contour" | "lien" | "danger"; charge?: boolean; desactive?: boolean; style?: ViewStyle; couleurTexte?: string }) {
  const plein = type === "plein";
  const couleur = couleurTexte || (plein ? C.blanc : type === "danger" ? C.rouge : C.bleu);
  return (
    <Pressable accessibilityRole="button" onPress={onPress} disabled={desactive || charge}
      style={({ pressed }) => [s.bouton, plein && { backgroundColor: C.bleuFond }, type === "contour" && { borderWidth: 2, borderColor: C.bleu, backgroundColor: C.carte }, type === "danger" && { borderWidth: 1.5, borderColor: C.rouge }, type === "lien" && { minHeight: 40, paddingHorizontal: 4 }, (desactive || charge) && { opacity: 0.5 }, pressed && { opacity: 0.8 }, style]}>
      {charge ? <ActivityIndicator color={couleur} /> : <Text maxFontSizeMultiplier={1.3} numberOfLines={type === "lien" ? undefined : 1} adjustsFontSizeToFit={type !== "lien"} minimumFontScale={0.7} style={[s.boutonT, { color: couleur, textAlign: "center" }, type === "lien" && { textDecorationLine: "underline", fontWeight: "600" }]}>{titre}</Text>}
    </Pressable>
  );
}

export function Champ({ label, aide, ...p }: { label: string; aide?: string } & TextInputProps) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={s.label}>{label}</Text>
      <TextInput placeholderTextColor={C.gris} keyboardAppearance={sombre ? "dark" : "light"} {...p} style={[s.input, p.multiline && { minHeight: 96, textAlignVertical: "top", paddingTop: 12 }, p.style as any]} />
      {aide ? <Text style={s.aide}>{aide}</Text> : null}
    </View>
  );
}

export function Section({ titre, ouvert = false, children, signal, onLayout }: { titre: string; ouvert?: boolean; children: ReactNode; signal?: number; onLayout?: (y: number) => void }) {
  const [o, setO] = useState(ouvert);
  // 1.5 : un conseil de la note du CV ouvre la section concernée
  useEffect(() => { if (signal) setO(true); }, [signal]);
  return (
    <View style={s.carte} onLayout={onLayout ? (e) => onLayout(e.nativeEvent.layout.y) : undefined}>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: o }} onPress={() => setO(!o)} style={s.sectionH}>
        <Text style={s.sectionT}>{titre}</Text><Text style={s.sectionI}>{o ? "−" : "+"}</Text>
      </Pressable>
      {o ? <View style={{ paddingTop: 6 }}>{children}</View> : null}
    </View>
  );
}

export function Carte({ children, style }: { children: ReactNode; style?: ViewStyle }) { return <View style={[s.carte, style]}>{children}</View>; }
export function Aide({ children, style }: { children: ReactNode; style?: any }) { return <Text style={[s.aide, style]}>{children}</Text>; }

const fabrique_s = () => StyleSheet.create({
  bouton: { minHeight: 50, borderRadius: R, alignItems: "center", justifyContent: "center", paddingHorizontal: 18 },
  boutonT: { fontSize: 17, fontWeight: "700" },
  label: { fontSize: 15, fontWeight: "700", color: C.encre, marginBottom: 6 },
  input: { borderWidth: 1, borderColor: C.trait, borderRadius: 10, backgroundColor: C.champ, paddingHorizontal: 14, minHeight: 50, fontSize: 17, color: C.encre },
  aide: { fontSize: 14, color: C.encre2, marginTop: 6, lineHeight: 20 },
  carte: { backgroundColor: C.carte, borderRadius: 18, padding: 16, marginBottom: 14, shadowColor: C.ombre, shadowOpacity: 0.06, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 2 },
  sectionH: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", minHeight: 32 },
  sectionT: { fontSize: 19, fontWeight: "800", color: C.encre, flex: 1 },
  sectionI: { fontSize: 26, color: C.bleu, fontWeight: "700", marginLeft: 10 },
});
export let s = fabrique_s();
surTheme(() => { s = fabrique_s(); });


// « Un souci ? Contactez-nous » : ouvre un e-mail vers contact@cvlibre.com, avec la version de l'appli et d'iOS.
// Bouton « Suivez CVLibre sur LinkedIn » (1.3, demande de Jeremy, 16 déc 2026). Pas de logo de marque, une icône générique.
export function SuivreLinkedIn({ style }: { style?: any }) {
  return (
    <Pressable accessibilityRole="link" accessibilityLabel="Suivez CVLibre sur LinkedIn" onPress={() => Linking.openURL("https://www.linkedin.com/company/cvlibre/").catch(() => {})}
      style={({ pressed }) => [{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, alignSelf: "center", backgroundColor: "#0a66c2", borderRadius: 999, paddingVertical: 12, paddingHorizontal: 20, minHeight: 48 }, pressed && { opacity: 0.85 }, style]}>
      <Svg width={20} height={20} viewBox="0 0 24 24" fill="none"><Path d="M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M19 8v6M16 11h6" stroke="#fff" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></Svg>
      <Text maxFontSizeMultiplier={1.3} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} style={{ color: "#fff", fontWeight: "800", fontSize: 16 }}>Suivez CVLibre sur LinkedIn</Text>
    </Pressable>
  );
}

export function Contact({ style }: { style?: any }) {
  const ouvrir = () => {
    const v = (Constants.expoConfig?.version as string) || "";
    const corps = encodeURIComponent("\n\n---\n" + L("Appli CVLibre ", "CVLibre app ") + v + " - iOS " + String(Platform.Version));
    Linking.openURL("mailto:contact@cvlibre.com?subject=" + encodeURIComponent(L("Appli iPhone CVLibre", "CVLibre iPhone app")) + "&body=" + corps).catch(() => {});
  };
  return (
    <Pressable accessibilityRole="button" onPress={ouvrir} style={[{ alignItems: "center", paddingVertical: 12 }, style]}>
      <Text style={{ fontSize: 15, color: C.encre2, textAlign: "center" }}>{L("Un souci ou une idée ? ", "A problem or an idea? ")}<Text style={{ color: C.bleu, fontWeight: "700", textDecorationLine: "underline" }}>{L("Contactez-nous", "Contact us")}</Text></Text>
    </Pressable>
  );
}
