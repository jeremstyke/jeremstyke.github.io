// Réglages : rappels, lectures restantes, confidentialité, effacement des données
import { useEffect, useState } from "react";
import { Linking, Platform, ScrollView, Text, View } from "react-native";
import * as Notifications from "expo-notifications";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { autoriserRappels, enregistrer, lister, toutEffacer } from "../lib/achats";
import { quota } from "../lib/ia";
import { effacer } from "../lib/photos";
import { C } from "../lib/theme";
import { Bouton, s, alerte } from "../lib/ui";

export default function Reglages() {
  const [rappels, setRappels] = useState<boolean | null>(null);
  const [q, setQ] = useState<Awaited<ReturnType<typeof quota>>>(null);

  useEffect(() => {
    if (Platform.OS !== "web") Notifications.getPermissionsAsync().then((p) => setRappels(p.granted)).catch(() => setRappels(false));
    quota().then(setQ);
  }, []);

  async function activer() {
    const ok = await autoriserRappels();
    setRappels(ok);
    if (ok) { for (const a of await lister()) await enregistrer(a); alerte("Rappels activés", "Vous serez prévenu avant la fin des délais de retour et des garanties."); }
    else alerte("Rappels bloqués", "Autorisez les notifications pour Mes garanties dans les Réglages de l'iPhone.", [{ text: "Plus tard" }, { text: "Ouvrir les Réglages", onPress: () => Linking.openSettings() }]);
  }

  function toutSupprimer() {
    alerte("Effacer toutes vos données ?", "Tous vos achats et leurs photos seront supprimés de ce téléphone. Cette action est définitive.", [
      { text: "Annuler", style: "cancel" },
      { text: "Tout effacer", style: "destructive", onPress: async () => {
        const l = await lister(); l.forEach((a) => effacer(a.photos));
        await toutEffacer(); await AsyncStorage.removeItem("mg_nom");
        alerte("C'est fait", "Toutes vos données ont été effacées.");
      } },
    ]);
  }

  return (
    <ScrollView style={{ backgroundColor: C.fond }} contentContainerStyle={{ padding: 16, paddingBottom: 50 }}>
      <Text style={s.titreSection}>RAPPELS</Text>
      <View style={s.carte}>
        <Text style={{ fontSize: 16, color: C.blanc, lineHeight: 22 }}>
          {rappels ? "Activés. Vous êtes prévenu 3 jours avant la fin d'un délai de retour, puis 1 mois et 1 semaine avant la fin d'une garantie." : "Les rappels vous préviennent avant la fin d'un délai de retour ou d'une garantie."}
        </Text>
        {rappels === false ? <Bouton titre="Activer les rappels" onPress={activer} style={{ marginTop: 12 }} /> : null}
      </View>

      <Text style={s.titreSection}>LECTURES PAR L'IA CE MOIS-CI</Text>
      <View style={s.carte}>
        {q ? (
          <Text style={{ fontSize: 16, color: C.blanc, lineHeight: 22 }}>
            Tickets : <Text style={{ fontWeight: "700" }}>{q.lectures} sur {q.max_lectures}</Text> restants{"\n"}
            Lettres : <Text style={{ fontWeight: "700" }}>{q.lettres} sur {q.max_lettres}</Text> restantes
          </Text>
        ) : <Text style={{ fontSize: 15, color: C.pale }}>Connectez-vous à Internet pour voir ce qu'il vous reste.</Text>}
        <Text style={[s.aide, { marginTop: 8 }]}>Le compteur repart le 1er de chaque mois. Vous pouvez toujours ajouter un achat à la main, sans limite.</Text>
      </View>

      <Text style={s.titreSection}>VOS DONNÉES</Text>
      <View style={s.carte}>
        <Text style={{ fontSize: 15, color: C.blanc, lineHeight: 22 }}>
          Pas de compte. Vos achats, photos et lettres restent sur ce téléphone. Seule la photo d'un ticket que vous faites lire, ou les informations d'une lettre que vous demandez, sont envoyées à notre serveur et à notre fournisseur d'IA le temps de la lecture ; nous ne les gardons pas. Pensez à la sauvegarde iCloud de votre iPhone pour ne rien perdre.
        </Text>
      </View>
      <Bouton titre="Effacer toutes mes données" type="danger" onPress={toutSupprimer} style={{ marginTop: 16 }} />
      <Text style={[s.aide, { textAlign: "center", marginTop: 24 }]}>Mes garanties, version 1.0</Text>
    </ScrollView>
  );
}
