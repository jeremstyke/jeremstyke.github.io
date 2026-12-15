// Aperçu du CV et téléchargement en PDF (partage : e-mail, WhatsApp, Fichiers...)
import * as Print from "expo-print";
import { demanderNom, partagerPdf } from "../lib/pdf";
import { apresPdf, useMention } from "../lib/partage";
import { useMemo, useState } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import { cvHtml } from "../lib/cvhtml";
import { cvStore } from "../lib/store";
import { Aide, Bouton } from "../lib/ui";
import { router } from "expo-router";
import { usePro } from "../lib/pro";
import { cvDocx, partagerWord } from "../lib/word";

export default function Apercu() {
  const ins = useSafeAreaInsets();
  const [cv] = cvStore.use();
  const [charge, setCharge] = useState(false);
  const [err, setErr] = useState(""), [wordC, setWordC] = useState(false);
  const { pro } = usePro();
  const [mention, setMention] = useMention();
  const html = useMemo(() => cvHtml(cv, "apercu"), [cv, mention]);
  async function pdf() {
    const nom = await demanderNom("Enregistrer mon CV", ("CV " + cv.name.trim()).trim());
    if (nom === null) return;
    setCharge(true); setErr("");
    try {
      const { uri } = await Print.printToFileAsync({ html: cvHtml(cv, "pdf"), width: 595, height: 842 });
      await partagerPdf(uri, nom, "Mon CV"); apresPdf();
    } catch (e: any) { setErr("Le PDF n'a pas pu être créé. Réessayez. (" + String(e?.message || e).slice(0, 80) + ")"); }
    setCharge(false);
  }
  // Export Word, réservé à CVLibre+.
  async function word() {
    if (!pro) return;
    
    const nom = await demanderNom("Enregistrer mon CV", ("CV " + cv.name.trim()).trim());
    if (nom === null) return;
    setWordC(true);
    try { await partagerWord(cvDocx(cv), nom, "Mon CV"); }
    catch (e: any) { setErr("Le fichier Word n'a pas pu être créé. Réessayez. (" + String(e?.message || e).slice(0, 80) + ")"); }
    setWordC(false);
  }
  return (
    <View style={{ flex: 1 }}>
      <WebView originWhitelist={["*"]} source={{ html }} style={{ flex: 1, backgroundColor: "#fff" }} scrollEnabled />
      <View style={{ padding: 16, paddingBottom: ins.bottom + 12 }}>
        {err ? <Aide style={{ marginBottom: 8 }}>{err}</Aide> : null}
        <View style={{ flexDirection: "row", gap: 10 }}>
          <Bouton titre="Télécharger en PDF" onPress={pdf} charge={charge} style={{ flex: 2 }} />
          {pro ? <Bouton titre="Word" type="contour" onPress={word} charge={wordC} style={{ flex: 1 }} /> : null}
        </View>
        <Bouton titre={mention ? "Retirer la mention « Créé avec CVLibre »" : "Remettre la mention « Créé avec CVLibre »"} type="lien" onPress={() => setMention(!mention)} style={{ marginTop: 4 }} />
      </View>
    </View>
  );
}
