// PDF : demande le nom du fichier (iOS), le renomme, puis ouvre le partage. Si le renommage échoue, le PDF part tel quel.
import { Alert } from "react-native";
import * as Sharing from "expo-sharing";
import { File, Paths } from "expo-file-system";

export function demanderNom(titre: string, defaut: string): Promise<string | null> {
  return new Promise((ok) => {
    Alert.prompt(titre, "Nom du fichier PDF", [
      { text: "Annuler", style: "cancel", onPress: () => ok(null) },
      { text: "Enregistrer", onPress: (v?: string) => ok((v || "").trim() || defaut) },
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
    partage = dest.uri;
  } catch {}
  if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(partage, { mimeType: "application/pdf", UTI: "com.adobe.pdf", dialogTitle: titre });
}
