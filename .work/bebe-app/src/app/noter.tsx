// Noter ou modifier un moment (biberon, couche, dodo, soins, médicament, mesure, vaccin, note).
// Règle d'or : des cases à toucher plutôt que du texte à taper. L'appli ne calcule jamais de dose de médicament.
import { router, Stack, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useBebe } from "../composants/bebes";
import { IconeGenre } from "../composants/icones";
import { Bouton, Champ, Puce, T, vibrer } from "../composants/ui";
import { dernier, dernierPoids, dodoEnCours, heure, ilYa } from "../lib/calc";
import { interstitiel } from "../lib/pub";
import { ajouter, chronoAnnuler, chronoCote, chronoFin, Ev, liste, lire, modifier, supprimer, tempsCote, useStore } from "../lib/store";
import DateTimePicker from "@react-native-community/datetimepicker";
import { pas, Roue } from "../composants/roue";
import { CALENDRIER, moisDate } from "../lib/vaccins";
import { C, GENRES, Kind, NUIT_ACTIVE } from "../lib/theme";
import { annulerRappelMed, rappelMedicament } from "../lib/rappels";

const ML = [60, 90, 120, 150, 180, 210, 240];
const SOINS: [string, string][] = [["bain", "Bain"], ["cheveux", "Cheveux lavés"], ["nez", "Nez"], ["creme", "Crème"], ["ongles", "Ongles"], ["cordon", "Cordon"], ["massage", "Massage"]];
const MEDS = ["Paracétamol", "Ventoline", "Vitamine D", "Autre"];
const DOSE_AIDE: Record<string, string> = { "Paracétamol": "Graduation utilisée, ex. 6 kg", "Ventoline": "Ex. 2 bouffées avec chambre", "Vitamine D": "Ex. 1 goutte", Autre: "Dose indiquée sur l'ordonnance" };

// Heure d'une note (2 janv. 2027, Jeremy) : roue de l'iPhone (jour, heure, minute) + boutons rapides
function Heure({ t, set, titre = "Heure" }: { t: Date; set: (d: Date) => void; titre?: string }) {
  const roue = true; // 2 janv. 2027 (Jeremy) : la roue est toujours affichée, on choisit l'heure directement
  const rapide = (nom: string, min: number) => (
    <Pressable key={nom} accessibilityRole="button" onPress={() => { vibrer(); set(new Date(Date.now() - min * 60000)); }}
      style={{ minHeight: 40, paddingHorizontal: 14, borderRadius: 20, backgroundColor: C.blanc, alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: C.ligne }}>
      <T f="gras" style={{ fontSize: 14 }}>{nom}</T>
    </Pressable>
  );
  const jour = t.toDateString() === new Date().toDateString() ? "aujourd'hui" : t.toDateString() === new Date(Date.now() - 86400000).toDateString() ? "hier" : t.getDate() + "/" + (t.getMonth() + 1);
  return (
    <View style={{ marginBottom: 18 }}>
      <T f="gras" style={{ marginBottom: 8 }}>{titre}</T>
      <View accessibilityLabel={titre + " : " + heure(t) + ", " + jour} style={{ flexDirection: "row", alignItems: "baseline", gap: 10 }}>
        <T f="titre" style={{ fontSize: 26 }}>{heure(t)}</T><T style={{ color: C.doux }}>{jour}</T>
      </View>
      {roue && (Platform.OS === "web" ? (
        <View style={{ flexDirection: "row", gap: 8, marginTop: 10, justifyContent: "center" }}>
          {[-15, -5, 5, 15].map((m) => <Pressable key={m} onPress={() => set(new Date(Math.min(Date.now(), t.getTime() + m * 60000)))} style={{ minWidth: 56, minHeight: 44, borderRadius: 22, backgroundColor: C.blanc, alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: C.ligne }}><T f="gras">{m > 0 ? "+" + m : m}</T></Pressable>)}
        </View>
      ) : (
        <View style={{ backgroundColor: C.blanc, borderRadius: 18, marginTop: 8, overflow: "hidden" }}><DateTimePicker value={t} mode="datetime" display="spinner" locale="fr-FR" maximumDate={new Date()} minuteInterval={1}
          themeVariant={NUIT_ACTIVE ? "dark" : "light"} textColor={C.encre} onChange={(_: any, d?: Date) => { if (d) set(d); }} style={{ alignSelf: "stretch", height: 180 }} /></View>
      ))}
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 10 }}>
        {rapide("Maintenant", 0)}{rapide("-15 min", 15)}{rapide("-30 min", 30)}{rapide("-1 h", 60)}
      </View>
    </View>
  );
}

