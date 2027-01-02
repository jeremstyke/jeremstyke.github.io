// Activité en direct dans la Dynamic Island et sur l'écran verrouillé (2 janv. 2027) : dodo en cours ou tétée en cours.
// Une seule activité à la fois ; la tétée passe avant le dodo. Rien sur le web ni sur Android.
import { Platform } from "react-native";
import { dodoEnCours } from "./calc";
import { liste, lire, tempsCote } from "./store";

let fab: any = null;
let derniere = "";
export async function majActivite() {
  if (Platform.OS !== "ios") return;
  try {
    if (!fab) fab = require("../widgets/Activite").default;
    const e = lire();
    let props: any = null, url = "monsuivibebe://";
    if (e.chrono) {
      const c = e.chrono, total = tempsCote(c, "g") + tempsCote(c, "d");
      props = { type: "tetee", prenom: "", debut: Date.now() - total, cote: c.cote === "g" ? "gauche" : c.cote === "d" ? "droit" : undefined, pause: !c.cote };
      url = "monsuivibebe://noter?k=bib";
    } else if (e.profil) {
      const bebes = e.bebes.length ? e.bebes : [{ id: e.profil.famille, prenom: e.profil.bebe }];
      for (const b of bebes) {
        const d = dodoEnCours(liste(e.events, b.id));
        if (d) { props = { type: "dodo", prenom: b.prenom || "Bébé", debut: new Date(d.t).getTime() }; break; }
      }
    }
    // la clé ignore le temps qui passe pendant la tétée (le chrono tourne tout seul), sauf à chaque pause ou reprise
    const cle = props ? [props.type, props.prenom, props.cote || "", props.pause ? "p" : "", props.type === "dodo" ? props.debut : Math.round(props.debut / 5000)].join("|") : "";
    if (cle === derniere) return;
    derniere = cle;
    const actives = fab.getInstances();
    if (!props) { for (const a of actives) await a.end("immediate"); return; }
    if (actives.length) { await actives[0].update(props); for (const a of actives.slice(1)) await a.end("immediate"); }
    else fab.start(props, url);
  } catch {}
}
