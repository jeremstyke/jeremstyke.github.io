// Widget d'écran d'accueil (2 janv. 2027). Rien sur le web.
// 1) Lit les actions notées depuis le widget (biberon, pipi, caca, dodo, réveil) et les enregistre comme si on les avait notées dans l'appli.
// 2) Puis remet le widget à jour avec l'état réel (ce qui vide la file du widget).
import { AppState, Platform } from "react-native";
import { dernier, dodoEnCours, prochainBiberon } from "./calc";
import { ajouter, liste, lire, modifier } from "./store";

let w: any = null, enCours = false, encore = false, ecoute = false;
const widget = () => { if (!w) w = require("../widgets/Resume").default; return w; };

async function lireFile(): Promise<boolean> {
  try {
    const tl = await widget().getTimeline();
    const props = tl?.[tl.length - 1]?.props || {};
    const file = String(props.file || "");
    if (!file) return false;
    const e = lire();
    const b = e.bebeActif || e.profil?.famille;
    for (const item of file.split(";")) {
      const [quoi, quand] = item.split("@");
      const t = new Date(Number(quand) || Date.now());
      const [k, v] = quoi.split(":");
      const ev = liste(lire().events, b);
      if (k === "bib") { const der = dernier(ev, "bib", (x) => !!x.data?.ml); ajouter("bib", { ml: Number(v) || 120, type: der?.data?.type || "infantile", b, widget: true }, t); }
      else if (k === "pipi") ajouter("couche", { pipi: true, b, widget: true }, t);
      else if (k === "caca") ajouter("couche", { selles: true, b, widget: true }, t);
      else if (k === "dodo") { if (!dodoEnCours(ev)) ajouter("dodo", { b, widget: true }, t); }
      else if (k === "reveil") { const d = dodoEnCours(ev); if (d) modifier({ ...d, data: { ...d.data, fin: t.toISOString() } }); }
    }
    return true;
  } catch { return false; }
}

export async function majWidget() {
  if (Platform.OS !== "ios") return;
  if (enCours) { encore = true; return; }
  enCours = true;
  try {
    if (!ecoute) {
      ecoute = true;
      try { require("expo-widgets").addUserInteractionListener(() => majWidget()); } catch {}
      AppState.addEventListener("change", (s) => { if (s === "active") majWidget(); });
    }
    await lireFile();
    const e = lire();
    if (!e.profil) return;
    const b = e.bebeActif || e.profil.famille;
    const ev = liste(e.events, b);
    const bebe = e.bebes.find((x) => x.id === b);
    const r = dernier(ev, "bib"), d = dodoEnCours(ev), c = dernier(ev, "couche"), p = prochainBiberon(ev);
    const bibMl = dernier(ev, "bib", (x) => !!x.data?.ml);
    widget().updateSnapshot({
      prenom: bebe?.prenom || e.profil.bebe || "Bébé",
      repasNom: r?.data?.mode === "sein" ? "Tétée" : r ? "Biberon" : "Repas",
      repasT: r ? new Date(r.t).getTime() : 0,
      dort: !!d, dodoT: d ? new Date(d.t).getTime() : 0,
      prochainT: p && !p.nuit ? p.quand.getTime() : 0, prochainNuit: !!p?.nuit,
      coucheT: c ? new Date(c.t).getTime() : 0,
      ml: Number(bibMl?.data?.ml) || 120,
      file: "",
    });
  } catch {} finally {
    enCours = false;
    if (encore) { encore = false; setTimeout(majWidget, 300); }
  }
}
