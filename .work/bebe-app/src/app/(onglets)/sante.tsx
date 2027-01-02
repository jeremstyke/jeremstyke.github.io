// Santé : médicaments (heure de la dernière prise), poids et taille, vaccins faits.
import { router, useFocusEffect } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Path } from "react-native-svg";
import { ChoixBebe, useBebe } from "../../composants/bebes";
import { IconeGenre } from "../../composants/icones";
import { Bouton, Carte, Puce, T, vibrer } from "../../composants/ui";
import { CALENDRIER, moisDate } from "../../lib/vaccins";
import { exporterPDF } from "../../lib/export";
import { BannierePub, PubNative, interstitiel } from "../../lib/pub";
import { heure, ilYa, texte } from "../../lib/calc";
import { ajouter, liste, useStore } from "../../lib/store";
import { C, GENRES, Kind } from "../../lib/theme";

function Ajouter({ k, titre }: { k: Kind; titre: string }) {
  const g = GENRES[k];
  return (
    <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: "/noter", params: { k } })} style={{ flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: g.fond, borderRadius: 16, paddingHorizontal: 12, minHeight: 44 }}>
      <IconeGenre k="plus" c={g.encre} t={18} /><T f="gras" style={{ color: g.encre }}>{titre}</T>
    </Pressable>
  );
}

function Courbe({ pts }: { pts: { t: number; v: number }[] }) {
  if (pts.length < 2) return null;
  const W = 300, H = 110, p = 10;
  const t0 = pts[0].t, t1 = pts[pts.length - 1].t, vmin = Math.min(...pts.map((x) => x.v)), vmax = Math.max(...pts.map((x) => x.v));
  const X = (t: number) => p + ((t - t0) / Math.max(1, t1 - t0)) * (W - 2 * p);
  const Y = (v: number) => H - p - ((v - vmin) / Math.max(0.1, vmax - vmin)) * (H - 2 * p);
  const d = pts.map((x, i) => (i ? "L" : "M") + X(x.t).toFixed(1) + " " + Y(x.v).toFixed(1)).join(" ");
  return (
    <Svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} style={{ marginTop: 8 }}>
      <Path d={d} stroke="#D9A400" strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {pts.map((x, i) => <Circle key={i} cx={X(x.t)} cy={Y(x.v)} r={4} fill="#FFFFFF" stroke="#D9A400" strokeWidth={2.5} />)}
    </Svg>
  );
}

