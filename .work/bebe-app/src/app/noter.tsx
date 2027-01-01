// Noter ou modifier un moment (biberon, couche, dodo, soins, médicament, mesure, vaccin, note).
// Règle d'or : des cases à toucher plutôt que du texte à taper. L'appli ne calcule jamais de dose de médicament.
import { router, Stack, useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useBebe } from "../composants/bebes";
import { IconeGenre } from "../composants/icones";
import { Bouton, Champ, Puce, T, vibrer } from "../composants/ui";
import { dernier, dernierPoids, heure, ilYa } from "../lib/calc";
import { ajouter, Ev, liste, lire, modifier, supprimer, useStore } from "../lib/store";
import { C, GENRES, Kind } from "../lib/theme";

const ML = [60, 90, 120, 150, 180, 210, 240];
const SOINS: [string, string][] = [["bain", "Bain"], ["cheveux", "Cheveux lavés"], ["nez", "Nez"], ["creme", "Crème"], ["ongles", "Ongles"], ["cordon", "Cordon"], ["massage", "Massage"]];
const MEDS = ["Paracétamol", "Ventoline", "Vitamine D", "Autre"];
const DOSE_AIDE: Record<string, string> = { "Paracétamol": "Graduation utilisée, ex. 6 kg", "Ventoline": "Ex. 2 bouffées avec chambre", "Vitamine D": "Ex. 1 goutte", Autre: "Dose indiquée sur l'ordonnance" };

function Heure({ t, set, titre = "Heure" }: { t: Date; set: (d: Date) => void; titre?: string }) {
  const b = (min: number) => (
    <Pressable accessibilityRole="button" onPress={() => { vibrer(); set(new Date(Math.min(Date.now(), t.getTime() + min * 60000))); }} style={{ minWidth: 56, minHeight: 46, borderRadius: 23, backgroundColor: C.blanc, alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: C.ligne }}>
      <T f="gras">{min > 0 ? "+" + min : min}</T>
    </Pressable>
  );
  return (
    <View style={{ marginBottom: 18 }}>
      <T f="gras" style={{ marginBottom: 8 }}>{titre}</T>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        {b(-15)}{b(-5)}
        <View style={{ flex: 1, alignItems: "center" }}><T f="titre" style={{ fontSize: 26 }}>{heure(t)}</T><T style={{ color: C.doux, fontSize: 12 }}>{t.toDateString() === new Date().toDateString() ? "aujourd'hui" : t.getDate() + "/" + (t.getMonth() + 1)}</T></View>
        {b(5)}{b(15)}
      </View>
    </View>
  );
}

