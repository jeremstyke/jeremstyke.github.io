// Photos du livre de bébé (2 janv. 2027). Stockage privé : seul un membre de la famille peut envoyer ou voir ses photos.
// Chaque photo est réduite (1280 px, JPEG ~70 %, environ 200 Ko) pour rester nette sur un téléphone sans coûter cher.
import * as ImagePicker from "expo-image-picker";
import { manipulateAsync, SaveFormat } from "expo-image-manipulator";
import { lire } from "./store";

const FN = "https://txvrlvcxfnylnrpdrxtt.supabase.co/functions/v1/msb-photo";
const CLE = "sb_publishable_7aA-njoU5fU2ialO0ExwQQ_REHjAEIe"; // clé publique
const uuid = () => "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => { const r = (Math.random() * 16) | 0; return (c === "x" ? r : (r & 3) | 8).toString(16); });

async function appel(corps: any) {
  const p = lire().profil;
  if (!p) throw new Error("profil");
  const r = await fetch(FN, { method: "POST", headers: { apikey: CLE, Authorization: "Bearer " + CLE, "Content-Type": "application/json" }, body: JSON.stringify({ f: p.famille, m: p.moi.id, ...corps }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j?.erreur || "photo " + r.status);
  return j;
}

// Prend ou choisit une photo, la réduit et l'envoie. Renvoie l'identifiant de la photo, ou null si annulé.
export async function nouvellePhoto(source: "camera" | "galerie", carre = false): Promise<{ id: string; local: string } | null> {
  const perm = source === "camera" ? await ImagePicker.requestCameraPermissionsAsync() : await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) throw new Error("permission");
  const opts: ImagePicker.ImagePickerOptions = carre ? { mediaTypes: ["images"], quality: 1, allowsEditing: true, aspect: [1, 1] } : { mediaTypes: ["images"], quality: 1, allowsEditing: false };
  const res = source === "camera" ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
  if (res.canceled || !res.assets?.[0]) return null;
  const a = res.assets[0];
  const large = (a.width || 0) >= (a.height || 0);
  const petite = await manipulateAsync(a.uri, [{ resize: carre ? { width: 512 } : large ? { width: 1280 } : { height: 1280 } }], { compress: 0.7, format: SaveFormat.JPEG, base64: true });
  const id = uuid();
  await appel({ action: "envoyer", id, jpeg: petite.base64 });
  cache[id] = { url: petite.uri, fin: Date.now() + 86400000 };
  return { id, local: petite.uri };
}

// Adresses temporaires (24 h) pour afficher les photos, gardées en mémoire
const cache: Record<string, { url: string; fin: number }> = {};
export async function urlsPhotos(ids: string[]): Promise<Record<string, string>> {
  const manque = ids.filter((id) => !cache[id] || cache[id].fin < Date.now() + 600000);
  for (let i = 0; i < manque.length; i += 100) {
    try {
      const j = await appel({ action: "urls", ids: manque.slice(i, i + 100) });
      for (const [id, url] of Object.entries(j.urls || {})) cache[id] = { url: url as string, fin: Date.now() + 23 * 3600000 };
    } catch {}
  }
  const r: Record<string, string> = {};
  ids.forEach((id) => { if (cache[id]) r[id] = cache[id].url; });
  return r;
}

export async function supprimerPhoto(id: string) { try { await appel({ action: "supprimer", id }); } catch {} delete cache[id]; }
export async function supprimerToutesPhotos() { try { await appel({ action: "tout_supprimer" }); } catch {} }
