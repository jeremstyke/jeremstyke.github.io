// Met à jour le widget d'écran d'accueil après chaque note (2 janv. 2027). Rien sur le web.
import { Platform } from "react-native";
import { dernier, dodoEnCours, prochainBiberon } from "./calc";
import { liste, lire } from "./store";

let w: any = null;
export function majWidget() {
  if (Platform.OS !== "ios") return;
  try {
    if (!w) w = require("../widgets/Resume").default;
    const e = lire();
    if (!e.profil) return;
    const b = e.bebeActif || e.profil.famille;
    const ev = liste(e.events, b);
    const bebe = e.bebes.find((x) => x.id === b);
    const r = dernier(ev, "bib"), d = dodoEnCours(ev), c = dernier(ev, "couche"), p = prochainBiberon(ev);
    w.updateSnapshot({
      prenom: bebe?.prenom || e.profil.bebe || "Bébé",
      repasNom: r?.data?.mode === "sein" ? "Tétée" : r ? "Biberon" : "Repas",
      repasT: r ? new Date(r.t).getTime() : 0,
      dort: !!d, dodoT: d ? new Date(d.t).getTime() : 0,
      prochainT: p && !p.nuit ? p.quand.getTime() : 0, prochainNuit: !!p?.nuit,
      coucheT: c ? new Date(c.t).getTime() : 0,
    });
  } catch {}
}
