// Accueil : créer son CV, sa lettre, et (si on veut) son compte
import { router } from "expo-router";
import { ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { cvStore } from "../lib/store";
import { C } from "../lib/theme";
import { Aide, Bouton, Carte } from "../lib/ui";

export default function Accueil() {
  const ins = useSafeAreaInsets();
  const [cv] = cvStore.use();
  const commence = !!(cv.name || cv.title || cv.exp.some((e) => e.role));
  return (
    <ScrollView contentContainerStyle={{ padding: 20, paddingTop: ins.top + 24, paddingBottom: ins.bottom + 30 }}>
      <Text style={{ fontSize: 34, fontWeight: "900", color: C.encre }}>CV<Text style={{ color: C.bleu, fontWeight: "400" }}>libre</Text></Text>
      <Text style={{ fontSize: 18, color: C.encre2, marginTop: 6, marginBottom: 24, lineHeight: 25 }}>Votre CV et votre lettre de motivation, gratuitement, sans inscription.</Text>
      <Carte>
        <Text style={{ fontSize: 21, fontWeight: "800", color: C.encre }}>{commence ? "Mon CV" : "Créer mon CV"}</Text>
        <Aide style={{ marginBottom: 14 }}>{commence ? (cv.name || "Votre CV") + " · modèle " + cv.tpl : "Remplissez les cases ou importez votre ancien CV. L'aperçu se met à jour, puis vous le téléchargez en PDF."}</Aide>
        <Bouton titre={commence ? "Continuer mon CV" : "Créer mon CV"} onPress={() => router.push("/cv")} />
        {commence ? <Bouton titre="Voir l'aperçu et le PDF" type="lien" onPress={() => router.push("/apercu")} style={{ marginTop: 6 }} /> : null}
      </Carte>
      <Carte>
        <Text style={{ fontSize: 21, fontWeight: "800", color: C.encre }}>Lettre de motivation</Text>
        <Aide style={{ marginBottom: 14 }}>Écrivez votre lettre, et faites-la reformuler par l'IA si vous voulez.</Aide>
        <Bouton titre="Écrire ma lettre" type="contour" onPress={() => router.push("/lettre")} />
      </Carte>
      <Carte>
        <Text style={{ fontSize: 21, fontWeight: "800", color: C.encre }}>Mon compte (facultatif)</Text>
        <Aide style={{ marginBottom: 14 }}>Pour garder votre CV en ligne et le retrouver sur cvlibre.com ou un autre téléphone.</Aide>
        <Bouton titre="Mon compte" type="contour" onPress={() => router.push("/compte")} />
      </Carte>
      <Aide style={{ textAlign: "center", marginTop: 8 }}>Tout reste sur votre téléphone, sauf ce que vous choisissez d'envoyer.</Aide>
    </ScrollView>
  );
}
