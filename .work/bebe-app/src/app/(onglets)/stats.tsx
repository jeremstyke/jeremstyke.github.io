// Statistiques : les 7 derniers jours, comparés à la semaine d'avant.
import { useMemo } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Carte, T } from "../../composants/ui";
import { duree, jourCourt, nuitsCompletes, parJour } from "../../lib/calc";
import { BannierePub, interstitiel } from "../../lib/pub";
import { useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { ChoixBebe, useBebe } from "../../composants/bebes";
import { liste, useStore } from "../../lib/store";
import { C } from "../../lib/theme";

function Barres({ jours, val, couleur, fmt }: { jours: any[]; val: (j: any) => number; couleur: string; fmt: (n: number) => string }) {
  const max = Math.max(1, ...jours.map(val));
  return (
    <View style={{ flexDirection: "row", alignItems: "flex-end", height: 130, gap: 6, marginTop: 6 }}>
      {jours.map((j, i) => (
        <View key={i} style={{ flex: 1, alignItems: "center" }}>
          <T style={{ fontSize: 10, color: C.doux, marginBottom: 2 }} numberOfLines={1}>{val(j) ? fmt(val(j)) : ""}</T>
          <View style={{ width: "78%", height: Math.max(4, (val(j) / max) * 90), borderRadius: 8, backgroundColor: i === jours.length - 1 ? couleur : couleur + "99" }} />
          <T style={{ fontSize: 11, color: C.doux, marginTop: 4 }}>{jourCourt(j.d).split(" ")[0]}</T>
        </View>
      ))}
    </View>
  );
}

function Compare({ titre, cette, avant, fmt }: { titre: string; cette: number; avant: number; fmt: (n: number) => string }) {
  const diff = avant ? Math.round(((cette - avant) / avant) * 100) : 0;
  return (
    <View style={{ flex: 1, backgroundColor: C.blanc, borderRadius: 20, padding: 14 }}>
      <T style={{ fontSize: 12, color: C.doux }}>{titre}</T>
      <T f="titre" style={{ fontSize: 20 }}>{fmt(cette)}</T>
      {avant > 0 && <T f="gras" style={{ fontSize: 12, color: diff >= 0 ? C.mentheEncre : C.pecheEncre }}>{diff >= 0 ? "+" : ""}{diff} % vs semaine d'avant</T>}
    </View>
  );
}

export default function Stats() {
  useFocusEffect(useCallback(() => { interstitiel(); }, []));
  const ins = useSafeAreaInsets();
  const events = useStore((e) => e.events);
  const bebe = useBebe().prenom;
  const bebeActif = useStore((e) => e.bebeActif);
  const ev = useMemo(() => liste(events, bebeActif), [events, bebeActif]);
  const sem = parJour(ev, 7), avant = parJour(ev, 7, 7);
  const moy = (a: any[], f: (j: any) => number) => { const v = a.filter((j) => j.bibs || j.couches || j.sommeil); return v.length ? v.reduce((s, j) => s + f(j), 0) / v.length : 0; };
  const nuits = nuitsCompletes(ev);
  const vide = !ev.length;
  return (
    <ScrollView style={{ backgroundColor: C.fond }} contentContainerStyle={{ paddingTop: ins.top + 10, paddingHorizontal: 20, paddingBottom: 120, gap: 14 }}>
      <T f="titre" style={{ fontSize: 28 }}>Les stats de {bebe}</T>
      <ChoixBebe />
      {vide && <Carte><T style={{ color: C.doux }}>Les statistiques apparaîtront dès les premiers biberons, couches et dodos notés.</T></Carte>}
      {nuits >= 2 && <Carte style={{ backgroundColor: C.violetPale }}><T f="titre" style={{ fontSize: 18, color: C.violet }}>Bravo, nuits complètes depuis {nuits} jours</T><T style={{ color: C.violet, marginTop: 2 }}>Aucun biberon noté entre 22 h et 6 h.</T></Carte>}
      <View style={{ flexDirection: "row", gap: 10 }}>
        <Compare titre="Lait par jour" cette={moy(sem, (j) => j.ml)} avant={moy(avant, (j) => j.ml)} fmt={(n) => Math.round(n) + " ml"} />
        <Compare titre="Sommeil noté par jour" cette={moy(sem, (j) => j.sommeil)} avant={moy(avant, (j) => j.sommeil)} fmt={(n) => duree(n)} />
      </View>
      <View style={{ flexDirection: "row", gap: 10 }}>
        <Compare titre="Biberons par jour" cette={moy(sem, (j) => j.bibs)} avant={moy(avant, (j) => j.bibs)} fmt={(n) => String(Math.round(n * 10) / 10).replace(".", ",")} />
        <Compare titre="Couches par jour" cette={moy(sem, (j) => j.couches)} avant={moy(avant, (j) => j.couches)} fmt={(n) => String(Math.round(n * 10) / 10).replace(".", ",")} />
      </View>
      <Carte><T f="titre" style={{ fontSize: 17 }}>Lait bu (ml)</T><Barres jours={sem} val={(j) => j.ml} couleur="#F07A45" fmt={(n) => String(n)} /></Carte>
      <Carte><T f="titre" style={{ fontSize: 17 }}>Sommeil noté</T><Barres jours={sem} val={(j) => j.sommeil / 3600000} couleur="#7A6FF0" fmt={(n) => String(Math.round(n * 10) / 10).replace(".", ",") + "h"} /></Carte>
      <Carte><T f="titre" style={{ fontSize: 17 }}>Couches</T><Barres jours={sem} val={(j) => j.couches} couleur="#2BA58B" fmt={(n) => String(n)} /></Carte>
      <BannierePub />
    </ScrollView>
  );
}
