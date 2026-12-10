// J'ai une panne : ce à quoi on a droit, puis la lettre de réclamation rédigée par l'IA
import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, Share, Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import * as Clipboard from "expo-clipboard";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { type Achat, aujourdhui, dateLongue, droits, lire } from "../../lib/achats";
import { partagerDossier } from "../../lib/dossier";
import { ErreurIA, ecrireLettre } from "../../lib/ia";
import { C } from "../../lib/theme";
import { Bouton, Champ, Choix, s, alerte } from "../../lib/ui";

export default function Panne() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [a, setA] = useState<Achat | null>(null);
  const [panne, setPanne] = useState("");
  const [demande, setDemande] = useState("réparation ou remplacement");
  const [nom, setNom] = useState("");
  const [lettre, setLettre] = useState("");
  const [enCours, setEnCours] = useState(false);
  const [pdf, setPdf] = useState(false);

  useEffect(() => {
    lire(id).then(setA);
    AsyncStorage.getItem("mg_nom").then((n) => n && setNom(n));
  }, [id]);
  if (!a) return null;
  const d = droits(a);
  const t = aujourdhui();
  const legale = t <= d.finLegale;
  const commerciale = d.finCommerciale && t <= d.finCommerciale;
  const retour = d.finRetour && t <= d.finRetour;

  async function rediger() {
    if (panne.trim().length < 8) return alerte("Décrivez la panne", "En une phrase : ce qui ne marche plus et depuis quand. Par exemple « le tambour ne tourne plus depuis le 2 décembre ».");
    setEnCours(true);
    if (nom.trim()) AsyncStorage.setItem("mg_nom", nom.trim());
    try {
      const r = await ecrireLettre(a!, panne.trim(), demande, nom.trim());
      setLettre(r.lettre);
    } catch (e) {
      alerte("Lettre non rédigée", e instanceof ErreurIA ? e.message.replace("lectures gratuites", "lettres gratuites").replace("remplir l'achat à la main", "écrire la lettre vous-même") : "Réessayez dans un instant.");
    }
    setEnCours(false);
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView style={{ backgroundColor: C.fond }} contentContainerStyle={{ padding: 16, paddingBottom: 60 }} keyboardShouldPersistTaps="handled">
        <Text style={{ fontSize: 22, fontWeight: "800", color: C.blanc, marginBottom: 12 }}>{a.produit}</Text>

        <View style={[s.carte, { backgroundColor: legale || commerciale ? C.mentheClair : C.ambreClair, borderColor: "transparent" }]}>
          <Text style={{ fontSize: 17, fontWeight: "800", color: legale || commerciale ? C.mentheTexte : C.ambreTexte, marginBottom: 6 }}>
            {legale ? "Vous avez droit à une réparation ou un remplacement gratuit" : commerciale ? "La garantie du fabricant vous couvre encore" : "La garantie légale est terminée"}
          </Text>
          <Text style={{ fontSize: 15, color: C.encre, lineHeight: 22 }}>
            {legale
              ? "La garantie légale de conformité court jusqu'au " + dateLongue(d.finLegale) + ". C'est au vendeur" + (a.magasin ? " (" + a.magasin + ")" : "") + " de réparer ou de remplacer le produit, sans frais pour vous. Vous n'avez pas à prouver que la panne existait à l'achat : la loi le présume pendant ces 2 ans. S'il ne peut ni réparer ni remplacer, vous pouvez demander une baisse du prix ou le remboursement."
              : commerciale
                ? "La garantie commerciale court jusqu'au " + dateLongue(d.finCommerciale!) + ". Ses conditions sont celles écrites sur la carte de garantie ou le site du fabricant. Contactez d'abord le vendeur ou le service client de la marque."
                : "Il reste la garantie des vices cachés : si un défaut grave, invisible à l'achat, rend le produit inutilisable, vous avez 2 ans à partir de sa découverte pour agir. C'est plus difficile à faire valoir : la lettre restera prudente."}
          </Text>
          {retour ? <Text style={{ fontSize: 15, color: C.encre, lineHeight: 22, marginTop: 8 }}>Vous pouvez aussi simplement le renvoyer jusqu'au {dateLongue(d.finRetour!)} (délai de rétractation de 14 jours).</Text> : null}
        </View>

        {!lettre ? (
          <View style={{ marginTop: 20 }}>
            <Champ label="Que se passe-t-il ?" value={panne} onChangeText={setPanne} multiline placeholder="Ex. : le tambour ne tourne plus et l'écran affiche le code 3E depuis le 2 décembre" />
            <Text style={s.label}>Ce que vous demandez</Text>
            <Choix options={[{ v: "réparation ou remplacement", t: "Réparation ou remplacement" }, { v: "réparation", t: "Réparation" }, { v: "remplacement", t: "Remplacement" }, { v: "remboursement", t: "Remboursement" }]} valeur={demande} onChange={setDemande} />
            <View style={{ height: 14 }} />
            <Champ label="Votre nom (pour signer)" value={nom} onChangeText={setNom} placeholder="Facultatif, reste sur votre téléphone" autoCapitalize="words" />
            <Bouton titre="Rédiger la lettre au vendeur" onPress={rediger} charge={enCours} />
            <Text style={[s.aide, { textAlign: "center" }]}>Rédigée par l'IA en quelques secondes. Relisez-la avant de l'envoyer.</Text>
          </View>
        ) : (
          <View style={{ marginTop: 20 }}>
            <Text style={s.titreSection}>VOTRE LETTRE</Text>
            <View style={s.carte}><Text selectable style={{ fontSize: 15, color: C.blanc, lineHeight: 22 }}>{lettre}</Text></View>
            <Text style={[s.aide, { marginBottom: 14 }]}>Complétez ce qui est entre crochets. Envoyez-la par e-mail ou en lettre recommandée, avec la preuve d'achat.</Text>
            <View style={{ gap: 10 }}>
              <Bouton titre="Copier la lettre" onPress={async () => { await Clipboard.setStringAsync(lettre); alerte("Copiée", "Collez-la dans un e-mail au vendeur."); }} />
              <Bouton titre="Envoyer ou partager" type="contour" onPress={() => Share.share({ message: lettre })} />
              <Bouton titre="Dossier SAV complet (PDF)" type="contour" charge={pdf}
                onPress={async () => { setPdf(true); try { await partagerDossier(a, lettre); } catch { alerte("PDF impossible", "Réessayez."); } setPdf(false); }} />
              <Bouton titre="Refaire la lettre" type="lien" onPress={() => setLettre("")} />
            </View>
          </View>
        )}
        <Text style={[s.aide, { marginTop: 24 }]}>Ces informations résument la loi française (Code de la consommation, articles L217-3 et suivants ; Code civil, articles 1641 et suivants). Elles ne remplacent pas l'avis d'un juriste. En cas de blocage, une association de consommateurs ou le médiateur du vendeur peut vous aider.</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
