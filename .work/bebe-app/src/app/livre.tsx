// Le livre de bébé (2 janv. 2027) : photos du jour et grandes premières, rangées par mois d'âge, partagées avec la famille.
import { router, Stack, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Alert, Image, Pressable, ScrollView, Switch, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useBebe } from "../composants/bebes";
import { Bouton, T, vibrer } from "../composants/ui";
import { supprimerPhoto, urlsPhotos } from "../lib/photos";
import { BannierePub, interstitiel } from "../lib/pub";
import { rappels, setRappelPhoto } from "../lib/rappels";
import { PREMIERES } from "../lib/souvenirs";
import { Ev, liste, supprimer, useStore } from "../lib/store";
import { C } from "../lib/theme";
import { CarteCompte } from "../composants/carteCompte";

const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const dateLongue = (t: string) => { const d = new Date(t); return d.getDate() + " " + MOIS[d.getMonth()] + " " + d.getFullYear(); };
function ageA(naissance: string | null, t: string): number | null {
  if (!naissance) return null;
  const n = new Date(naissance), a = new Date(t);
  let m = (a.getFullYear() - n.getFullYear()) * 12 + a.getMonth() - n.getMonth();
  if (a.getDate() < n.getDate()) m--;
  return Math.max(0, m);
}
const titreMois = (m: number | null) => m === null ? "Souvenirs" : m === 0 ? "Le premier mois" : m < 24 ? m + " mois" : Math.floor(m / 12) + " ans";

export default function Livre() {
  const ins = useSafeAreaInsets();
  const bb = useBebe();
  const events = useStore((e) => e.events);
  const bebeActif = useStore((e) => e.bebeActif);
  const souvenirs = useMemo(() => liste(events, bebeActif).filter((e) => e.kind === "souvenir"), [events, bebeActif]);
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [notif, setNotif] = useState(rappels().photo);
  useFocusEffect(useCallback(() => { interstitiel(); }, []));
  useEffect(() => { const ids = souvenirs.map((s) => s.data?.photo).filter(Boolean); if (ids.length) urlsPhotos(ids).then(setUrls); }, [souvenirs]);

  const faites = new Set(souvenirs.map((s) => s.data?.premiere).filter(Boolean));
  const groupes: [number | null, Ev[]][] = [];
  for (const s of souvenirs) {
    const m = ageA(bb.naissance, s.t);
    const g = groupes.find((x) => x[0] === m);
    if (g) g[1].push(s); else groupes.push([m, [s]]);
  }
  const retirer = (s: Ev) => Alert.alert("Retirer ce souvenir ?", "La photo sera supprimée pour toute la famille.", [{ text: "Annuler", style: "cancel" }, { text: "Retirer", style: "destructive", onPress: () => { if (s.data?.photo) supprimerPhoto(s.data.photo); supprimer(s.id); } }]);

  return (
    <ScrollView style={{ backgroundColor: C.fond }} contentContainerStyle={{ padding: 20, paddingBottom: ins.bottom + 40, gap: 14 }}>
      <Stack.Screen options={{ title: "Le livre de " + bb.prenom }} />
      <CarteCompte ou="livre" jours={2} />
      <T style={{ color: C.doux }}>{souvenirs.length ? souvenirs.length + " souvenir" + (souvenirs.length > 1 ? "s" : "") + ", visibles seulement par ta famille." : "Une photo par jour, et dans un an tu auras le film de sa première année."}</T>
      <View style={{ flexDirection: "row", gap: 10 }}>
        <Bouton titre="📸  Photo du jour" style={{ flex: 1 }} onPress={() => { vibrer(); router.push("/souvenir"); }} />
      </View>

      <View style={{ flexDirection: "row", alignItems: "center", backgroundColor: C.blanc, borderRadius: 18, padding: 14, gap: 10 }}>
        <View style={{ flex: 1 }}><T f="gras">Me rappeler la photo du jour</T><T style={{ fontSize: 13, color: C.doux }}>Une notification chaque soir à 19 h</T></View>
        <Switch value={notif} onValueChange={async (v) => { const ok = await setRappelPhoto(v, bb.prenom); setNotif(ok ? v : false); if (!ok && v) Alert.alert("Notifications désactivées", "Autorise les notifications de Tibou : suivi bébé dans les Réglages."); }} />
      </View>

      <View>
        <T f="titre" style={{ fontSize: 19, marginBottom: 8 }}>Les grandes premières</T>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 10 }}>
          {PREMIERES.map((p) => {
            const fait = faites.has(p.id);
            return (
              <Pressable key={p.id} accessibilityRole="button" accessibilityLabel={p.nom + (fait ? ", fait" : "")} onPress={() => { if (!fait) { vibrer(); router.push({ pathname: "/souvenir", params: { premiere: p.id } }); } }}
                style={{ width: 104, backgroundColor: fait ? C.jaune : C.blanc, borderRadius: 18, padding: 10, alignItems: "center", opacity: fait ? 1 : 0.9 }}>
                <T style={{ fontSize: 28, lineHeight: 36 }}>{p.emoji}</T>
                <T f="gras" style={{ fontSize: 12, textAlign: "center", color: fait ? C.jauneEncre : C.encre }} numberOfLines={2}>{p.nom}</T>
                <T style={{ fontSize: 11, color: fait ? C.jauneEncre : C.doux, marginTop: 2 }}>{fait ? "✓ Gardé" : "+ Ajouter"}</T>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {groupes.map(([m, liste]) => (
        <View key={String(m)} style={{ gap: 10 }}>
          <T f="titre" style={{ fontSize: 20 }}>{titreMois(m)}</T>
          {liste.map((s) => (
            <Pressable key={s.id} onPress={() => router.push({ pathname: "/photo", params: { id: s.id } })} onLongPress={() => retirer(s)} style={{ backgroundColor: C.blanc, borderRadius: 22, overflow: "hidden" }}>
              {s.data?.photo ? (urls[s.data.photo] ? <Image source={{ uri: urls[s.data.photo] }} style={{ width: "100%", aspectRatio: 1 }} resizeMode="cover" /> : <View style={{ width: "100%", aspectRatio: 1, backgroundColor: C.ligne }} />) : null}
              <View style={{ padding: 12 }}>
                {s.data?.premiereNom ? <T f="gras" style={{ color: C.jauneEncre }}>{s.data.premiereNom}</T> : null}
                {s.data?.legende ? <T style={{ marginTop: 2 }}>{s.data.legende}</T> : null}
                <T style={{ fontSize: 12, color: C.doux, marginTop: 4 }}>{dateLongue(s.t)}{s.auteur ? " · " + s.auteur : ""}</T>
              </View>
            </Pressable>
          ))}
        </View>
      ))}
      {souvenirs.length > 0 && <T style={{ fontSize: 12, color: C.doux, textAlign: "center" }}>Appui long sur un souvenir pour le retirer.</T>}
      <BannierePub />
    </ScrollView>
  );
}
