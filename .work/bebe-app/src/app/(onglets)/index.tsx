// Accueil : un geste, c'est noté. Synchronisé en direct avec l'autre parent et la personne qui garde l'enfant.
import { router } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { Animated, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { IconeGenre, Nuage } from "../../composants/icones";
import { T, vibrer } from "../../composants/ui";
import { age, dernier, dernierPoids, dodoEnCours, duree, heure, ilYa, nuitsCompletes, prochainBiberon, texte, debutJour } from "../../lib/calc";
import { BannierePub } from "../../lib/pub";
import { ajouter, Ev, liste, modifier, supprimer, useStore } from "../../lib/store";
import { C, GENRES, Kind } from "../../lib/theme";

const COULEURS_MEMBRES = [["#FFD8C2", "#8A3A12"], ["#CDEFE3", "#14614F"], ["#E6E1FF", "#4335C4"], ["#D9EEFF", "#2467A8"], ["#FFF1C9", "#8A6400"]];
const initiale = (s: string) => (s || "?").trim().slice(0, 1).toUpperCase();

export default function Accueil() {
  const ins = useSafeAreaInsets();
  const profil = useStore((e) => e.profil)!;
  const events = useStore((e) => e.events);
  const membres = useStore((e) => e.membres);
  const enLigne = useStore((e) => e.enLigne);
  const [, tic] = useState(0);
  useEffect(() => { const t = setInterval(() => tic((n) => n + 1), 30000); return () => clearInterval(t); }, []);
  const [nuitForcee, setNuitForcee] = useState<boolean | null>(null);
  const [toast, setToast] = useState<{ msg: string; ev: Ev; annuler: () => void } | null>(null);
  const opacite = useRef(new Animated.Value(0)).current;

  const ev = useMemo(() => liste(events), [events]);
  const garde = profil.moi.role === "garde";
  const h = new Date().getHours();
  const nuit = nuitForcee ?? (profil.nuitAuto && (h >= 21 || h < 7));
  const dodo = dodoEnCours(ev);
  const prevu = prochainBiberon(ev);
  const nuits = nuitsCompletes(ev);
  const aujourd = ev.filter((e) => new Date(e.t) >= debutJour(new Date()));
  const bibsJour = aujourd.filter((e) => e.kind === "bib");
  const mlJour = bibsJour.reduce((s, e) => s + (Number(e.data?.ml) || 0), 0);

  function montrer(msg: string, e: Ev, annuler?: () => void) {
    setToast({ msg, ev: e, annuler: annuler || (() => supprimer(e.id)) });
    opacite.setValue(0);
    Animated.timing(opacite, { toValue: 1, duration: 160, useNativeDriver: true }).start();
    setTimeout(() => setToast((t) => (t && t.ev.id === e.id ? null : t)), 5000);
  }
  function tape(k: Kind) {
    vibrer();
    if (k === "bib") {
      const der = dernier(ev, "bib");
      if (!der?.data?.ml) { router.push({ pathname: "/noter", params: { k } }); return; }
      const e = ajouter("bib", { ml: der.data.ml, type: der.data.type || "infantile" });
      montrer("Biberon " + der.data.ml + " ml noté à " + heure(e.t), e);
    } else if (k === "dodo") {
      if (dodo) { const avant = dodo; const apres = { ...dodo, data: { ...dodo.data, fin: new Date().toISOString() } }; modifier(apres); montrer("Réveil noté, sieste de " + duree(Date.now() - new Date(dodo.t).getTime()), apres, () => modifier({ ...avant, data: { ...avant.data, fin: undefined } })); }
      else { const e = ajouter("dodo", {}); montrer("Dodo commencé à " + heure(e.t), e); }
    } else router.push({ pathname: "/noter", params: { k } });
  }
  function depuis(k: Kind) {
    if (k === "dodo") return dodo ? "dort depuis " + duree(Date.now() - new Date(dodo.t).getTime()) : (() => { const d = dernier(ev, "dodo"); return d?.data?.fin ? "réveillé " + heure(d.data.fin) : "appuie pour commencer"; })();
    if (k === "mesure") { const p = dernierPoids(ev); return p ? String(p.data.kg).replace(".", ",") + " kg" : "noter une mesure"; }
    const d = dernier(ev, k);
    return d ? ilYa(d.t) : k === "bib" ? "noter le premier" : "rien aujourd'hui";
  }

  const boutons: Kind[] = garde ? ["bib", "couche", "dodo", "med", "soin", "note"] : ["bib", "couche", "dodo", "soin", "med", "mesure"];
  const autres = membres.filter((m) => m.id !== profil.moi.id);
  const relais = !garde ? ev.find((e) => e.auteur && e.auteur !== profil.moi.prenom && Date.now() - new Date(e.t).getTime() < 12 * 3600000) : null;

  if (nuit) return <Nuit ev={ev} tape={tape} dodo={dodo} quitter={() => setNuitForcee(false)} garde={garde} />;

  return (
    <View style={{ flex: 1, backgroundColor: C.fond }}>
      <ScrollView contentContainerStyle={{ paddingTop: ins.top + 8, paddingHorizontal: 20, paddingBottom: garde ? ins.bottom + 30 : 120 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <Nuage dort={!!dodo} />
          <View style={{ flex: 1 }}>
            <T style={{ fontSize: 13, color: C.doux }} numberOfLines={1}>{garde ? "Tu gardes" : "Mon suivi bébé"}{!enLigne ? " - hors ligne" : ""}</T>
            <T f="titre" style={{ fontSize: 26 }} numberOfLines={1}>{profil.bebe || "Bébé"}{age(profil.naissance) ? ", " + age(profil.naissance) : ""}</T>
          </View>
          <View style={{ flexDirection: "row" }}>
            {[profil.moi, ...autres].slice(0, 3).map((m, i) => { const c = COULEURS_MEMBRES[i % 5]; return (
              <View key={m.id} accessibilityLabel={m.prenom} style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: c[0], borderWidth: 2, borderColor: C.fond, marginLeft: i ? -8 : 0, alignItems: "center", justifyContent: "center" }}><T f="gras" style={{ fontSize: 13, color: c[1] }}>{initiale(m.prenom)}</T></View>
            ); })}
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="Passer en mode nuit" onPress={() => setNuitForcee(true)} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: C.blanc, alignItems: "center", justifyContent: "center" }}><IconeGenre k="nuit" c={C.violet} t={22} /></Pressable>
        </View>

        {garde && <Relais ev={ev} />}

        <View style={{ marginTop: 14, backgroundColor: C.blanc, borderRadius: 26, padding: 14, paddingHorizontal: 18, flexDirection: "row", alignItems: "center", gap: 12 }}>
          {dodo ? (
            <View style={{ flex: 1 }}><T style={{ fontSize: 13, color: C.doux }}>{profil.bebe || "Bébé"} dort depuis {heure(dodo.t)}</T><T f="titre" style={{ fontSize: 24 }}>{duree(Date.now() - new Date(dodo.t).getTime())}</T></View>
          ) : prevu ? (
            <View style={{ flex: 1 }}><T style={{ fontSize: 13, color: C.doux }}>{prevu.nuit ? "Il fait ses nuits, prochain biberon" : "Prochain biberon vers"}</T><T f="titre" style={{ fontSize: 24 }}>{prevu.nuit ? "au réveil" : heure(prevu.quand)}</T></View>
          ) : (
            <View style={{ flex: 1 }}><T style={{ fontSize: 13, color: C.doux }}>Prévisions</T><T f="gras" style={{ fontSize: 15 }}>Note quelques biberons, je prévois le suivant.</T></View>
          )}
          {nuits >= 2 && !dodo && <View style={{ backgroundColor: C.violetPale, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 8 }}><T f="gras" style={{ color: "#4335C4", fontSize: 13, textAlign: "center" }}>Nuits complètes{"\n"}depuis {nuits} jours</T></View>}
          {dodo && <Pressable accessibilityRole="button" onPress={() => tape("dodo")} style={{ backgroundColor: C.violet, borderRadius: 16, paddingHorizontal: 14, minHeight: 46, justifyContent: "center" }}><T f="gras" style={{ color: C.blanc }}>Il est réveillé</T></Pressable>}
        </View>

        <View style={{ marginTop: 14, flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 10 }}>
          {boutons.map((k) => { const g = GENRES[k]; return (
            <Pressable key={k} accessibilityRole="button" accessibilityLabel={g.nom + ", " + depuis(k)} onPress={() => (k === "note" ? router.push({ pathname: "/noter", params: { k } }) : tape(k))} onLongPress={() => router.push({ pathname: "/noter", params: { k } })} delayLongPress={350}
              style={({ pressed }) => ({ width: "31.5%", minHeight: 104, borderRadius: 24, backgroundColor: g.fond, alignItems: "center", justifyContent: "center", paddingVertical: 10, paddingHorizontal: 4, transform: [{ scale: pressed ? 0.95 : 1 }] })}>
              <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: C.blanc, alignItems: "center", justifyContent: "center" }}><IconeGenre k={k} c={g.encre} /></View>
              <T f="titre" style={{ fontSize: 16, marginTop: 6 }}>{k === "dodo" && dodo ? "Réveil" : g.nom}</T>
              <T style={{ fontSize: 11, color: "#4A4770", textAlign: "center" }} numberOfLines={1}>{depuis(k)}</T>
            </Pressable>
          ); })}
        </View>
        {!garde && <T style={{ fontSize: 12, color: C.doux, textAlign: "center", marginTop: 8 }}>Un appui : c'est noté. Appui long : quantité et détails.</T>}

        {relais && (
          <View style={{ marginTop: 14, backgroundColor: C.relais, borderRadius: 22, padding: 12, flexDirection: "row", gap: 10, alignItems: "center" }}>
            <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: "#FFD8C2", alignItems: "center", justifyContent: "center" }}><T f="gras" style={{ color: "#8A3A12", fontSize: 13 }}>{initiale(relais.auteur)}</T></View>
            <T style={{ flex: 1, fontSize: 13, color: C.relaisEncre }}>{relais.auteur} a noté : {texte(relais).toLowerCase()}, {heure(relais.t)}.</T>
          </View>
        )}

        <View style={{ marginTop: 16, flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" }}>
          <T f="titre" style={{ fontSize: 19 }}>Aujourd'hui</T>
          <T style={{ fontSize: 13, color: C.doux }}>{bibsJour.length} biberon{bibsJour.length > 1 ? "s" : ""}{mlJour ? ", " + mlJour + " ml" : ""}</T>
        </View>
        <View style={{ marginTop: 8, backgroundColor: C.blanc, borderRadius: 24, paddingHorizontal: 14 }}>
          {aujourd.length === 0 && <T style={{ color: C.doux, paddingVertical: 18, textAlign: "center" }}>Rien de noté aujourd'hui. Touche un bouton pour commencer.</T>}
          {aujourd.slice(0, 30).map((e, i) => (
            <Pressable key={e.id} onPress={() => router.push({ pathname: "/noter", params: { id: e.id } })} style={{ flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 9, borderTopWidth: i ? 1 : 0, borderTopColor: "#EEF1FA" }}>
              <T f="gras" style={{ width: 62, color: C.doux, fontSize: 14 }}>{heure(e.t)}</T>
              <View style={{ width: 32, height: 32, borderRadius: 10, backgroundColor: GENRES[e.kind].fond, alignItems: "center", justifyContent: "center" }}><IconeGenre k={e.kind} c={GENRES[e.kind].encre} t={18} /></View>
              <T style={{ flex: 1, fontSize: 15 }} numberOfLines={2}>{texte(e)}</T>
              <T style={{ fontSize: 12, color: C.doux }}>{e.auteur === profil.moi.prenom ? "Toi" : e.auteur}</T>
            </Pressable>
          ))}
        </View>
        {!garde && <BannierePub />}
      </ScrollView>

      {toast && (
        <Animated.View style={{ opacity: opacite, position: "absolute", left: 20, right: 20, bottom: garde ? ins.bottom + 20 : 104, backgroundColor: C.encre, borderRadius: 18, paddingVertical: 10, paddingHorizontal: 14, flexDirection: "row", alignItems: "center" }}>
          <T f="gras" style={{ color: C.blanc, flex: 1 }}>{toast.msg}</T>
          <Pressable onPress={() => { const e = toast.ev; setToast(null); router.push({ pathname: "/noter", params: { id: e.id } }); }} style={{ padding: 8 }}><T f="gras" style={{ color: "#C3BAFF" }}>Modifier</T></Pressable>
          <Pressable onPress={() => { const a = toast.annuler; setToast(null); a(); }} style={{ padding: 8 }}><T f="gras" style={{ color: "#C3BAFF" }}>Annuler</T></Pressable>
        </Animated.View>
      )}
    </View>
  );
}

// Carte de passage de relais pour la personne qui garde : l'essentiel d'un coup d'œil
function Relais({ ev }: { ev: Ev[] }) {
  const b = dernier(ev, "bib"), m = dernier(ev, "med"), d = dernier(ev, "dodo"), n = dernier(ev, "note");
  return (
    <View style={{ marginTop: 14, backgroundColor: C.relais, borderRadius: 22, padding: 14 }}>
      <T f="titre" style={{ fontSize: 17, marginBottom: 6, color: C.relaisEncre }}>À savoir</T>
      <T style={{ color: C.relaisEncre }}>Dernier biberon : {b ? heure(b.t) + (b.data?.ml ? " (" + b.data.ml + " ml)" : "") + ", " + ilYa(b.t) : "pas encore noté"}</T>
      {d && <T style={{ color: C.relaisEncre }}>{d.data?.fin ? "Réveillé à " + heure(d.data.fin) : "Dort depuis " + heure(d.t)}</T>}
      {m && Date.now() - new Date(m.t).getTime() < 24 * 3600000 && <T style={{ color: C.relaisEncre }}>Médicament : {texte(m)} à {heure(m.t)}</T>}
      {n && Date.now() - new Date(n.t).getTime() < 24 * 3600000 && <T style={{ color: C.relaisEncre }}>Note de {n.auteur} : {n.data?.texte}</T>}
    </View>
  );
}

// Mode nuit : très sombre et rouge, énorme bouton Biberon, utilisable d'une main
function Nuit({ ev, tape, dodo, quitter, garde }: { ev: Ev[]; tape: (k: Kind) => void; dodo: Ev | null; quitter: () => void; garde: boolean }) {
  const ins = useSafeAreaInsets();
  const b = dernier(ev, "bib");
  return (
    <View style={{ flex: 1, backgroundColor: C.nuitFond, paddingTop: ins.top + 12, paddingHorizontal: 20, paddingBottom: garde ? ins.bottom + 16 : 104, gap: 14 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <T f="gras" style={{ color: C.nuitTexte, fontSize: 16 }}>Mode nuit</T>
        <Pressable accessibilityRole="button" onPress={quitter} style={{ minHeight: 44, paddingHorizontal: 14, justifyContent: "center", borderRadius: 22, borderWidth: 1, borderColor: C.nuitLigne }}><T f="gras" style={{ color: C.nuitDoux }}>Mode jour</T></Pressable>
      </View>
      <View style={{ borderRadius: 24, borderWidth: 1.5, borderColor: C.nuitLigne, padding: 16, alignItems: "center" }}>
        <T f="gras" style={{ color: C.nuitDoux }}>Dernier biberon</T>
        <T f="titre" style={{ color: C.nuitTexte, fontSize: 40 }}>{b ? heure(b.t) : "-"}</T>
        {b && <T f="gras" style={{ color: C.nuitDoux, textAlign: "center" }}>{ilYa(b.t)}{b.data?.ml ? ", " + b.data.ml + " ml" : ""}{b.auteur ? ", par " + b.auteur : ""}</T>}
      </View>
      <Pressable accessibilityRole="button" onPress={() => tape("bib")} style={({ pressed }) => ({ flex: 1, borderRadius: 28, backgroundColor: pressed ? "#4A1E1A" : C.nuitBouton, alignItems: "center", justifyContent: "center" })}>
        <T f="titre" style={{ color: C.nuitTexte, fontSize: 32 }}>Biberon</T>
        <T f="gras" style={{ color: C.nuitDoux, marginTop: 4 }}>Toucher pour noter {heure(new Date())}</T>
      </Pressable>
      <View style={{ flexDirection: "row", gap: 14, height: 130 }}>
        {(["couche", "dodo"] as Kind[]).map((k) => (
          <Pressable key={k} accessibilityRole="button" onPress={() => tape(k)} style={({ pressed }) => ({ flex: 1, borderRadius: 28, backgroundColor: pressed ? C.nuitBouton : C.nuitCarte, alignItems: "center", justifyContent: "center" })}>
            <T f="titre" style={{ color: C.nuitTexte, fontSize: 24 }}>{k === "dodo" ? (dodo ? "Réveil" : "Dodo") : "Couche"}</T>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
