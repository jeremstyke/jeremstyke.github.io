import * as Haptics from "expo-haptics";
import { Platform, Pressable, Text, TextInput, TextProps, View, ViewStyle } from "react-native";
import { C, F } from "../lib/theme";

export function T({ style, f = "texte", ...p }: TextProps & { f?: keyof typeof F }) {
  return <Text {...p} style={[{ fontFamily: F[f], color: C.encre, fontSize: 15 }, style]} />;
}

export const vibrer = () => { if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}); };

export function Carte({ children, style }: { children: any; style?: ViewStyle | ViewStyle[] }) {
  return <View style={[{ backgroundColor: C.blanc, borderRadius: 24, padding: 16 }, style as any]}>{children}</View>;
}

export function Bouton({ titre, onPress, fond = C.violet, encre = C.blanc, style, desactive }: { titre: string; onPress: () => void; fond?: string; encre?: string; style?: ViewStyle; desactive?: boolean }) {
  return (
    <Pressable accessibilityRole="button" disabled={desactive} onPress={() => { vibrer(); onPress(); }} style={({ pressed }) => [{ backgroundColor: fond, borderRadius: 18, minHeight: 52, alignItems: "center", justifyContent: "center", paddingHorizontal: 18, opacity: desactive ? 0.45 : pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] }, style]}>
      <T f="gras" style={{ color: encre, fontSize: 17 }}>{titre}</T>
    </Pressable>
  );
}

export function Puce({ titre, actif, onPress, couleur = C.violet, fondActif }: { titre: string; actif: boolean; onPress: () => void; couleur?: string; fondActif?: string }) {
  return (
    <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: actif }} onPress={() => { vibrer(); onPress(); }} style={{ paddingHorizontal: 16, minHeight: 46, justifyContent: "center", borderRadius: 23, backgroundColor: actif ? (fondActif || couleur) : C.blanc, borderWidth: 2, borderColor: actif ? couleur : C.ligne, marginRight: 8, marginBottom: 8 }}>
      <T f="gras" style={{ color: actif ? (fondActif ? couleur : C.blanc) : C.encre, fontSize: 15 }}>{titre}</T>
    </Pressable>
  );
}

export function Champ({ valeur, onChange, placeholder, clavier, style, multiline }: { valeur: string; onChange: (s: string) => void; placeholder?: string; clavier?: any; style?: any; multiline?: boolean }) {
  return (
    <TextInput value={valeur} onChangeText={onChange} placeholder={placeholder} placeholderTextColor="#8E8BAA" keyboardType={clavier} multiline={multiline} {...(clavier === "email-address" ? { autoCapitalize: "none", autoCorrect: false, autoComplete: "email", textContentType: "emailAddress" } as any : {})}
      style={[{ backgroundColor: C.blanc, borderRadius: 16, borderWidth: 2, borderColor: C.ligne, paddingHorizontal: 14, paddingVertical: 12, fontFamily: F.texte, fontSize: 17, color: C.encre, minHeight: 52 }, style]} />
  );
}

export function Titre({ children, style }: { children: any; style?: any }) {
  return <T f="titre" style={[{ fontSize: 20, marginBottom: 10 }, style]}>{children}</T>;
}