// Tétée (2 janv. 2027) : chrono un côté à la fois, qui continue même si on quitte l'écran
const mmss = (ms: number) => { const s = Math.floor(ms / 1000); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
function ChronoTetee({ dernierCote, onFini }: { dernierCote?: string; onFini: () => void }) {
  const chrono = useStore((e) => e.chrono);
  const [, tic] = useState(0);
  useEffect(() => { const i = setInterval(() => tic((n) => n + 1), 1000); return () => clearInterval(i); }, []);
  const tg = chrono ? tempsCote(chrono, "g") : 0, td = chrono ? tempsCote(chrono, "d") : 0;
  const conseil = dernierCote === "g" ? "d" : dernierCote === "d" ? "g" : null;
  const Cote = ({ c, nom, ms }: { c: "g" | "d"; nom: string; ms: number }) => {
    const actif = chrono?.cote === c;
    return (
      <Pressable accessibilityRole="button" accessibilityLabel={(actif ? "Mettre en pause " : "Démarrer ") + nom} onPress={() => { vibrer(); chronoCote(c); }}
        style={({ pressed }) => ({ flex: 1, aspectRatio: 1, borderRadius: 999, backgroundColor: actif ? C.pecheEncre : C.peche, alignItems: "center", justifyContent: "center", transform: [{ scale: pressed ? 0.96 : 1 }], borderWidth: conseil === c && !chrono ? 3 : 0, borderColor: C.pecheEncre })}>
        <T f="titre" style={{ fontSize: 22, color: actif ? C.blanc : C.pecheEncre }}>{nom}</T>
        <T f="titre" style={{ fontSize: 30, color: actif ? C.blanc : C.encre, marginTop: 2 }}>{mmss(ms)}</T>
        <T f="gras" style={{ fontSize: 13, color: actif ? C.blanc : C.doux, marginTop: 2 }}>{actif ? "Pause" : ms ? "Reprendre" : "Démarrer"}</T>
      </Pressable>
    );
  };
  return (
    <View style={{ marginBottom: 10 }}>
      {conseil && !chrono && <T f="gras" style={{ color: C.pecheEncre, marginBottom: 12 }}>Dernière fois : sein {dernierCote === "g" ? "gauche" : "droit"}. Commence plutôt par le {conseil === "g" ? "gauche" : "droit"}.</T>}
      <View style={{ flexDirection: "row", gap: 14 }}><Cote c="g" nom="Gauche" ms={tg} /><Cote c="d" nom="Droit" ms={td} /></View>
      <T f="titre" style={{ textAlign: "center", fontSize: 18, marginTop: 14 }}>{chrono ? "Total " + mmss(tg + td) + (chrono.cote ? "" : " (en pause)") : "Touche le sein par lequel tu commences"}</T>
      {chrono && <T style={{ textAlign: "center", color: C.doux, fontSize: 13, marginTop: 4 }}>Le chrono continue même si tu quittes l'appli.</T>}
      {chrono && <Bouton titre="Terminer la tétée" style={{ marginTop: 18 }} onPress={() => { chronoFin(); onFini(); }} />}
      {chrono && <Pressable accessibilityRole="button" onPress={() => Alert.alert("Annuler le chrono ?", "Rien ne sera noté.", [{ text: "Non", style: "cancel" }, { text: "Annuler", style: "destructive", onPress: chronoAnnuler }])} style={{ minHeight: 44, alignItems: "center", justifyContent: "center", marginTop: 8 }}><T f="gras" style={{ color: C.doux }}>Annuler le chrono</T></Pressable>}
    </View>
  );
}

export default function Noter() {
  const ins = useSafeAreaInsets();
  const q = useLocalSearchParams<{ k?: string; id?: string; src?: string }>();
  const events = useStore((e) => e.events);
  const bebeActif = useStore((e) => e.bebeActif);
  const ev = useMemo(() => liste(events, bebeActif), [events, bebeActif]);
  const bb = useBebe();
  // 2 janv. 2027 : depuis le widget, « Réveil » ouvre le dodo en cours ; un plein écran possible (1 par heure au plus, jamais la nuit)
  const reveil = q.k === "reveil" && !q.id ? dodoEnCours(ev) : null;
  const existant: Ev | undefined = q.id ? events[q.id] : reveil || undefined;
  const k = (existant?.kind || (q.k === "reveil" ? "dodo" : q.k) || "bib") as Kind;
  useEffect(() => { if (q.src === "widget") interstitiel(); }, []);
  const g = GENRES[k];
  const d0 = existant?.data || {};
  const derSoin = dernier(ev, "soin")?.data || { bain: true };
  const [t, setT] = useState(existant ? new Date(existant.t) : new Date());
  const [data, setData] = useState<any>(existant ? { ...d0 } : k === "soin" ? { ...Object.fromEntries(SOINS.map(([c]) => [c, !!derSoin[c]])), bain: true } : k === "bib" ? { ml: dernier(ev, "bib", (e) => !!e.data?.ml)?.data?.ml || 120, type: dernier(ev, "bib")?.data?.type || "infantile" } : k === "med" ? { nom: "Paracétamol" } : {});
  const [fin, setFin] = useState<Date | null>(existant?.data?.fin ? new Date(existant.data.fin) : null);
  const [mlLibre, setMlLibre] = useState("");
  const [rappelH, setRappelH] = useState(0);
  const chronoEnCours = useStore((e) => e.chrono);
  const derTetee = dernier(ev, "bib", (e) => e.data?.mode === "sein");
  const [mode, setMode] = useState<"bib" | "sein">(existant ? (d0.mode === "sein" ? "sein" : "bib") : chronoEnCours || dernier(ev, "bib")?.data?.mode === "sein" ? "sein" : "bib");
  const [manuel, setManuel] = useState(!!existant); // rappel médicament demandé (heures), 0 = aucun
  const set = (c: string, v: any) => setData((x: any) => ({ ...x, [c]: v }));
  const poids = dernierPoids(ev);
  const derMed = k === "med" ? dernier(ev, "med", (e) => e.data?.nom === data.nom && e.id !== existant?.id) : null;

  function enregistrer(extra?: any) {
    const d = { ...data, ...(extra || {}) };
    delete d.plusTard; delete d.autre;
    if (k === "bib" && mode === "sein") { d.mode = "sein"; delete d.ml; delete d.type; d.g = Number(d.g) || 0; d.d = Number(d.d) || 0; }
    else if (k === "bib") { delete d.mode; delete d.g; delete d.d; delete d.cote; }
    if (k === "bib" && mode === "bib" && mlLibre.trim()) d.ml = Number(mlLibre.replace(",", ".")) || d.ml;
    if (k === "dodo") { if (fin) d.fin = fin.toISOString(); else delete d.fin; }
    if (k === "mesure") { for (const c of ["kg", "cm", "pc"]) if (d[c] !== undefined && d[c] !== "") d[c] = Number(String(d[c]).replace(",", ".")) || undefined; }
    const e = existant ? { ...existant, t: t.toISOString(), data: d } : ajouter(k, d, t);
    if (existant) modifier(e);
    if (k === "med" && rappelH) { annulerRappelMed(e.id); rappelMedicament(e, rappelH).then((ok) => { if (!ok && Platform.OS !== "web") Alert.alert("Rappel non programmé", "Autorise les notifications de Tibou : suivi bébé dans les Réglages de l'iPhone pour recevoir ce rappel."); }); }
    router.back();
  }
  const titre = existant ? "Modifier" : k === "bib" ? (mode === "sein" ? "Tétée" : "Biberon") : k === "mesure" ? "Nouvelle mesure" : k === "med" ? "Médicament" : k === "note" ? "Note pour la famille" : g.nom;

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1, backgroundColor: C.fond }}>
      <Stack.Screen options={{ title: "" }} />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: ins.bottom + 30 }} keyboardShouldPersistTaps="handled">
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 18 }}>
          <View style={{ width: 52, height: 52, borderRadius: 18, backgroundColor: g.fond, alignItems: "center", justifyContent: "center" }}><IconeGenre k={k} c={g.encre} t={28} /></View>
          <View style={{ flex: 1 }}><T f="titre" style={{ fontSize: 26 }}>{titre}</T>{bb.nb > 1 && <T f="gras" style={{ color: C.doux }}>pour {bb.prenom}</T>}</View>
        </View>

        {k === "couche" && !existant ? (
          <>
            <Heure t={t} set={setT} />
            <Remarque valeur={data.remarque || ""} set={(v) => set("remarque", v)} k={k} />
            {([["pipi", "💧  Pipi", { pipi: true }], ["selles", "💩  Caca", { selles: true }], ["deux", "💧💩  Les deux", { pipi: true, selles: true }]] as [string, string, any][]).map(([c, nom, v]) => (
              <Bouton key={c} titre={nom} fond={C.menthe} encre={C.mentheEncre} style={{ marginBottom: 12, minHeight: 64 }} onPress={() => enregistrer(v)} />
            ))}
          </>
        ) : (
          <>
            {k === "bib" && (
              <View style={{ flexDirection: "row", backgroundColor: C.blanc, borderRadius: 18, padding: 4, marginBottom: 18 }}>
                {([["bib", "🍼  Biberon"], ["sein", "🤱  Tétée"]] as const).map(([m, nom]) => (
                  <Pressable key={m} accessibilityRole="tab" accessibilityState={{ selected: mode === m }} onPress={() => { vibrer(); setMode(m); }} style={{ flex: 1, minHeight: 44, borderRadius: 14, alignItems: "center", justifyContent: "center", backgroundColor: mode === m ? C.peche : "transparent" }}>
                    <T f="gras" style={{ color: mode === m ? C.pecheEncre : C.doux }}>{nom}</T>
                  </Pressable>
                ))}
              </View>
            )}
            {k === "bib" && mode === "sein" && !manuel ? (<>
              <ChronoTetee dernierCote={derTetee?.data?.cote} onFini={() => router.back()} />
              {!chronoEnCours && <Pressable accessibilityRole="button" onPress={() => setManuel(true)} style={{ minHeight: 44, alignItems: "center", justifyContent: "center" }}><T f="gras" style={{ color: C.violet }}>Noter une tétée déjà finie</T></Pressable>}
            </>) : (<>
            {k !== "mesure" && k !== "vaccin" && <Heure t={t} set={setT} titre={k === "dodo" ? "Début" : "Heure"} />}

            {k === "bib" && mode === "sein" && (<>
              <View style={{ flexDirection: "row", gap: 12, marginBottom: 12 }}>
                {(["g", "d"] as const).map((c) => (
                  <View key={c} style={{ flex: 1 }}>
                    <T f="gras" style={{ marginBottom: 8, textAlign: "center" }}>Sein {c === "g" ? "gauche" : "droit"}</T>
                    <Roue valeurs={pas(0, 60, 1)} valeur={Number(data[c]) || 0} set={(v) => set(c, v)} unite="min" accent={C.pecheEncre} />
                  </View>
                ))}
              </View>
            </>)}

            {k === "bib" && mode === "bib" && (<>
              <T f="gras" style={{ marginBottom: 8 }}>Quantité</T>
              <Roue valeurs={pas(10, 360, 10)} valeur={Number(data.ml) || 120} set={(v) => set("ml", v)} unite="ml" accent={C.pecheEncre} />
              <View style={{ height: 16 }} />
              <T f="gras" style={{ marginBottom: 8 }}>Lait</T>
              <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
                <Puce titre="Lait infantile" actif={data.type !== "maternel"} couleur={C.pecheEncre} onPress={() => set("type", "infantile")} />
                <Puce titre="Lait maternel" actif={data.type === "maternel"} couleur={C.pecheEncre} onPress={() => set("type", "maternel")} />
              </View>
            </>)}

            {k === "couche" && existant && (
              <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
                <Puce titre="💧 Pipi" actif={!!data.pipi} couleur={C.mentheEncre} onPress={() => set("pipi", !data.pipi)} />
                <Puce titre="💩 Caca" actif={!!data.selles} couleur={C.mentheEncre} onPress={() => set("selles", !data.selles)} />
              </View>
            )}

            {k === "dodo" && (<>
              {fin ? <Heure t={fin} set={setFin} titre="Réveil" /> : null}
              <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
                <Puce titre="Dort encore" actif={!fin} couleur={C.violet} onPress={() => setFin(null)} />
                <Puce titre="Réveillé" actif={!!fin} couleur={C.violet} onPress={() => setFin(fin || new Date())} />
              </View>
            </>)}

            {k === "soin" && (<>
              <T f="gras" style={{ marginBottom: 8 }}>Ce qui a été fait</T>
              <View style={{ flexDirection: "row", flexWrap: "wrap", marginBottom: 10 }}>{SOINS.map(([c, nom]) => <Puce key={c} titre={nom} actif={!!data[c]} couleur={C.cielEncre} onPress={() => set(c, !data[c])} />)}</View>
              <T f="gras" style={{ marginBottom: 8 }}>Comment ça s'est passé</T>
              <View style={{ flexDirection: "row", flexWrap: "wrap" }}>{["A aimé", "A pleuré", "Peau irritée"].map((h) => <Puce key={h} titre={h} actif={data.humeur === h} couleur={C.cielEncre} onPress={() => set("humeur", data.humeur === h ? undefined : h)} />)}</View>
            </>)}

            {k === "med" && (<>
              <T f="gras" style={{ marginBottom: 8 }}>Médicament</T>
              <View style={{ flexDirection: "row", flexWrap: "wrap" }}>{MEDS.map((m) => <Puce key={m} titre={m} actif={m === "Autre" ? !MEDS.slice(0, 3).includes(data.nom) : data.nom === m} couleur={C.roseEncre} onPress={() => set("nom", m === "Autre" ? "" : m)} />)}</View>
              {!MEDS.slice(0, 3).includes(data.nom) && <Champ valeur={data.nom || ""} onChange={(s) => set("nom", s)} placeholder="Nom du médicament" style={{ marginBottom: 12 }} />}
              {derMed && <View style={{ backgroundColor: C.rose, borderRadius: 16, padding: 12, marginBottom: 12 }}><T f="gras" style={{ color: C.roseEncre }}>Dernière prise : {heure(derMed.t)}, {ilYa(derMed.t)}{derMed.auteur ? ", par " + derMed.auteur : ""}</T></View>}
              {data.nom === "Paracétamol" && (
                <View style={{ backgroundColor: C.jaune, borderRadius: 16, padding: 12, marginBottom: 12 }}>
                  <T f="gras" style={{ color: C.jauneEncre }}>{poids ? "Poids noté : " + String(poids.data.kg).replace(".", ",") + " kg (" + ilYa(poids.t) + ")" : "Aucun poids noté pour l'instant"}</T>
                  {poids && Date.now() - new Date(poids.t).getTime() > 14 * 86400000 && <T style={{ color: C.jauneEncre, marginTop: 2 }}>Pense à vérifier son poids, il a peut-être changé.</T>}
                  <T style={{ color: C.jauneEncre, marginTop: 4 }}>La pipette se règle sur le poids de l'enfant, comme indiqué sur la notice.</T>
                </View>
              )}
              <T f="gras" style={{ marginBottom: 8 }}>Dose donnée</T>
              <Champ valeur={data.dose || ""} onChange={(s) => set("dose", s)} placeholder={DOSE_AIDE[data.nom] || DOSE_AIDE.Autre} />
              <T f="gras" style={{ marginTop: 16, marginBottom: 8 }}>Me rappeler</T>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                {[0, 4, 6, 8, 12, 24].map((h) => <Puce key={h} titre={h ? "Dans " + h + " h" : "Non"} actif={rappelH === h} onPress={() => setRappelH(h)} />)}
              </View>
              <T style={{ color: C.doux, fontSize: 13, marginTop: 8 }}>L'appli ne calcule jamais de dose. Suis l'ordonnance ou la notice, et en cas de doute, demande à ton pharmacien ou à ton médecin. Si ton enfant respire mal, appelle le 15.</T>
            </>)}

            {k === "mesure" && (<>
              <Heure t={t} set={setT} titre="Date" />
              <T f="gras" style={{ marginBottom: 8 }}>Poids</T>
              <Roue valeurs={pas(1, 20, 0.05)} valeur={data.kg !== undefined && data.kg !== "" ? Number(String(data.kg).replace(",", ".")) : Number(poids?.data?.kg) || 4} set={(v) => set("kg", v)} unite="kg" format={(v) => v.toFixed(2).replace(".", ",")} accent={C.jauneEncre} />
              {([["cm", "Taille", pas(40, 120, 0.5), 60], ["pc", "Périmètre crânien", pas(30, 56, 0.5), 40]] as [string, string, number[], number][]).map(([c, nom, vals, def]) => (
                <View key={c} style={{ marginTop: 16 }}>
                  {data[c] === undefined || data[c] === "" ? (
                    <Pressable accessibilityRole="button" onPress={() => { vibrer(); set(c, def); }} style={{ minHeight: 44, justifyContent: "center" }}><T f="gras" style={{ color: C.violet }}>+ Ajouter : {nom.toLowerCase()}</T></Pressable>
                  ) : (<>
                    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}><T f="gras">{nom}</T>
                      <Pressable onPress={() => set(c, undefined)} style={{ minHeight: 44, justifyContent: "center", paddingHorizontal: 6 }}><T style={{ color: C.doux }}>Retirer</T></Pressable></View>
                    <Roue valeurs={vals} valeur={Number(String(data[c]).replace(",", ".")) || def} set={(v) => set(c, v)} unite="cm" format={(v) => String(v).replace(".", ",")} accent={C.jauneEncre} />
                  </>)}
                </View>
              ))}
            </>)}

            {k === "vaccin" && (<>
              <Heure t={t} set={setT} titre="Date" />
              <T f="gras" style={{ marginBottom: 8 }}>Quel vaccin ?</T>
              {/* 2 janv. 2027 (Jeremy) : proposer les vaccins du calendrier, ceux du moment en premier */}
              {(() => {
                const faits = new Set(ev.filter((e) => e.kind === "vaccin" && e.id !== existant?.id).map((e) => e.data?.cal || (e.data?.nom || "").toLowerCase()));
                const doses = CALENDRIER.flatMap((r) => r.doses.map((d) => ({ ...d, titre: r.titre, quand: bb.naissance ? moisDate(bb.naissance, r.mois).getTime() : 0 })))
                  .filter((d) => !faits.has(d.id) && !faits.has(d.nom.toLowerCase()));
                const bientot = doses.filter((d) => !bb.naissance || d.quand < Date.now() + 21 * 86400000);
                const plusTard = doses.filter((d) => !bientot.includes(d));
                const choix = (d: { id: string; nom: string }) => { vibrer(); setData((x: any) => ({ ...x, nom: d.nom, cal: d.id, autre: false })); };
                const ligne = (d: typeof doses[0]) => {
                  const actif = data.cal === d.id;
                  return (
                    <Pressable key={d.id} accessibilityRole="radio" accessibilityState={{ selected: actif }} onPress={() => choix(d)}
                      style={{ flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: actif ? C.rose : C.blanc, borderRadius: 16, padding: 12, marginBottom: 8, borderWidth: 2, borderColor: actif ? C.roseEncre : "transparent" }}>
                      <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: actif ? C.roseEncre : C.ligne, alignItems: "center", justifyContent: "center" }}>{actif && <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: C.roseEncre }} />}</View>
                      <View style={{ flex: 1 }}><T f="gras" style={{ fontSize: 14 }}>{d.nom}</T><T style={{ fontSize: 12, color: C.doux }}>{d.titre}{d.oblig ? " · obligatoire" : " · recommandé"}</T></View>
                    </Pressable>
                  );
                };
                return (<>
                  {bientot.map(ligne)}
                  {plusTard.length > 0 && (data.plusTard ? plusTard.map(ligne) : (
                    <Pressable onPress={() => set("plusTard", true)} style={{ minHeight: 44, justifyContent: "center" }}><T f="gras" style={{ color: C.violet }}>Voir les vaccins des mois suivants ({plusTard.length})</T></Pressable>
                  ))}
                  <T f="gras" style={{ marginTop: 10, marginBottom: 6, fontSize: 13, color: C.doux }}>Autres vaccins</T>
                  <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
                    {["Grippe", "BCG (tuberculose)", "Varicelle", "Hépatite A", "Covid-19", "Bronchiolite (nirsévimab)"].map((n) => <Puce key={n} titre={n} actif={data.nom === n && !data.cal} couleur={C.roseEncre} onPress={() => { vibrer(); setData((x: any) => ({ ...x, nom: n, cal: undefined, autre: false })); }} />)}
                    <Puce titre="Autre" actif={!!data.autre} couleur={C.roseEncre} onPress={() => setData((x: any) => ({ ...x, nom: "", cal: undefined, autre: true }))} />
                  </View>
                  {(data.autre || (data.nom && !data.cal && !["Grippe", "BCG (tuberculose)", "Varicelle", "Hépatite A", "Covid-19", "Bronchiolite (nirsévimab)"].includes(data.nom))) && <Champ valeur={data.nom || ""} onChange={(s) => set("nom", s)} placeholder="Nom écrit dans le carnet de santé" />}
                </>);
              })()}
            </>)}

            {k === "note" && <Champ valeur={data.texte || ""} onChange={(s) => set("texte", s)} placeholder="Ex. Il a bien mangé sa purée, un peu grognon après la sieste" multiline style={{ minHeight: 110, textAlignVertical: "top" }} />}

            {k !== "note" && <Remarque valeur={data.remarque || ""} set={(v) => set("remarque", v)} k={k} />}
            <Bouton titre="Enregistrer" style={{ marginTop: 24 }} desactive={(k === "note" && !data.texte?.trim()) || (k === "med" && !data.nom?.trim()) || (k === "vaccin" && !data.nom?.trim()) || (k === "mesure" && !data.kg && !data.cm && !data.pc) || (k === "bib" && mode === "sein" && !Number(data.g) && !Number(data.d))} onPress={() => enregistrer()} />
            </>)}
          </>
        )}

        {existant && (
          <Pressable accessibilityRole="button" onPress={() => {
            const go = () => { supprimer(existant.id); router.back(); };
            if (Platform.OS === "web") go(); else Alert.alert("Supprimer ?", "Ce moment sera supprimé pour toute la famille.", [{ text: "Annuler", style: "cancel" }, { text: "Supprimer", style: "destructive", onPress: go }]);
          }} style={{ marginTop: 16, minHeight: 48, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 6 }}>
            <IconeGenre k="poubelle" c={C.rouge} t={20} /><T f="gras" style={{ color: C.rouge }}>Supprimer</T>
          </Pressable>
        )}
        {existant?.auteur ? <T style={{ textAlign: "center", color: C.doux, fontSize: 13, marginTop: 8 }}>Noté par {existant.auteur === lire().profil?.moi.prenom ? "toi" : existant.auteur}</T> : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// Note libre sur n'importe quel moment (2 janv. 2027, Jeremy) : « un peu mal au ventre »...
const EXEMPLES: Partial<Record<Kind, string>> = { bib: "Ex. a un peu régurgité, mal au ventre", couche: "Ex. selles très liquides, érythème", dodo: "Ex. réveils fréquents, a pleuré", soin: "Ex. peau sèche sur les joues", med: "Ex. fièvre à 38,5 avant la prise", mesure: "Ex. mesuré chez le pédiatre", vaccin: "Ex. un peu de fièvre le soir" };
function Remarque({ valeur, set, k }: { valeur: string; set: (v: string) => void; k: Kind }) {
  return (
    <View style={{ marginTop: 14, marginBottom: 14 }}>
      <T f="gras" style={{ marginBottom: 6 }}>Note <T style={{ color: C.doux }}>(facultatif)</T></T>
      <Champ valeur={valeur} onChange={set} placeholder={EXEMPLES[k] || "Ce que tu veux retenir"} multiline style={{ minHeight: 64, textAlignVertical: "top" }} />
    </View>
  );
}
