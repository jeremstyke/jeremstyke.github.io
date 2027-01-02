// Pub (2 janv. 2027, Jeremy) : une pub native toutes les 4 cartes environ.
// Guides : le guide du mois de bébé en premier, puis les autres guides adaptés à son âge (2 janv. 2027, Jeremy).
import { router } from "expo-router";
import { Fragment } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ChoixBebe, useBebe } from "../../composants/bebes";
import { T } from "../../composants/ui";
import { Guide, moisRevolus, useGuides } from "../../lib/guides";
import { PubNative } from "../../lib/pub";
import { C } from "../../lib/theme";

function Carte({ g, grand }: { g: Guide; grand?: boolean }) {
  return (
    <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: "/guide", params: { id: g.id } })}
      style={({ pressed }) => ({ backgroundColor: grand ? C.violetPale : C.blanc, borderRadius: 22, padding: grand ? 18 : 14, flexDirection: "row", gap: 12, alignItems: "center", transform: [{ scale: pressed ? 0.98 : 1 }] })}>
      <View style={{ width: grand ? 56 : 46, height: grand ? 56 : 46, borderRadius: 16, backgroundColor: grand ? C.blanc : C.fond, alignItems: "center", justifyContent: "center" }}><T style={{ fontSize: grand ? 28 : 22 }}>{g.emoji}</T></View>
      <View style={{ flex: 1 }}>
        <T f="titre" style={{ fontSize: grand ? 20 : 16 }}>{g.titre}</T>
        <T style={{ color: C.doux, fontSize: 13, marginTop: 2 }} numberOfLines={2}>{g.resume}</T>
      </View>
    </Pressable>
  );
}

export default function Guides() {
  const ins = useSafeAreaInsets();
  const guides = useGuides();
  const bb = useBebe();
  const m = moisRevolus(bb.naissance);
  const duMois = m === null ? null : guides.find((g) => g.mois === Math.min(m + 1, 12)) || null;
  const mensuels = guides.filter((g) => g.mois && g !== duMois);
  const pratiques = guides.filter((g) => !g.mois && (m === null || (m >= g.de && m < g.a)));
  const autres = guides.filter((g) => !g.mois && !pratiques.includes(g));
  return (
    <ScrollView style={{ backgroundColor: C.fond }} contentContainerStyle={{ paddingTop: ins.top + 10, paddingHorizontal: 20, paddingBottom: 120, gap: 12 }}>
      <T f="titre" style={{ fontSize: 28 }}>Guides</T>
      <ChoixBebe />
      {duMois && <>
        <T f="gras" style={{ color: C.doux, marginTop: 4 }}>{bb.prenom} a {m === 0 ? "moins d'un mois" : m + " mois"} : le guide du mois</T>
        <Carte g={duMois} grand />
      </>}
      {!bb.naissance && <T style={{ color: C.doux }}>Ajoute la date de naissance dans Famille pour voir le guide du mois de {bb.prenom}.</T>}
      <T f="titre" style={{ fontSize: 20, marginTop: 10 }}>Pour {bb.prenom} en ce moment</T>
      {pratiques.map((g, i) => (
        <Fragment key={g.id}>
          <Carte g={g} />
          {i === 2 && <PubNative />}
        </Fragment>
      ))}
      {!!autres.length && <T f="titre" style={{ fontSize: 20, marginTop: 10 }}>Autres guides</T>}
      {autres.map((g, i) => <Fragment key={g.id}><Carte g={g} />{i % 4 === 3 && <PubNative />}</Fragment>)}
      <T f="titre" style={{ fontSize: 20, marginTop: 10 }}>Mois par mois</T>
      {mensuels.map((g, i) => <Fragment key={g.id}><Carte g={g} />{i % 4 === 3 && <PubNative />}</Fragment>)}
      <T style={{ color: C.doux, fontSize: 12, textAlign: "center", marginTop: 8 }}>Ces guides donnent des repères généraux et ne remplacent pas l'avis d'un médecin. En cas d'urgence, appelle le 15.</T>
    </ScrollView>
  );
}
