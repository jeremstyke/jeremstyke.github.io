// Carte « Crée ton compte » proposée au fil du parcours (2 janv. 2027) : accueil, livre de bébé, Famille, après une photo.
// Disparaît une fois le compte créé ; « Plus tard » la cache quelques jours.
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Pressable, View } from "react-native";
import { peutProposer, plusTard } from "../lib/compte";
import { useStore } from "../lib/store";
import { C } from "../lib/theme";
import { T } from "./ui";

const TEXTES: Record<string, [string, string, string]> = {
  accueil: ["☁️", "Ne perds jamais le suivi", "Crée ton compte gratuit : tout est sauvegardé, même si tu changes de téléphone."],
  livre: ["📸", "Garde ses photos pour toujours", "Avec un compte, le livre de bébé te suit sur tous tes téléphones."],
  famille: ["🔐", "Sauvegarde le suivi", "Un e-mail, un code, et tu retrouves tout sur un nouveau téléphone."],
};

export function CarteCompte({ ou, style, jours = 3 }: { ou: "accueil" | "livre" | "famille"; style?: any; jours?: number }) {
  const compte = useStore((e) => e.compte);
  const [voir, setVoir] = useState(false);
  useFocusEffect(useCallback(() => { peutProposer(ou === "famille" ? 0 : jours).then(setVoir); }, [compte, ou, jours]));
  if (!voir || compte) return null;
  const [e, titre, texte] = TEXTES[ou];
  return (
    <View style={[{ backgroundColor: C.violetPale, borderRadius: 22, padding: 16, gap: 10 }, style]}>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
        <T style={{ fontSize: 28 }}>{e}</T>
        <View style={{ flex: 1 }}><T f="titre" style={{ fontSize: 16 }}>{titre}</T><T style={{ color: C.doux, fontSize: 13 }}>{texte}</T></View>
      </View>
      <View style={{ flexDirection: "row", gap: 10 }}>
        <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: "/compte", params: { raison: ou } })} style={{ flex: 1, minHeight: 44, borderRadius: 14, backgroundColor: C.violet, alignItems: "center", justifyContent: "center" }}><T f="gras" style={{ color: C.blanc }}>Créer mon compte</T></Pressable>
        {ou !== "famille" && <Pressable accessibilityRole="button" onPress={() => { plusTard(); setVoir(false); }} style={{ minHeight: 44, paddingHorizontal: 14, justifyContent: "center" }}><T f="gras" style={{ color: C.doux }}>Plus tard</T></Pressable>}
      </View>
    </View>
  );
}
