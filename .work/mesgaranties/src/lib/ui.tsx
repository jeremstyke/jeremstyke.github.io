// Petits composants communs : boutons, champs, puces, ticket, barre de garantie
import type { ReactNode } from "react";
import { ActivityIndicator, Alert, Platform, Pressable, StyleSheet, Text, TextInput, View, type TextInputProps, type ViewStyle } from "react-native";
import Svg, { Path } from "react-native-svg";
import { C, R } from "./theme";
import type { Droits } from "./achats";

export function Bouton({ titre, onPress, type = "plein", charge, desactive, style, icone }: {
  titre: string; onPress: () => void; type?: "plein" | "contour" | "lien" | "danger" | "papier"; charge?: boolean; desactive?: boolean; style?: ViewStyle; icone?: ReactNode;
}) {
  const fondBtn = type === "plein" ? C.menthe : type === "papier" ? C.encre : "transparent";
  const texte = type === "plein" ? C.fond : type === "papier" ? C.papier : type === "danger" ? C.corail : C.menthe;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={desactive || charge}
      style={({ pressed }) => [
        s.bouton,
        { backgroundColor: fondBtn },
        type === "contour" && { borderWidth: 1.5, borderColor: C.menthe },
        type === "danger" && { borderWidth: 1.5, borderColor: "rgba(255,107,94,0.5)" },
        type === "lien" && { minHeight: 44 },
        (desactive || charge) && { opacity: 0.5 },
        pressed && { opacity: 0.8, transform: [{ scale: 0.99 }] },
        style,
      ]}
    >
      {charge ? <ActivityIndicator color={texte} /> : (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          {icone}
          <Text style={[s.boutonTxt, { color: texte }]}>{titre}</Text>
        </View>
      )}
    </Pressable>
  );
}

export function Champ({ label, aide, ...p }: TextInputProps & { label: string; aide?: string }) {
  return (
    <View style={{ marginBottom: 16 }}>
      <Text style={s.label}>{label}</Text>
      <TextInput placeholderTextColor="#6F7D92" selectionColor={C.menthe} {...p} style={[s.champ, p.multiline && { minHeight: 100, textAlignVertical: "top" }, p.style]} />
      {aide ? <Text style={s.aide}>{aide}</Text> : null}
    </View>
  );
}

const TEINTES: Record<Droits["statut"], [string, string]> = {
  retour: [C.ambreClair, C.ambreTexte],
  bientot: [C.corailClair, C.corailTexte],
  garantie: [C.mentheClair, C.mentheTexte],
  finie: [C.grisClair, C.doux],
};
export const couleurStatut = (st: Droits["statut"]) => (st === "retour" ? C.ambre : st === "bientot" ? C.corail : st === "garantie" ? C.menthe : C.gris);

export function Puce({ statut, texte }: { statut: Droits["statut"]; texte: string }) {
  const [bg, fg] = TEINTES[statut];
  return (
    <View style={[s.puce, { backgroundColor: bg }]}>
      <Text style={[s.puceTxt, { color: fg }]} numberOfLines={1}>{texte}</Text>
    </View>
  );
}

// Temps de garantie restant (part de 0 à 1)
export function Barre({ reste, couleur, hauteur = 6, fond = C.grisClair }: { reste: number; couleur: string; hauteur?: number; fond?: string }) {
  const p = Math.max(0, Math.min(1, reste));
  return (
    <View style={{ height: hauteur, borderRadius: hauteur, backgroundColor: fond, overflow: "hidden" }}>
      <View style={{ width: `${p * 100}%`, height: "100%", backgroundColor: couleur, borderRadius: hauteur }} />
    </View>
  );
}

// Le ticket : papier blanc avec un bord dentelé en bas
export function Ticket({ children, style, dents = true }: { children: ReactNode; style?: ViewStyle; dents?: boolean }) {
  return (
    <View style={style}>
      <View style={[s.ticket, !dents && { borderBottomLeftRadius: R.carte, borderBottomRightRadius: R.carte }]}>{children}</View>
      {dents ? (
        <Svg width="100%" height={9} viewBox="0 0 100 9" preserveAspectRatio="none">
          <Path d={"M0 0 " + Array.from({ length: 20 }, (_, i) => `L${i * 5 + 2.5} 8 L${(i + 1) * 5} 0`).join(" ") + " Z"} fill={C.papier} />
        </Svg>
      ) : null}
    </View>
  );
}

export function Pointilles({ couleur = C.trait }: { couleur?: string }) {
  return <View style={{ borderTopWidth: 1.5, borderStyle: "dashed", borderColor: couleur, marginVertical: 12 }} />;
}

export function Choix<T extends string | number>({ options, valeur, onChange }: { options: { v: T; t: string }[]; valeur: T; onChange: (v: T) => void }) {
  return (
    <View style={s.choix}>
      {options.map((o) => {
        const actif = o.v === valeur;
        return (
          <Pressable key={String(o.v)} onPress={() => onChange(o.v)} accessibilityRole="radio" accessibilityState={{ selected: actif }}
            style={[s.choixItem, actif && { backgroundColor: C.menthe, borderColor: C.menthe }]}>
            <Text style={[s.choixTxt, actif && { color: C.fond }]}>{o.t}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// Alert.alert ne fait rien sur le web (aperçu) : on passe par les boîtes du navigateur
type BoutonAlerte = { text: string; style?: "cancel" | "destructive" | "default"; onPress?: () => void };
export function alerte(titre: string, message: string, boutons?: BoutonAlerte[]) {
  if (Platform.OS !== "web") return Alert.alert(titre, message, boutons);
  const action = boutons?.find((b) => b.style !== "cancel" && b.onPress);
  if (boutons && boutons.length > 1 && action) { if (window.confirm(titre + "\n\n" + message)) action.onPress!(); return; }
  window.alert(titre + "\n\n" + message);
  boutons?.[0]?.onPress?.();
}

export const s = StyleSheet.create({
  bouton: { minHeight: 54, borderRadius: R.bouton, alignItems: "center", justifyContent: "center", paddingHorizontal: 18 },
  boutonTxt: { fontSize: 17, fontWeight: "700" },
  label: { fontSize: 14, fontWeight: "600", color: C.pale, marginBottom: 7 },
  aide: { fontSize: 13, color: C.pale, marginTop: 6, lineHeight: 19, opacity: 0.85 },
  champ: { backgroundColor: C.fond2, borderWidth: 1, borderColor: C.bord, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 13, fontSize: 17, color: C.blanc },
  puce: { alignSelf: "flex-start", borderRadius: R.puce, paddingHorizontal: 10, paddingVertical: 4, maxWidth: "100%" },
  puceTxt: { fontSize: 13, fontWeight: "700" },
  choix: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  choixItem: { borderWidth: 1.5, borderColor: C.bord, backgroundColor: C.fond2, borderRadius: R.puce, paddingHorizontal: 14, paddingVertical: 9 },
  choixTxt: { fontSize: 15, fontWeight: "600", color: C.blanc },
  ticket: { backgroundColor: C.papier, borderTopLeftRadius: R.carte, borderTopRightRadius: R.carte, padding: 16 },
  carte: { backgroundColor: C.fond2, borderRadius: R.carte, padding: 16, borderWidth: 1, borderColor: C.bord },
  titreSection: { fontSize: 13, fontWeight: "700", color: C.pale, marginTop: 24, marginBottom: 10, letterSpacing: 0.4 },
});
