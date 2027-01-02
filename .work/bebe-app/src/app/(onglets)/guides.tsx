// Guides (2 janv. 2027, Jeremy : « les guides plus jolis ») : couvertures illustrées, guide du mois en grand,
// carrousels « en ce moment » et « mois par mois », liste des autres guides. Pubs natives entre les guides.
import { router } from "expo-router";
import { Fragment } from "react";
import { Image, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ChoixBebe, useBebe } from "../../composants/bebes";
import { T } from "../../composants/ui";
import { couverture } from "../../lib/couvertures";
import { Guide, minutes, moisRevolus, useGuides } from "../../lib/guides";
import { BannierePub, PubNative } from "../../lib/pub";
import { C } from "../../lib/theme";

const ouvrir = (g: Guide) => router.push({ pathname: "/guide", params: { id: g.id } });
const RATIO = 1200 / 630;

function Pastille({ txt, fond = C.violetPale, coul = C.violet }: { txt: string; fond?: string; coul?: string }) {
  return <View style={{ alignSelf: "flex-start", backgroundColor: fond, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 }}><T f="gras" style={{ fontSize: 12, color: coul }}>{txt}</T></View>;
}

function Couv({ g, rayon = 0, style }: { g: Guide; rayon?: number; style?: any }) {
  return (
    <View style={[{ aspectRatio: RATIO, backgroundColor: C.violetPale, borderRadius: rayon, overflow: "hidden", alignItems: "center", justifyContent: "center" }, style]}>
      <T style={{ fontSize: 40, position: "absolute" }}>{g.emoji}</T>
      <Image source={couverture(g.id)} style={{ width: "100%", height: "100%" }} resizeMode="cover" />
    </View>
  );
}

function Grand({ g }: { g: Guide }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={"Le guide du mois : " + g.titre} onPress={() => ouvrir(g)}
      style={({ pressed }) => ({ backgroundColor: C.blanc, borderRadius: 26, overflow: "hidden", transform: [{ scale: pressed ? 0.98 : 1 }], shadowColor: "#26244A", shadowOpacity: 0.08, shadowRadius: 16, shadowOffset: { width: 0, height: 8 } })}>
      <Couv g={g} />
      <View style={{ padding: 18, gap: 6 }}>
        <View style={{ flexDirection: "row", gap: 8 }}><Pastille txt="Le guide du mois" fond={C.violet} coul={C.blanc} /><Pastille txt={minutes(g) + " min de lecture"} /></View>
        <T f="titre" style={{ fontSize: 22, marginTop: 4 }}>{g.titre}</T>
        <T style={{ color: C.doux, fontSize: 15, lineHeight: 21 }}>{g.resume}</T>
      </View>
    </Pressable>
  );
}

function Tuile({ g, largeur, marque }: { g: Guide; largeur: number; marque?: string }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={g.titre} onPress={() => ouvrir(g)}
      style={({ pressed }) => ({ width: largeur, backgroundColor: C.blanc, borderRadius: 22, overflow: "hidden", transform: [{ scale: pressed ? 0.97 : 1 }] })}>
      <Couv g={g} />
      <View style={{ padding: 12, gap: 4, flex: 1 }}>
        {marque && <Pastille txt={marque} />}
        <T f="titre" style={{ fontSize: 16, lineHeight: 20 }} numberOfLines={2}>{g.titre}</T>
        <T style={{ color: C.doux, fontSize: 12 }}>{minutes(g)} min</T>
      </View>
    </Pressable>
  );
}

function Ligne({ g }: { g: Guide }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={g.titre} onPress={() => ouvrir(g)}
      style={({ pressed }) => ({ backgroundColor: C.blanc, borderRadius: 20, padding: 10, flexDirection: "row", gap: 12, alignItems: "center", transform: [{ scale: pressed ? 0.98 : 1 }] })}>
      <Couv g={g} rayon={14} style={{ width: 110 }} />
      <View style={{ flex: 1 }}>
        <T f="titre" style={{ fontSize: 16, lineHeight: 20 }} numberOfLines={2}>{g.titre}</T>
        <T style={{ color: C.doux, fontSize: 13, marginTop: 3 }} numberOfLines={2}>{g.resume}</T>
      </View>
    </Pressable>
  );
}

function Titre({ txt, sous }: { txt: string; sous?: string }) {
  return <View style={{ marginTop: 14 }}><T f="titre" style={{ fontSize: 21 }}>{txt}</T>{sous && <T style={{ color: C.doux, fontSize: 13, marginTop: 2 }}>{sous}</T>}</View>;
}

export default function Guides() {
  const ins = useSafeAreaInsets();
  const guides = useGuides();
  const bb = useBebe();
  const m = moisRevolus(bb.naissance);
  const duMois = m === null ? null : guides.find((g) => g.mois === Math.min(m + 1, 12)) || null;
  const mensuels = guides.filter((g) => g.mois).sort((a, b) => (a.mois || 0) - (b.mois || 0));
  const pratiques = guides.filter((g) => !g.mois && (m === null || (m >= g.de && m < g.a)));
  const autres = guides.filter((g) => !g.mois && !pratiques.includes(g));
  const carrousel = (children: any) => (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}>{children}</ScrollView>
  );
  return (
    <ScrollView style={{ backgroundColor: C.fond }} contentContainerStyle={{ paddingTop: ins.top + 10, paddingHorizontal: 20, paddingBottom: 120, gap: 12 }}>
      <View>
        <T f="titre" style={{ fontSize: 30 }}>Guides</T>
        <T style={{ color: C.doux, marginTop: 2 }}>Des repères simples, mois après mois.</T>
      </View>
      <ChoixBebe />
      {duMois && <>
        <T f="gras" style={{ color: C.doux, marginTop: 4 }}>{bb.prenom} a {m === 0 ? "moins d'un mois" : m + " mois"}</T>
        <Grand g={duMois} />
      </>}
      {!bb.naissance && (
        <Pressable onPress={() => router.push("/famille")} style={{ backgroundColor: C.violetPale, borderRadius: 20, padding: 16 }}>
          <T f="gras" style={{ color: C.violet }}>Ajoute la date de naissance de {bb.prenom} dans Famille pour voir son guide du mois.</T>
        </Pressable>
      )}
      {!!pratiques.length && <>
        <Titre txt={"Pour " + bb.prenom + " en ce moment"} sous="Choisis selon son âge" />
        {carrousel(pratiques.map((g) => <Tuile key={g.id} g={g} largeur={230} />))}
        <PubNative />
      </>}
      <Titre txt="Mois par mois" sous="De la naissance à 1 an" />
      {carrousel(mensuels.map((g) => <Tuile key={g.id} g={g} largeur={170} marque={g === duMois ? "En ce moment" : g.mois === 1 ? "0 mois" : (g.mois! - 1) + " mois"} />))}
      {!!autres.length && <Titre txt="Tous les autres guides" />}
      {autres.map((g, i) => <Fragment key={g.id}><Ligne g={g} />{i % 4 === 3 && <PubNative />}</Fragment>)}
      <T style={{ color: C.doux, fontSize: 12, textAlign: "center", marginTop: 8 }}>Ces guides donnent des repères généraux et ne remplacent pas l'avis d'un médecin. En cas d'urgence, appelle le 15.</T>
      <BannierePub />
    </ScrollView>
  );
}
