// Écran CVLibre+ : achat unique, sans abonnement.
import { router } from "expo-router";
import { useState } from "react";
import { Alert, Linking, ScrollView, Text, View } from "react-native";
import { usePro } from "../lib/pro";
import { C } from "../lib/theme";
import { Aide, Bouton, Carte } from "../lib/ui";

const AVANTAGES = ["17 modèles de CV, dont 13 réservés à CVLibre+ (Duo, Aurore, Affiche, Prestige...)", "Les 8 couleurs", "CV illimités (un par poste visé)", "Lettres de motivation illimitées", "IA illimitée (avec un compte gratuit)", "Export Word du CV et des lettres", "Un seul paiement, à vie, sans abonnement", "Aussi valable sur cvlibre.com, avec le même compte"];

export default function Pro() {
  const { pro, prix, acheter, restaurer, occupe } = usePro();
  const [err, setErr] = useState("");
  async function go() { setErr(""); const m = await acheter(); if (m) setErr(m); else if (router.canGoBack()) router.back(); }
  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <View style={{ backgroundColor: C.bleu, borderRadius: 22, padding: 20, marginBottom: 16 }}>
        <Text style={{ color: "#c9d6ff", fontSize: 13, fontWeight: "800", letterSpacing: 0.5 }}>CVLIBRE+</Text>
        <Text style={{ color: "#fff", fontSize: 23, fontWeight: "900", marginTop: 4, lineHeight: 28 }}>Plus de modèles, plus de CV, plus de lettres, pour {prix}</Text>
      </View>
      {pro ? <Carte><Text style={{ fontSize: 17, fontWeight: "800", color: C.encre }}>CVLibre+ est activé</Text><Aide style={{ marginTop: 4 }}>Merci ! Tous les modèles, toutes les couleurs, les CV et les lettres illimités, l'IA illimitée (connectez-vous à votre compte) et l'export Word sont débloqués.</Aide></Carte> : null}
      <Carte>
        {AVANTAGES.map((a) => <Text key={a} style={{ fontSize: 16, color: C.encre, lineHeight: 26 }}>✓  {a}</Text>)}
      </Carte>
      {!pro ? <Bouton titre={occupe ? "Un instant…" : "Débloquer pour " + prix} onPress={go} desactive={occupe} /> : null}
      {err ? <Aide style={{ color: C.rouge, textAlign: "center", marginTop: 10 }}>{err}</Aide> : null}
      <Bouton titre="Restaurer mes achats" type="lien" onPress={async () => { const ok = await restaurer(); Alert.alert(ok ? "Achat retrouvé" : "Aucun achat trouvé", ok ? "CVLibre+ est activé." : "Aucun achat CVLibre+ sur ce compte Apple."); }} style={{ marginTop: 10 }} />
      <Aide style={{ textAlign: "center", marginTop: 12, fontSize: 12 }}>Paiement unique débité sur votre compte Apple. Pas d'abonnement.</Aide>
      <View style={{ flexDirection: "row", justifyContent: "center", gap: 18, marginTop: 8 }}>
        <Text style={{ color: C.encre2, fontSize: 12, textDecorationLine: "underline" }} onPress={() => Linking.openURL("https://www.apple.com/legal/internet-services/itunes/dev/stdeula/")}>Conditions d'utilisation</Text>
        <Text style={{ color: C.encre2, fontSize: 12, textDecorationLine: "underline" }} onPress={() => Linking.openURL("https://cvlibre.com/confidentialite/")}>Confidentialité</Text>
      </View>
    </ScrollView>
  );
}
