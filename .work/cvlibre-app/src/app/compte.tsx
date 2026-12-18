// Mes CV et lettres : tout est enregistré sur ce téléphone, sans compte (décision du 13 déc 2026).
import { L, EN, PAYS, PAGE } from "../lib/i18n";
import { router } from "expo-router";
import { useMemo } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View, useColorScheme } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import { carnetCV, carnetLettres, CV_MAX, LETTRES_MAX, titreCV, titreLettre } from "../lib/lettres";
import { cvHtml } from "../lib/cvhtml";
import { cvStore } from "../lib/store";
import { cvCommence } from "../lib/lettres";
import { C, R, surTheme } from "../lib/theme";
import { Aide, Bouton, Carte, Contact } from "../lib/ui";

function MiniCV() {
  const [cv] = cvStore.use();
  const html = useMemo(() => cvHtml(cv, "apercu"), [cv]);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={L("Voir l'aperçu de mon CV", "See my resume preview")} onPress={() => router.push("/apercu")} style={st.mini}>
      <WebView originWhitelist={["*"]} source={{ html }} scrollEnabled={false} pointerEvents="none" style={{ flex: 1, backgroundColor: "#fff" }} />
    </Pressable>
  );
}

export default function Compte() {
  useColorScheme(); // redessine l'écran quand le mode sombre change
  const ins = useSafeAreaInsets();
  const [cv] = cvStore.use();
  const liste = carnetLettres.use();
  const cvs = carnetCV.use();
  const aCv = cvCommence(cv);
  const maxCV = CV_MAX;
  const ouvertCV = carnetCV.ouverte()?.lid;

  // Suppression d'un CV ou d'une lettre (sur ce téléphone).
  function supprimerCV(lid?: string) {
    const cible = lid || ouvertCV;
    Alert.alert(L("Supprimer ce CV ?", "Delete this resume?"), L("Il sera effacé de ce téléphone. C'est définitif.", "It will be deleted from this phone. This cannot be undone."), [
      { text: L("Annuler", "Cancel"), style: "cancel" },
      { text: L("Supprimer", "Delete"), style: "destructive", onPress: async () => {
        if (!cible) return;
        await carnetCV.retirer(cible);
      } },
    ]);
  }
  // Nouveau CV : 10 au maximum. Il reprend le modèle, la couleur, la photo et les coordonnées.
  async function nouveauCV() {
    if (cvs.length >= maxCV) { Alert.alert(L("10 CV maximum", "10 resumes maximum"), L("Supprimez un CV pour en créer un nouveau.", "Delete a resume to create a new one.")); return; }
    await carnetCV.nouveau(); router.push("/cv");
  }
  async function ouvrirCV(lid: string) { await carnetCV.ouvrir(lid); }
  function supprimerLettre(lid: string) {
    Alert.alert(L("Supprimer cette lettre ?", "Delete this letter?"), L("Elle sera effacée de ce téléphone. C'est définitif.", "It will be deleted from this phone. This cannot be undone."), [
      { text: L("Annuler", "Cancel"), style: "cancel" },
      { text: L("Supprimer", "Delete"), style: "destructive", onPress: async () => {
        await carnetLettres.retirer(lid);
      } },
    ]);
  }
  // Nouvelle lettre : 10 au maximum. Les autres lettres restent sur le téléphone.
  async function nouvelleLettre() {
    if (liste.length >= LETTRES_MAX) { Alert.alert(L("10 lettres maximum", "10 letters maximum"), L("Supprimez une lettre pour en écrire une nouvelle.", "Delete a letter to write a new one.")); return; }
    await carnetLettres.nouveau(); router.push("/lettre");
  }
  async function ouvrirLettre(lid: string) { await carnetLettres.ouvrir(lid); router.push("/lettre"); }

  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: ins.bottom + 30 }}>
      <Aide style={{ marginTop: 0, marginBottom: 14 }}>{L("Vos CV et vos lettres sont enregistrés sur ce téléphone, sans compte. Pensez à garder vos PDF.", "Your resumes and letters are saved on this phone, with no account. Remember to keep your PDFs.")}</Aide>
      <Text style={st.titre}>{(cvs.length > 1 ? L("Mes CV ", "My resumes ") : L("Mon CV ", "My resume ")) + cvs.length + "/" + maxCV}</Text>
      <Aide style={{ marginTop: -4, marginBottom: 10 }}>{L("Jusqu'à 10 CV (un par poste visé, par exemple).", "Up to 10 resumes (one per job type, for example).")}</Aide>
      {aCv ? (
        <Carte>
          <View style={{ flexDirection: "row", gap: 14 }}>
            <MiniCV />
            <View style={{ flex: 1, justifyContent: "center" }}>
              <Text style={st.nom} numberOfLines={2}>{cv.name.trim() || L("Mon CV", "My resume")}</Text>
              {cv.title.trim() ? <Text style={st.sous} numberOfLines={2}>{cv.title.trim()}</Text> : null}
            </View>
          </View>
          <View style={{ flexDirection: "row", gap: 10, marginTop: 14 }}>
            <Bouton titre={L("Modifier", "Edit")} onPress={() => router.push("/cv")} style={{ flex: 1 }} />
            <Bouton titre={L("Aperçu et PDF", "Preview and PDF")} type="contour" onPress={() => router.push("/apercu")} style={{ flex: 1.3 }} />
          </View>
          <Bouton titre={L("Supprimer ce CV", "Delete this resume")} type="lien" couleurTexte={C.rouge} onPress={() => supprimerCV()} style={{ marginTop: 6 }} />
          {cvs.filter((x) => x.lid !== ouvertCV).map((x) => (
            <View key={x.lid} style={[st.ligne, st.sep]}>
              <View style={{ flex: 1 }}>
                <Text style={st.lt} numberOfLines={1}>{titreCV(x.data)}</Text>
              </View>
              <Bouton titre={L("Ouvrir", "Open")} type="lien" onPress={() => ouvrirCV(x.lid)} />
              <Bouton titre={L("Supprimer", "Delete")} type="lien" couleurTexte={C.rouge} onPress={() => supprimerCV(x.lid)} />
            </View>
          ))}
          <Bouton titre={L("Nouveau CV", "New resume")} type="contour" onPress={nouveauCV} style={{ marginTop: 10 }} />
        </Carte>
      ) : (
        <Carte>
          <Aide style={{ marginTop: 0, marginBottom: 12 }}>{L("Vous n'avez pas encore commencé de CV.", "You have not started a resume yet.")}</Aide>
          <Bouton titre={L("Créer mon CV", "Build my resume")} onPress={() => router.push("/cv")} />
        </Carte>
      )}

      <Text style={st.titre}>{L("Mes lettres de motivation ", "My cover letters ") + liste.length + "/" + LETTRES_MAX}</Text>
      <Aide style={{ marginTop: -4, marginBottom: 10 }}>{L("Jusqu'à 10 lettres de motivation.", "Up to 10 cover letters.")}</Aide>
      <Carte>
        {liste.map((l, k) => (
          <View key={l.lid} style={[st.ligne, k ? st.sep : null]}>
            <View style={{ flex: 1 }}>
              <Text style={st.lt} numberOfLines={1}>{titreLettre(l.data)}</Text>
            </View>
            <Bouton titre={L("Ouvrir", "Open")} type="lien" onPress={() => ouvrirLettre(l.lid)} />
            <Bouton titre={L("Supprimer", "Delete")} type="lien" couleurTexte={C.rouge} onPress={() => supprimerLettre(l.lid)} />
          </View>
        ))}
        <Bouton titre={liste.length ? L("Nouvelle lettre", "New letter") : L("Écrire une lettre", "Write a letter")} type="contour" onPress={nouvelleLettre} style={{ marginTop: liste.length ? 10 : 0 }} />
      </Carte>

      <Contact style={{ marginTop: 10 }} />
    </ScrollView>
  );
}

const fabrique_st = () => StyleSheet.create({
  titre: { fontSize: 15, fontWeight: "800", color: C.encre2, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 8, marginTop: 4 },
  mini: { width: 112, height: 158, borderRadius: 8, overflow: "hidden", borderWidth: 1, borderColor: C.trait, backgroundColor: "#fff" },
  nom: { fontSize: 19, fontWeight: "800", color: C.encre },
  sous: { fontSize: 15, color: C.encre2, marginTop: 3 },
  etat: { fontSize: 13, color: C.gris, marginTop: 8 },
  ligne: { flexDirection: "row", alignItems: "center", gap: 8 },
  sep: { borderTopWidth: 1, borderTopColor: C.trait, marginTop: 10, paddingTop: 10 },
  lt: { fontSize: 16, fontWeight: "700", color: C.encre },
});
let st = fabrique_st();
surTheme(() => { st = fabrique_st(); });

// R est gardé pour harmoniser les arrondis si besoin
void R;
