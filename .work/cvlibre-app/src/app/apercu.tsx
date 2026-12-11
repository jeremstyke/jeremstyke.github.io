// Aperçu du CV et téléchargement en PDF (partage : e-mail, WhatsApp, Fichiers...)
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { File, Paths } from "expo-file-system";
import { useMemo, useState } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import { cvHtml } from "../lib/cvhtml";
import { cvStore } from "../lib/store";
import { Aide, Bouton } from "../lib/ui";

export default function Apercu() {
  const ins = useSafeAreaInsets();
  const [cv] = cvStore.use();
  const [charge, setCharge] = useState(false);
  const [err, setErr] = useState("");
  const html = useMemo(() => cvHtml(cv, "apercu"), [cv]);
  async function pdf() {
    setCharge(true); setErr("");
    let uri = "";
    try {
      uri = (await Print.printToFileAsync({ html: cvHtml(cv, "pdf"), width: 595, height: 842 })).uri;
    } catch (e: any) { setErr("Le PDF n'a pas pu être créé. Réessayez. (" + String(e?.message || e).slice(0, 80) + ")"); setCharge(false); return; }
    // Renomme le fichier « CV Prénom Nom.pdf » ; si ça échoue, on partage le PDF tel quel.
    let partage = uri;
    try {
      const nom = ("CV " + (cv.name.trim() || "")).trim().replace(/[^\p{L}\p{N} _.-]/gu, "") + ".pdf";
      const dest = new File(Paths.cache, nom);
      if (dest.exists) dest.delete();
      new File(uri).copy(dest);
      partage = dest.uri;
    } catch {}
    try {
      if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(partage, { mimeType: "application/pdf", UTI: "com.adobe.pdf", dialogTitle: "Mon CV" });
    } catch (e: any) { setErr("Le partage du PDF n'a pas marché. Réessayez. (" + String(e?.message || e).slice(0, 80) + ")"); }
    setCharge(false);
  }
  return (
    <View style={{ flex: 1 }}>
      <WebView originWhitelist={["*"]} source={{ html }} style={{ flex: 1, backgroundColor: "#fff" }} scrollEnabled />
      <View style={{ padding: 16, paddingBottom: ins.bottom + 12 }}>
        {err ? <Aide style={{ marginBottom: 8 }}>{err}</Aide> : null}
        <Bouton titre="Télécharger en PDF" onPress={pdf} charge={charge} />
      </View>
    </View>
  );
}
