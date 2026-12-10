// Photos des tickets : prises avec l'appareil photo ou choisies dans la photothèque,
// réduites, puis gardées dans le dossier de l'app (jamais envoyées ailleurs, sauf pour la lecture par l'IA).
import * as ImagePicker from "expo-image-picker";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { Directory, File, Paths } from "expo-file-system";
import { Platform } from "react-native";

export type Photo = { uri: string; dataUrl: string };

export async function prendre(source: "camera" | "photos"): Promise<Photo | null> {
  if (source === "camera") {
    const p = await ImagePicker.requestCameraPermissionsAsync();
    if (!p.granted) throw new Error("camera");
  }
  const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ["images"], quality: 1, allowsEditing: false };
  const r = source === "camera" ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
  if (r.canceled || !r.assets?.[0]) return null;
  const a = r.assets[0];
  // Taille raisonnable : assez nette pour lire un ticket, assez légère pour l'envoyer vite
  const largeur = a.width && a.height && a.width > a.height ? 1800 : 1400;
  const ctx = ImageManipulator.manipulate(a.uri);
  if ((a.width || 9999) > largeur) ctx.resize({ width: largeur });
  const img = await ctx.renderAsync();
  const res = await img.saveAsync({ format: SaveFormat.JPEG, compress: 0.72, base64: true });
  const dataUrl = "data:image/jpeg;base64," + res.base64;
  return { uri: await garder(res.uri, dataUrl), dataUrl };
}

// Copie la photo dans le dossier de l'app (sur le web, on garde l'image elle-même)
async function garder(uri: string, dataUrl: string) {
  if (Platform.OS === "web") return dataUrl;
  const dossier = new Directory(Paths.document, "tickets");
  if (!dossier.exists) dossier.create({ idempotent: true });
  const f = new File(dossier, Date.now() + "-" + Math.random().toString(36).slice(2, 8) + ".jpg");
  await new File(uri).copy(f);
  return f.uri;
}

export function effacer(uris: string[]) {
  if (Platform.OS === "web") return;
  for (const u of uris) {
    try { const f = new File(u); if (f.exists) f.delete(); } catch {}
  }
}

export async function enBase64(uri: string) {
  if (uri.startsWith("data:")) return uri;
  try { return "data:image/jpeg;base64," + (await new File(uri).base64()); } catch { return ""; }
}