export default function Sante() {
  const ins = useSafeAreaInsets();
  useFocusEffect(useCallback(() => { interstitiel(); }, []));
  const events = useStore((e) => e.events);
  const bebeActif = useStore((e) => e.bebeActif);
  const ev = useMemo(() => liste(events, bebeActif), [events, bebeActif]);
  const bb = useBebe();
  const meds = ev.filter((e) => e.kind === "med");
  const parMed: Record<string, typeof meds[0]> = {};
  for (const m of meds) { const n = (m.data?.nom || "Médicament").trim(); if (!parMed[n]) parMed[n] = m; }
  const mesures = ev.filter((e) => e.kind === "mesure");
  const poids = mesures.filter((e) => e.data?.kg).map((e) => ({ t: new Date(e.t).getTime(), v: Number(e.data.kg) })).reverse();
  const vaccins = ev.filter((e) => e.kind === "vaccin");
  const vaccinDe = (d: { id: string; nom: string }) => vaccins.find((v) => v.data?.cal === d.id || (v.data?.nom || "").trim().toLowerCase() === d.nom.toLowerCase());
  const ids = new Set(CALENDRIER.flatMap((r) => r.doses.map((d) => d.id)));
  const autres = vaccins.filter((v) => !ids.has(v.data?.cal) && !CALENDRIER.some((r) => r.doses.some((d) => d.nom.toLowerCase() === (v.data?.nom || "").trim().toLowerCase())));
  const [periode, setPeriode] = useState(30);
  const [enCours, setEnCours] = useState(false);
  const [pdfFait, setPdfFait] = useState(false);
  const pdf = async () => { setEnCours(true); try { await exporterPDF(bb, ev, periode); setPdfFait(true); interstitiel(); } catch {} setEnCours(false); };
  return (
    <ScrollView style={{ backgroundColor: C.fond }} contentContainerStyle={{ paddingTop: ins.top + 10, paddingHorizontal: 20, paddingBottom: 120, gap: 14 }}>
      <T f="titre" style={{ fontSize: 28 }}>Santé{bb.nb > 1 ? " de " + bb.prenom : ""}</T>
      <ChoixBebe />

      <Carte style={{ backgroundColor: C.violetPale }}>
        <T f="titre" style={{ fontSize: 18 }}>PDF pour le médecin</T>
        <T style={{ color: C.doux, fontSize: 13, marginTop: 2, marginBottom: 10 }}>Poids, vaccins, médicaments, biberons, couches, sommeil et tes notes, sur une page à envoyer ou à montrer au pédiatre.</T>
        <View style={{ flexDirection: "row", flexWrap: "wrap" }}>{[[7, "7 jours"], [30, "30 jours"], [90, "3 mois"]].map(([n, nom]) => <Puce key={n} titre={String(nom)} actif={periode === n} couleur={C.violet} onPress={() => setPeriode(Number(n))} />)}</View>
        <Bouton titre={enCours ? "Création du PDF..." : "Créer le PDF"} desactive={enCours} style={{ marginTop: 8 }} onPress={pdf} />
      </Carte>
      {pdfFait && <PubNative />}

      <Carte>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}><T f="titre" style={{ fontSize: 18 }}>Médicaments</T><Ajouter k="med" titre="Noter" /></View>
        {!Object.keys(parMed).length && <T style={{ color: C.doux }}>Note chaque prise : toute la famille verra l'heure de la dernière dose, pour ne jamais en donner deux.</T>}
        {Object.entries(parMed).map(([n, m]) => (
          <Pressable key={n} onPress={() => router.push({ pathname: "/noter", params: { id: m.id } })} style={{ paddingVertical: 10, borderTopWidth: 1, borderTopColor: C.ligne }}>
            <T f="gras" style={{ fontSize: 16 }}>{n}</T>
            <T style={{ color: C.roseEncre }}>Dernière prise {ilYa(m.t)}, à {heure(m.t)}{m.data?.dose ? " (" + m.data.dose + ")" : ""}{m.auteur ? ", par " + m.auteur : ""}</T>
          </Pressable>
        ))}
      </Carte>

      <Carte>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}><T f="titre" style={{ fontSize: 18 }}>Poids et taille</T><Ajouter k="mesure" titre="Mesure" /></View>
        {!mesures.length && <T style={{ color: C.doux }}>Note le poids à chaque pesée (pédiatre, PMI, pharmacie) pour suivre sa courbe.</T>}
        <Courbe pts={poids} />
        {mesures.slice(0, 8).map((m) => (
          <Pressable key={m.id} onPress={() => router.push({ pathname: "/noter", params: { id: m.id } })} style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: 9, borderTopWidth: 1, borderTopColor: C.ligne }}>
            <T style={{ color: C.doux }}>{new Date(m.t).toLocaleDateString("fr-FR")}</T><T f="gras">{texte(m)}</T>
          </Pressable>
        ))}
      </Carte>

      <Carte>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}><T f="titre" style={{ fontSize: 18 }}>Calendrier des vaccins</T><Ajouter k="vaccin" titre="Autre" /></View>
        <T style={{ color: C.doux, fontSize: 13, marginBottom: 6 }}>Touche un vaccin quand il est fait. Le carnet de santé et ton médecin font foi.</T>
        {CALENDRIER.filter((r) => r.mois <= 18 || (bb.naissance && moisDate(bb.naissance, r.mois - 24).getTime() < Date.now())).map((r) => {
          const quand = bb.naissance ? moisDate(bb.naissance, r.mois) : null;
          const faits = r.doses.filter((d) => vaccinDe(d)).length, oblig = r.doses.filter((d) => d.oblig);
          const complet = oblig.every((d) => vaccinDe(d));
          const retard = !complet && quand && quand.getTime() < Date.now();
          const bientot = !complet && quand && !retard && quand.getTime() < Date.now() + 21 * 86400000;
          return (
            <View key={r.mois} style={{ borderTopWidth: 1, borderTopColor: C.ligne, paddingVertical: 10 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 4 }}>
                <T f="titre" style={{ fontSize: 16, flex: 1 }}>{r.titre}{quand ? "  " : ""}<T style={{ color: C.doux, fontSize: 13 }}>{quand ? "vers le " + quand.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: quand.getFullYear() !== new Date().getFullYear() ? "numeric" : undefined }) : ""}</T></T>
                {complet ? <T f="gras" style={{ color: C.mentheEncre, fontSize: 13 }}>✓ Fait</T> : retard ? <T f="gras" style={{ color: C.rouge, fontSize: 13 }}>À faire</T> : bientot ? <T f="gras" style={{ color: C.violet, fontSize: 13 }}>Bientôt</T> : faits ? <T style={{ color: C.doux, fontSize: 13 }}>{faits}/{r.doses.length}</T> : null}
              </View>
              {r.doses.map((d) => { const v = vaccinDe(d); return (
                <Pressable key={d.id} accessibilityRole="checkbox" accessibilityState={{ checked: !!v }} onPress={() => v ? router.push({ pathname: "/noter", params: { id: v.id } }) : (vibrer(), ajouter("vaccin", { nom: d.nom, cal: d.id }))}
                  style={{ flexDirection: "row", alignItems: "center", gap: 10, minHeight: 44, paddingVertical: 4 }}>
                  <View style={{ width: 24, height: 24, borderRadius: 8, borderWidth: 2, borderColor: v ? C.mentheEncre : C.ligne, backgroundColor: v ? C.mentheEncre : "transparent", alignItems: "center", justifyContent: "center" }}>{v && <T f="gras" style={{ color: C.blanc, fontSize: 14 }}>✓</T>}</View>
                  <View style={{ flex: 1 }}><T style={{ fontSize: 14, color: v ? C.doux : C.encre }}>{d.nom}</T>{!d.oblig && <T style={{ fontSize: 12, color: C.doux }}>Recommandé</T>}</View>
                  {v && <T style={{ color: C.doux, fontSize: 12 }}>{new Date(v.t).toLocaleDateString("fr-FR")}</T>}
                </Pressable>
              ); })}
            </View>
          );
        })}
        {!bb.naissance && <T style={{ color: C.doux, fontSize: 13, marginTop: 6 }}>Ajoute la date de naissance dans Famille pour voir les dates prévues.</T>}
        {!!autres.length && <>
          <T f="titre" style={{ fontSize: 16, marginTop: 10 }}>Autres vaccins</T>
          {autres.map((v) => (
            <Pressable key={v.id} onPress={() => router.push({ pathname: "/noter", params: { id: v.id } })} style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: 9, borderTopWidth: 1, borderTopColor: C.ligne }}>
              <T f="gras" style={{ flex: 1 }}>{v.data?.nom}</T><T style={{ color: C.doux }}>{new Date(v.t).toLocaleDateString("fr-FR")}</T>
            </Pressable>
          ))}
        </>}
      </Carte>
      <T style={{ color: C.doux, fontSize: 12, textAlign: "center" }}>Tibou : suivi bébé aide à noter, mais ne remplace pas l'avis d'un médecin. En cas d'urgence, appelle le 15.</T>
      <BannierePub />
    </ScrollView>
  );
}
