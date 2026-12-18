// PDF : demande le nom du fichier (iOS), le renomme, puis ouvre le partage. Si le renommage échoue, le PDF part tel quel.
import { L, EN, PAYS, PAGE } from "./i18n";
import { Alert } from "react-native";
import * as Sharing from "expo-sharing";
import { File, Paths } from "expo-file-system";
import * as StoreReview from "expo-store-review";

// Après un téléchargement, iOS propose de noter l'appli (fenêtre Apple, limitée par iOS à 3 fois par an).
export function demanderNote() {
  setTimeout(() => { StoreReview.isAvailableAsync().then((ok) => { if (ok) StoreReview.requestReview().catch(() => {}); }).catch(() => {}); }, 800);
}

export function demanderNom(titre: string, defaut: string): Promise<string | null> {
  return new Promise((ok) => {
    Alert.prompt(titre, L("Nom du fichier", "File name"), [
      { text: L("Annuler", "Cancel"), style: "cancel", onPress: () => ok(null) },
      { text: L("Enregistrer", "Save"), onPress: (v?: string) => ok((v || "").trim() || defaut) },
    ], "plain-text", defaut);
  });
}

export async function partagerPdf(uri: string, nom: string, titre: string) {
  let partage = uri;
  try {
    const propre = nom.replace(/\.pdf$/i, "").replace(/[^\p{L}\p{N} _.'-]/gu, "").trim().slice(0, 80) || "Document";
    const dest = new File(Paths.cache, propre + ".pdf");
    if (dest.exists) dest.delete();
    new File(uri).copy(dest);
    // Les espaces du nom doivent être encodés, sinon iOS refuse l'accès au fichier.
    partage = dest.uri.includes(" ") ? encodeURI(dest.uri) : dest.uri;
  } catch {}
  if (!(await Sharing.isAvailableAsync())) return;
  const opts = { mimeType: "application/pdf", UTI: "com.adobe.pdf", dialogTitle: titre };
  try { await Sharing.shareAsync(partage, opts); }
  catch (e) { if (partage === uri) throw e; await Sharing.shareAsync(uri, opts); }
  demanderNote();
}
