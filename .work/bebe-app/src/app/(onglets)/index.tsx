// Accueil : un geste, c'est noté. Synchronisé en direct avec l'autre parent et la personne qui garde l'enfant.
import { router } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { Animated, Image, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Path } from "react-native-svg";
import { ChoixBebe, useBebe } from "../../composants/bebes";
import { Avatar } from "../../composants/avatar";
import { IconeGenre, Nuage } from "../../composants/icones";
import { T, vibrer } from "../../composants/ui";
import { age, dernier, dernierPoids, dodoEnCours, duree, heure, ilYa, nuitsCompletes, prochainBiberon, texte, debutJour } from "../../lib/calc";
import { BannierePub } from "../../lib/pub";
import { urlsPhotos } from "../../lib/photos";
import { CarteCompte } from "../../composants/carteCompte";
import { ajouter, calculerNuit, Ev, liste, modifier, setNuitForcee, supprimer, tempsCote, useStore } from "../../lib/store";
import { C, GENRES, Kind } from "../../lib/theme";

const couleursMembres = () => [[C.peche, C.pecheEncre], [C.menthe, C.mentheEncre], [C.violetPale, C.violet], [C.ciel, C.cielEncre], [C.jaune, C.jauneEncre]];
const initiale = (s: string) => (s || "?").trim().slice(0, 1).toUpperCase();

