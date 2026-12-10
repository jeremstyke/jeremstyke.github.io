// Petits composants communs
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View, type TextInputProps, type ViewStyle } from "react-native";
import { C, R } from "./theme";
import type { Droits } from "./achats";

export function Bouton({ titre, onPress, type = "plein", charge, desactive, style }: {
  titre: string; onPress: () => void; type?: "plein" | "contour" | "lien" | "danger"; charge?: boolean; desactive?: boolean; style?: ViewStyle;
}) {
  const plein = type === "plein";
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={desactive || charge}
      style={({ pressed }) => [
        s.bouton,
        plein && { backgroundColor: C.vert },
        type === "contour" && { borderWidth: 1.5, borderColor: C.vert, backgroundColor: C.carte },
        type === "danger" && { borderWidth: 1.5, borderColor: C.rouge, backgroundColor: C.carte },
        type === "lien" && { paddingVertical: 10 },
        (desactive || charge) && { opacity: 0.5 },
        pressed && { opacity: 0.8 },
        style,
      ]}
    >
      {charge ? <ActivityIndicator color={plein ? "#fff" : C.vert} /> : (
        <Text style={[s.boutonTxt, { color: plein ? "#fff" : type === "danger" ? C.rouge : C.vert }]}>{titre}</Text>
      )}
    </Pressable>
  );
}

export function Champ({ label, aide, ...p }: TextInputProps & { label: string; aide?: string }) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={s.label}>{label}</Text>
      <TextInput placeholderTextColor={C.gris} {...p} style={[s.champ, p.multiline && { minHeight: 96, textAlignVertical: "top" }, p.style]} />
      {aide ? <Text style={s.aide}>{aide}</Text> : null}
    </View>
  );
}

export function Puce({ statut, texte }: { statut: Droits["statut"]; texte: string }) {
  const c = statut === "retour" ? [C.ambreClair, C.ambre] : statut === "bientot" ? [C.rougeClair, C.rouge] : statut === "garantie" ? [C.vertClair, C.vert] : [C.grisClair, C.doux];
  return (
    <View style={[s.puce, { backgroundColor: c[0] }]}>
      <View style={[s.point, { backgroundColor: c[1] }]} />
      <Text style={[s.puceTxt, { color: c[1] }]} numberOfLines={1}>{texte}</Text>
    </View>
  );
}

export function Choix<T extends string | number>({ options, valeur, onChange }: { options: { v: T; t: string }[]; valeur: T; onChange: (v: T) => void }) {
  return (
    <View style={s.choix}>
      {options.map((o) => {
        const actif = o.v === valeur;
        return (
          <Pressable key={String(o.v)} onPress={() => onChange(o.v)} accessibilityRole="radio" accessibilityState={{ selected: actif }}
            style={[s.choixItem, actif && { backgroundColor: C.vert, borderColor: C.vert }]}>
            <Text style={[s.choixTxt, actif && { color: "#fff" }]}>{o.t}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export const s = StyleSheet.create({
  bouton: { minHeight: 52, borderRadius: R.bouton, alignItems: "center", justifyContent: "center", paddingHorizontal: 18 },
  boutonTxt: { fontSize: 17, fontWeight: "700" },
  label: { fontSize: 15, fontWeight: "600", color: C.encre, marginBottom: 6 },
  aide: { fontSize: 13, color: C.doux, marginTop: 5, lineHeight: 18 },
  champ: { backgroundColor: C.carte, borderWidth: 1, borderColor: C.trait, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 17, color: C.encre },
  puce: { flexDirection: "row", alignItems: "center", alignSelf: "flex-start", borderRadius: R.puce, paddingHorizontal: 10, paddingVertical: 5, maxWidth: "100%" },
  point: { width: 7, height: 7, borderRadius: 4, marginRight: 6 },
  puceTxt: { fontSize: 13, fontWeight: "700" },
  choix: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  choixItem: { borderWidth: 1.5, borderColor: C.trait, backgroundColor: C.carte, borderRadius: R.puce, paddingHorizontal: 14, paddingVertical: 9 },
  choixTxt: { fontSize: 15, fontWeight: "600", color: C.encre },
  carte: { backgroundColor: C.carte, borderRadius: R.carte, padding: 16, borderWidth: 1, borderColor: C.trait },
  titreSection: { fontSize: 13, fontWeight: "700", color: C.doux, marginTop: 22, marginBottom: 8, letterSpacing: 0.3 },
});

// Alert.alert ne fait rien sur le web (aperçu) : on passe par les boîtes du navigateur
import { Alert, Platform } from "react-native";
type BoutonAlerte = { text: string; style?: "cancel" | "destructive" | "default"; onPress?: () => void };
export function alerte(titre: string, message: string, boutons?: BoutonAlerte[]) {
  if (Platform.OS !== "web") return Alert.alert(titre, message, boutons);
  const action = boutons?.find((b) => b.style !== "cancel" && b.onPress);
  if (boutons && boutons.length > 1 && action) { if (window.confirm(titre + "\n\n" + message)) action.onPress!(); return; }
  window.alert(titre + "\n\n" + message);
  boutons?.[0]?.onPress?.();
}
