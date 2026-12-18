// Stats de l'appli (17 déc 2026, demande de Jeremy : « compter le nombre de CV »), dans les mêmes stats que cvlibre.com
// (fonction track de Supabase CVLibre). Uniquement des compteurs d'actions : rien sur le contenu des CV ni des lettres.
// ref « app_ios », appareil « iphone » ou « ipad ». Les visiteurs uniques du jour sont comptés côté serveur.
import { L, EN, PAYS, PAGE } from "./i18n";
import { Platform } from "react-native";
import { sb } from "./compte";

const appareil = Platform.OS === "ios" && (Platform as any).isPad ? "ipad" : "iphone";
export function stat(ev: string, ecran = "/app", x?: string) {
  if (Platform.OS === "web") return;
  try { sb.rpc("track", { p: (EN ? "/en" : "") + ecran, e: ev, r: "app_ios", d: appareil, x: x || null }).then(() => {}, () => {}); } catch {}
}