export default function Accueil() {
  const ins = useSafeAreaInsets();
  const profil = useStore((e) => e.profil)!;
  const events = useStore((e) => e.events);
  const membres = useStore((e) => e.membres);
  const enLigne = useStore((e) => e.enLigne);
  const [, tic] = useState(0);
  useEffect(() => { const t = setInterval(() => tic((n) => n + 1), 30000); return () => clearInterval(t); }, []);
  const [toast, setToast] = useState<{ msg: string; ev: Ev; annuler: () => void } | null>(null);
  const opacite = useRef(new Animated.Value(0)).current;

  const bebeActif = useStore((e) => e.bebeActif);
  const ev = useMemo(() => liste(events, bebeActif), [events, bebeActif]);
  const bb = useBebe();
  const garde = profil.moi.role === "garde";
  const h = new Date().getHours();
  const nuit = useStore(calculerNuit);
  const dodo = dodoEnCours(ev);
  const prevu = prochainBiberon(ev);
  const nuits = nuitsCompletes(ev);
  const aujourd = ev.filter((e) => new Date(e.t) >= debutJour(new Date()));
  const bibsJour = aujourd.filter((e) => e.kind === "bib");
  const nbSein = bibsJour.filter((e) => e.data?.mode === "sein").length, nbBib = bibsJour.length - nbSein;
  const chrono = useStore((e) => e.chrono);
  const allaite = dernier(ev, "bib")?.data?.mode === "sein";
  const mlJour = bibsJour.reduce((s, e) => s + (Number(e.data?.ml) || 0), 0);

  function montrer(msg: string, e: Ev, annuler?: () => void) {
    setToast({ msg, ev: e, annuler: annuler || (() => supprimer(e.id)) });
    opacite.setValue(0);
    Animated.timing(opacite, { toValue: 1, duration: 160, useNativeDriver: true }).start();
    setTimeout(() => setToast((t) => (t && t.ev.id === e.id ? null : t)), 5000);
  }
  // 2 janv. 2027 (Jeremy) : un appui ouvre toujours la fiche, pour choisir la quantité, l'heure et les détails
  function tape(k: Kind) {
    vibrer();
    if (k === "dodo" && dodo) { router.push({ pathname: "/noter", params: { id: dodo.id } }); return; }
    router.push({ pathname: "/noter", params: { k } });
  }
  function reveil() {
    if (!dodo) return;
    vibrer();
    const avant = dodo; const apres = { ...dodo, data: { ...dodo.data, fin: new Date().toISOString() } }; modifier(apres);
    montrer("Réveil noté, sieste de " + duree(Date.now() - new Date(dodo.t).getTime()), apres, () => modifier({ ...avant, data: { ...avant.data, fin: undefined } }));
  }
  function depuis(k: Kind) {
    if (k === "dodo") return dodo ? "dort depuis " + duree(Date.now() - new Date(dodo.t).getTime()) : (() => { const d = dernier(ev, "dodo"); return d?.data?.fin ? "réveillé " + heure(d.data.fin) : "appuie pour commencer"; })();
    if (k === "mesure") { const p = dernierPoids(ev); return p ? String(p.data.kg).replace(".", ",") + " kg" : "noter une mesure"; }
    if (k === "bib" && chrono) return "tétée en cours";
    const d = dernier(ev, k);
    return d ? ilYa(d.t) : k === "bib" ? "noter le premier" : "rien aujourd'hui";
  }

  const boutons: Kind[] = garde ? ["bib", "couche", "dodo", "med", "soin", "note"] : ["bib", "couche", "dodo", "soin", "med", "mesure"];
  const autres = membres.filter((m) => m.id !== profil.moi.id);
  const relais = !garde ? ev.find((e) => e.auteur && e.auteur !== profil.moi.prenom && Date.now() - new Date(e.t).getTime() < 12 * 3600000) : null;


  return (
    <View style={{ flex: 1, backgroundColor: C.fond }}>
      <ScrollView contentContainerStyle={{ paddingTop: ins.top + 8, paddingHorizontal: 20, paddingBottom: garde ? ins.bottom + 30 : 120 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <Nuage dort={!!dodo} />
          <View style={{ flex: 1 }}>
            <T style={{ fontSize: 13, color: C.doux }} numberOfLines={1}>{garde ? "Tu gardes" : "Tibou : suivi bébé"}{!enLigne ? " - hors ligne" : ""}</T>
            <T f="titre" style={{ fontSize: bb.nb > 1 ? 22 : 26 }} numberOfLines={1} adjustsFontSizeToFit>{bb.prenom}{age(bb.naissance) ? ", " + age(bb.naissance) : ""}</T>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="Voir la famille" hitSlop={8} disabled={garde} onPress={() => { vibrer(); router.navigate("/famille"); }} style={{ flexDirection: "row", paddingVertical: 6 }}>
            {[profil.moi, ...autres].slice(0, bb.nb > 1 ? 2 : 3).map((m, i) => { const c = couleursMembres()[i % 5]; return (
              <View key={m.id} style={{ marginLeft: i ? -8 : 0 }}><Avatar id={m.id} nom={m.prenom} t={32} fond={c[0]} encre={c[1]} bord={C.fond} /></View>
            ); })}
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel={nuit ? "Revenir au mode jour" : "Passer en mode nuit"} onPress={() => setNuitForcee(!nuit)} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: C.blanc, alignItems: "center", justifyContent: "center" }}><IconeGenre k="nuit" c={C.violet} t={22} /></Pressable>
        </View>
        {bb.nb > 1 && <View style={{ marginTop: 12 }}><ChoixBebe /></View>}

        {garde && <Relais ev={ev} />}

        {chrono && (
          <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: "/noter", params: { k: "bib" } })} style={{ marginTop: 14, backgroundColor: C.peche, borderRadius: 22, padding: 14, paddingHorizontal: 18, flexDirection: "row", alignItems: "center", gap: 12 }}>
            <T style={{ fontSize: 26 }}>🤱</T>
            <View style={{ flex: 1 }}><T f="titre" style={{ fontSize: 17, color: C.pecheEncre }}>Tétée en cours{chrono.cote ? " : sein " + (chrono.cote === "g" ? "gauche" : "droit") : " (en pause)"}</T><T style={{ color: C.pecheEncre, fontSize: 13 }}>{(() => { const m = Math.floor((tempsCote(chrono, "g") + tempsCote(chrono, "d")) / 60000); return m ? m + " min au total" : "Moins d'une minute"; })()}. Touche pour continuer.</T></View>
          </Pressable>
        )}
        <View style={{ marginTop: 14, backgroundColor: C.blanc, borderRadius: 26, padding: 14, paddingHorizontal: 18, flexDirection: "row", alignItems: "center", gap: 12 }}>
          {dodo ? (
            <View style={{ flex: 1 }}><T style={{ fontSize: 13, color: C.doux }}>{bb.prenom} dort depuis</T><T f="titre" style={{ fontSize: 24 }}>{duree(Date.now() - new Date(dodo.t).getTime())}</T><T style={{ fontSize: 12, color: C.doux }}>endormi à {heure(dodo.t)}</T></View>
          ) : prevu ? (
            <View style={{ flex: 1 }}><T style={{ fontSize: 13, color: C.doux }}>{prevu.nuit ? "Il fait ses nuits, prochain repas" : allaite ? "Prochaine tétée vers" : "Prochain biberon vers"}</T><T f="titre" style={{ fontSize: 24 }}>{prevu.nuit ? "au réveil" : heure(prevu.quand)}</T></View>
          ) : (
            <View style={{ flex: 1 }}><T style={{ fontSize: 13, color: C.doux }}>Prévisions</T><T f="gras" style={{ fontSize: 15 }}>Note quelques repas, je prévois le suivant.</T></View>
          )}
          {nuits >= 2 && !dodo && <View style={{ backgroundColor: C.violetPale, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 8 }}><T f="gras" style={{ color: C.violet, fontSize: 13, textAlign: "center" }}>Nuits complètes{"\n"}depuis {nuits} jours</T></View>}
          {dodo && <Pressable accessibilityRole="button" onPress={reveil} style={{ backgroundColor: C.violet, borderRadius: 16, paddingHorizontal: 14, minHeight: 46, justifyContent: "center" }}><T f="gras" style={{ color: C.blanc }}>Il est réveillé</T></Pressable>}
        </View>

        <View style={{ marginTop: 14, flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 10 }}>
          {boutons.map((k) => { const g = GENRES[k]; return (
            <Pressable key={k} accessibilityRole="button" accessibilityLabel={g.nom + ", " + depuis(k)} onPress={() => (k === "note" ? router.push({ pathname: "/noter", params: { k } }) : tape(k))} onLongPress={() => router.push({ pathname: "/noter", params: { k } })} delayLongPress={350}
              style={({ pressed }) => ({ width: "31.5%", minHeight: 104, borderRadius: 24, backgroundColor: g.fond, alignItems: "center", justifyContent: "center", paddingVertical: 10, paddingHorizontal: 4, transform: [{ scale: pressed ? 0.95 : 1 }] })}>
              <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: C.blanc, alignItems: "center", justifyContent: "center" }}><IconeGenre k={k} c={g.encre} /></View>
              <T f="titre" style={{ fontSize: 16, marginTop: 6 }}>{k === "dodo" && dodo ? "Réveil" : k === "bib" && (allaite || chrono) ? "Tétée" : g.nom}</T>
              <T style={{ fontSize: 11, color: C.doux, textAlign: "center" }} numberOfLines={1}>{depuis(k)}</T>
            </Pressable>
          ); })}
        </View>
        {!garde && <T style={{ fontSize: 12, color: C.doux, textAlign: "center", marginTop: 8 }}>Touche une case pour noter.</T>}

        {relais && (
          <View style={{ marginTop: 14, backgroundColor: C.relais, borderRadius: 22, padding: 12, flexDirection: "row", gap: 10, alignItems: "center" }}>
            <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: C.peche, alignItems: "center", justifyContent: "center" }}><T f="gras" style={{ color: C.pecheEncre, fontSize: 13 }}>{initiale(relais.auteur)}</T></View>
            <T style={{ flex: 1, fontSize: 13, color: C.relaisEncre }}>{relais.auteur} a noté : {texte(relais).toLowerCase()}, {heure(relais.t)}.</T>
          </View>
        )}

        {!garde && (() => {
          // 2 janv. 2027 : entrée du livre de bébé (photo du jour)
          const sv = ev.filter((e) => e.kind === "souvenir");
          const debut = debutJour(new Date());
          const auj = sv.some((e) => new Date(e.t) >= debut);
          // 2 janv. 2027 (Jeremy : « quand je clique sur photo du jour, je vois pas la photo ») : la photo du jour s'ouvre en grand, avec sa miniature
          const duJour = sv.filter((e) => new Date(e.t) >= debut && e.data?.photo).sort((a, b) => ((a.data?.premiere ? 1 : 0) - (b.data?.premiere ? 1 : 0)) || (+new Date(b.t) - +new Date(a.t)))[0];
          return (
            <Pressable accessibilityRole="button" onPress={() => { vibrer(); if (duJour) router.push({ pathname: "/photo", params: { id: duJour.id } }); else router.push(auj ? "/livre" : "/souvenir"); }} onLongPress={() => router.push("/livre")}
              style={{ marginTop: 14, backgroundColor: C.jaune, borderRadius: 22, padding: 14, flexDirection: "row", alignItems: "center", gap: 12 }}>
              {duJour ? <Miniature id={duJour.data.photo} /> : <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: C.blanc, alignItems: "center", justifyContent: "center" }}><IconeGenre k="souvenir" c={C.jauneEncre} t={24} /></View>}
              <View style={{ flex: 1 }}>
                <T f="titre" style={{ fontSize: 16, color: C.jauneEncre }}>{auj ? "Le livre de " + bb.prenom : "La photo du jour"}</T>
                <T style={{ fontSize: 13, color: C.jauneEncre }}>{duJour ? "Voir la photo du jour" : auj ? sv.length + " souvenir" + (sv.length > 1 ? "s" : "") + ", photo du jour faite ✓" : sv.length ? "Ajoute le souvenir d'aujourd'hui" : "Commence le livre de " + bb.prenom}</T>
              </View>
              <T f="gras" style={{ color: C.jauneEncre, fontSize: 20 }}>›</T>
            </Pressable>
          );
        })()}
        {!garde && ev.length >= 3 && <CarteCompte ou="accueil" style={{ marginTop: 14 }} />}

        <View style={{ marginTop: 16, flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" }}>
          <T f="titre" style={{ fontSize: 19 }}>Aujourd'hui</T>
          <T style={{ fontSize: 13, color: C.doux }}>{[nbBib && nbBib + " biberon" + (nbBib > 1 ? "s" : "") + (mlJour ? ", " + mlJour + " ml" : ""), nbSein && nbSein + " tétée" + (nbSein > 1 ? "s" : "")].filter(Boolean).join(" · ") || "Rien noté"}</T>
        </View>
        <View style={{ marginTop: 8, backgroundColor: C.blanc, borderRadius: 24, paddingHorizontal: 14 }}>
          {aujourd.length === 0 && <T style={{ color: C.doux, paddingVertical: 18, textAlign: "center" }}>Rien de noté aujourd'hui. Touche un bouton pour commencer.</T>}
          {aujourd.slice(0, 30).map((e, i) => (
            <Pressable key={e.id} onPress={() => router.push(e.kind === "souvenir" ? { pathname: "/photo", params: { id: e.id } } : { pathname: "/noter", params: { id: e.id } })} style={{ flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 9, borderTopWidth: i ? 1 : 0, borderTopColor: C.ligne }}>
              <T f="gras" style={{ width: 62, color: C.doux, fontSize: 14 }}>{heure(e.t)}</T>
              <View style={{ width: 32, height: 32, borderRadius: 10, backgroundColor: GENRES[e.kind].fond, alignItems: "center", justifyContent: "center" }}><IconeGenre k={e.kind} c={GENRES[e.kind].encre} t={18} /></View>
              <View style={{ flex: 1 }}><T style={{ fontSize: 15 }} numberOfLines={2}>{texte(e)}</T>{!!e.data?.remarque && <T style={{ fontSize: 13, color: C.doux }} numberOfLines={2}>« {e.data.remarque} »</T>}</View>
              <T style={{ fontSize: 12, color: C.doux }}>{e.auteur === profil.moi.prenom ? "Toi" : e.auteur}</T>
            </Pressable>
          ))}
        </View>
        {!garde && !nuit && <BannierePub />}
      </ScrollView>

      {toast && (
        <Animated.View style={{ opacity: opacite, position: "absolute", left: 20, right: 84, bottom: garde ? ins.bottom + 20 : 104, backgroundColor: "#2A2846", borderWidth: 1, borderColor: "#3A3760", borderRadius: 18, paddingVertical: 10, paddingHorizontal: 14, flexDirection: "row", alignItems: "center" }}>
          <T f="gras" style={{ color: "#FFFFFF", flex: 1 }}>{toast.msg}</T>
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
      {d && <T style={{ color: C.relaisEncre }}>{d.data?.fin ? "Réveillé à " + heure(d.data.fin) : "Dort depuis " + duree(Date.now() - new Date(d.t).getTime())}</T>}
      {m && Date.now() - new Date(m.t).getTime() < 24 * 3600000 && <T style={{ color: C.relaisEncre }}>Médicament : {texte(m)} à {heure(m.t)}</T>}
      {n && Date.now() - new Date(n.t).getTime() < 24 * 3600000 && <T style={{ color: C.relaisEncre }}>Note de {n.auteur} : {n.data?.texte}</T>}
    </View>
  );
}


// Miniature de la photo du jour dans la carte jaune
function Miniature({ id }: { id: string }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => { let ok = true; urlsPhotos([id]).then((u) => { if (ok) setUrl(u[id] || null); }); return () => { ok = false; }; }, [id]);
  return url ? <Image source={{ uri: url }} style={{ width: 48, height: 48, borderRadius: 14, backgroundColor: C.blanc }} accessibilityIgnoresInvertColors />
    : <View style={{ width: 48, height: 48, borderRadius: 14, backgroundColor: C.blanc, alignItems: "center", justifyContent: "center" }}><IconeGenre k="souvenir" c={C.jauneEncre} t={24} /></View>;
}