export default function Noter() {
  const ins = useSafeAreaInsets();
  const q = useLocalSearchParams<{ k?: string; id?: string }>();
  const events = useStore((e) => e.events);
  const bebeActif = useStore((e) => e.bebeActif);
  const ev = useMemo(() => liste(events, bebeActif), [events, bebeActif]);
  const bb = useBebe();
  const existant: Ev | undefined = q.id ? events[q.id] : undefined;
  const k = (existant?.kind || q.k || "bib") as Kind;
  const g = GENRES[k];
  const d0 = existant?.data || {};
  const derSoin = dernier(ev, "soin")?.data || { bain: true };
  const [t, setT] = useState(existant ? new Date(existant.t) : new Date());
  const [data, setData] = useState<any>(existant ? { ...d0 } : k === "soin" ? { ...Object.fromEntries(SOINS.map(([c]) => [c, !!derSoin[c]])), bain: true } : k === "bib" ? { ml: dernier(ev, "bib")?.data?.ml || 120, type: dernier(ev, "bib")?.data?.type || "infantile" } : k === "med" ? { nom: "Paracétamol" } : {});
  const [fin, setFin] = useState<Date | null>(existant?.data?.fin ? new Date(existant.data.fin) : null);
  const [mlLibre, setMlLibre] = useState("");
  const set = (c: string, v: any) => setData((x: any) => ({ ...x, [c]: v }));
  const poids = dernierPoids(ev);
  const derMed = k === "med" ? dernier(ev, "med", (e) => e.data?.nom === data.nom && e.id !== existant?.id) : null;

  function enregistrer(extra?: any) {
    const d = { ...data, ...(extra || {}) };
    if (k === "bib" && mlLibre.trim()) d.ml = Number(mlLibre.replace(",", ".")) || d.ml;
    if (k === "dodo") { if (fin) d.fin = fin.toISOString(); else delete d.fin; }
    if (k === "mesure") { for (const c of ["kg", "cm", "pc"]) if (d[c] !== undefined && d[c] !== "") d[c] = Number(String(d[c]).replace(",", ".")) || undefined; }
    if (existant) modifier({ ...existant, t: t.toISOString(), data: d }); else ajouter(k, d, t);
    router.back();
  }
  const titre = existant ? "Modifier" : k === "mesure" ? "Nouvelle mesure" : k === "med" ? "Médicament" : k === "note" ? "Note pour la famille" : g.nom;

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
            {([["pipi", "Pipi", { pipi: true }], ["selles", "Selles", { selles: true }], ["deux", "Les deux", { pipi: true, selles: true }]] as [string, string, any][]).map(([c, nom, v]) => (
              <Bouton key={c} titre={nom} fond={C.menthe} encre={C.mentheEncre} style={{ marginBottom: 12, minHeight: 64 }} onPress={() => enregistrer(v)} />
            ))}
          </>
        ) : (
          <>
            {k !== "mesure" && k !== "vaccin" && <Heure t={t} set={setT} titre={k === "dodo" ? "Début" : "Heure"} />}

            {k === "bib" && (<>
              <T f="gras" style={{ marginBottom: 8 }}>Quantité</T>
              <View style={{ flexDirection: "row", flexWrap: "wrap" }}>{ML.map((m) => <Puce key={m} titre={m + " ml"} actif={!mlLibre && data.ml === m} couleur={C.pecheEncre} onPress={() => { setMlLibre(""); set("ml", m); }} />)}</View>
              <Champ valeur={mlLibre} onChange={setMlLibre} placeholder="Autre quantité (ml)" clavier="number-pad" style={{ marginBottom: 16 }} />
              <T f="gras" style={{ marginBottom: 8 }}>Lait</T>
              <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
                <Puce titre="Lait infantile" actif={data.type !== "maternel"} couleur={C.pecheEncre} onPress={() => set("type", "infantile")} />
                <Puce titre="Lait maternel" actif={data.type === "maternel"} couleur={C.pecheEncre} onPress={() => set("type", "maternel")} />
              </View>
            </>)}

            {k === "couche" && existant && (
              <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
                <Puce titre="Pipi" actif={!!data.pipi} couleur={C.mentheEncre} onPress={() => set("pipi", !data.pipi)} />
                <Puce titre="Selles" actif={!!data.selles} couleur={C.mentheEncre} onPress={() => set("selles", !data.selles)} />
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
              <T style={{ color: C.doux, fontSize: 13, marginTop: 8 }}>L'appli ne calcule jamais de dose. Suis l'ordonnance ou la notice, et en cas de doute, demande à ton pharmacien ou à ton médecin. Si ton enfant respire mal, appelle le 15.</T>
            </>)}

            {k === "mesure" && (<>
              <Heure t={t} set={setT} titre="Date" />
              <T f="gras" style={{ marginBottom: 6 }}>Poids (kg)</T>
              <Champ valeur={data.kg !== undefined ? String(data.kg) : ""} onChange={(s) => set("kg", s)} placeholder={poids ? String(poids.data.kg).replace(".", ",") : "Ex. 6,3"} clavier="decimal-pad" />
              <T f="gras" style={{ marginTop: 14, marginBottom: 6 }}>Taille (cm)</T>
              <Champ valeur={data.cm !== undefined ? String(data.cm) : ""} onChange={(s) => set("cm", s)} placeholder="Facultatif" clavier="decimal-pad" />
              <T f="gras" style={{ marginTop: 14, marginBottom: 6 }}>Périmètre crânien (cm)</T>
              <Champ valeur={data.pc !== undefined ? String(data.pc) : ""} onChange={(s) => set("pc", s)} placeholder="Facultatif" clavier="decimal-pad" />
            </>)}

            {k === "vaccin" && (<>
              <Heure t={t} set={setT} titre="Date" />
              <T f="gras" style={{ marginBottom: 6 }}>Vaccin</T>
              <Champ valeur={data.nom || ""} onChange={(s) => set("nom", s)} placeholder="Nom écrit dans le carnet de santé" />
            </>)}

            {k === "note" && <Champ valeur={data.texte || ""} onChange={(s) => set("texte", s)} placeholder="Ex. Il a bien mangé sa purée, un peu grognon après la sieste" multiline style={{ minHeight: 110, textAlignVertical: "top" }} />}

            <Bouton titre="Enregistrer" style={{ marginTop: 24 }} desactive={(k === "note" && !data.texte?.trim()) || (k === "med" && !data.nom?.trim()) || (k === "vaccin" && !data.nom?.trim()) || (k === "mesure" && !data.kg && !data.cm && !data.pc)} onPress={() => enregistrer()} />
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
