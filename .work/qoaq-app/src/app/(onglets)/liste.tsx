// Onglet « Mes envies » : la liste d'envies perso à partager par un lien.
// 19 déc 2026 (Jeremy) : le tableau « liste de vœux en famille » est retiré, on garde seulement Ma liste d'envies.
import { View } from "react-native";
import { C } from "../../lib/theme";
import { Entete } from "../../lib/ui";
import Envies from "../envies";

export default function Liste() {
  return (
    <View style={{ flex: 1, backgroundColor: C.fond }}>
      <Entete titre="Ma liste d'envies" sous="Écris tes envies et envoie le lien : la personne qui t'a tiré au sort la voit et sait quoi t'offrir." />
      <Envies />
    </View>
  );
}
