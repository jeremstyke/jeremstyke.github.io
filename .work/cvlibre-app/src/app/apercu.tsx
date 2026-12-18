// Aperçu du CV et téléchargement en PDF (partage : e-mail, WhatsApp, Fichiers...)
import { L, EN, PAYS, PAGE } from "../lib/i18n";
import * as Print from "expo-print";
import { demanderNom, partagerPdf } from "../lib/pdf";
import { stat } from "../lib/stats";
import { useMemo, useState } from "react";
import { View, useColorScheme } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import { cvHtml } from "../lib/cvhtml";
import { cvStore } from "../lib/store";
import { Aide, Bouton } from "../lib/ui";
import { router } from "expo-router";
import { cvDocx, partagerWord } from "../lib/word";

export default function Apercu() {
  useColorScheme(); // redessine l'écran quand le mode sombre change
  const ins = useSafeAreaInsets();
  const [cv] = cvStore.use();
  const [charge, setCharge] = useState(false);
  const [err, setErr] = useState(""), [wordC, setWordC] = useState(false);
  const html = useMemo(() => cvHtml(cv, "apercu"), [cv]);
  async function pdf() {
    const nom = await demanderNom(L("Enregistrer mon CV", "Save my resume"), (L("CV ", "Resume ") + cv.name.trim()).trim());
    if (nom === null) return;
    setCharge(true); setErr("");
    try {
      const { uri } = await Print.printToFileAsync({ html: cvHtml(cv, "pdf"), width: PAGE.width, height: PAGE.height });
      await partagerPdf(uri, nom, L("Mon CV", "My resume")); stat("pdf", "/cv");
    } catch (e: any) { setErr(L("Le PDF n'a pas pu être créé. Réessayez. (", "The PDF could not be created. Please try again. (") + String(e?.message || e).slice(0, 80) + ")"); }
    setCharge(false);
  }
  // Export Word (gratuit).
  async function word() {
    
    const nom = await demanderNom(L("Enregistrer mon CV", "Save my resume"), (L("CV ", "Resume ") + cv.name.trim()).trim());
    if (nom === null) return;
    setWordC(true);
    try { await partagerWord(cvDocx(cv), nom, L("Mon CV", "My resume")); stat("word", "/cv"); }
    catch (e: any) { setErr(L("Le fichier Word n'a pas pu être créé. Réessayez. (", "The Word file could not be created. Please try again. (") + String(e?.message || e).slice(0, 80) + ")"); }
    setWordC(false);
  }
  return (
    <View style={{ flex: 1 }}>
      <WebView originWhitelist={["*"]} source={{ html }} style={{ flex: 1, backgroundColor: "#fff" }} scrollEnabled />
      <View style={{ padding: 16, paddingBottom: ins.bottom + 12 }}>
        {err ? <Aide style={{ marginBottom: 8 }}>{err}</Aide> : null}
        <View style={{ flexDirection: "row", gap: 10 }}>
          <Bouton titre={L("Télécharger en PDF", "Download PDF")} onPress={pdf} charge={charge} style={{ flex: 2 }} />
          <Bouton titre="Word" type="contour" onPress={word} charge={wordC} style={{ flex: 1 }} />
        </View>
      </View>
    </View>
  );
}
