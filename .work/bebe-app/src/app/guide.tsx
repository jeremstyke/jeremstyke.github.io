// Lecture d'un guide (2 janv. 2027, Jeremy : « les guides plus jolis ») : grande couverture, temps de lecture, intertitres soignés,
// « À lire aussi ». Pubs natives avant le 3e intertitre et à la fin. Interstitiel selon la règle commune (pub.tsx).
import { router, Stack, useLocalSearchParams } from "expo-router";
import { useEffect } from "react";
import { Image, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { T } from "../composants/ui";
import { couverture } from "../lib/couvertures";
import { Guide, guideParId, minutes, useGuides } from "../lib/guides";
import { BannierePub, interstitielGuide, PubNative } from "../lib/pub";
import { C } from "../lib/theme";

const age = (g: Guide) => g.mois ? "De " + g.de + " à " + g.a + " mois" : g.a >= 36 ? "Dès " + g.de + " mois" : "De " + g.de + " à " + g.a + " mois";

function Intertitre({ txt }: { txt: string }) {
  return (
    <View style={{ flexDirection: "row", gap: 10, alignItems: "flex-start", marginTop: 26, marginBottom: 8 }}>
      <View style={{ width: 5, alignSelf: "stretch", borderRadius: 3, backgroundColor: C.violet, marginVertical: 3 }} />
      <T f="titre" style={{ fontSize: 21, flex: 1, lineHeight: 26 }}>{txt}</T>
    </View>
  );
}

export default function LireGuide() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const tous = useGuides();
  const g = guideParId(String(id));
  const ins = useSafeAreaInsets();
  useEffect(() => { interstitielGuide(); }, []);
  if (!g) return <View style={{ flex: 1, backgroundColor: C.fond, padding: 24 }}><T>Ce guide n'existe plus.</T></View>;
  const aussi = tous.filter((x) => x.id !== g.id && (g.mois ? x.mois === g.mois + 1 || (!x.mois && x.de <= g.mois && x.a > g.mois - 1) : !x.mois && x.de < g.a && x.a > g.de)).slice(0, 3);
  let nH = 0;
  return (
    <ScrollView style={{ backgroundColor: C.fond }} contentContainerStyle={{ paddingBottom: ins.bottom + 40 }}>
      <Stack.Screen options={{ title: "" }} />
      <View style={{ aspectRatio: 1200 / 630, backgroundColor: C.violetPale, alignItems: "center", justifyContent: "center" }}>
        <T style={{ fontSize: 56, position: "absolute" }}>{g.emoji}</T>
        <Image source={couverture(g.id)} style={{ width: "100%", height: "100%" }} resizeMode="cover" accessibilityIgnoresInvertColors />
      </View>
      <View style={{ backgroundColor: C.fond, borderTopLeftRadius: 28, borderTopRightRadius: 28, marginTop: -26, paddingHorizontal: 22, paddingTop: 22 }}>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          <View style={{ backgroundColor: C.violetPale, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 }}><T f="gras" style={{ fontSize: 12, color: C.violet }}>{age(g)}</T></View>
          <View style={{ backgroundColor: C.blanc, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 }}><T f="gras" style={{ fontSize: 12, color: C.doux }}>{minutes(g)} min de lecture</T></View>
        </View>
        <T f="titre" style={{ fontSize: 30, lineHeight: 35, marginTop: 12 }}>{g.titre}</T>
        <T style={{ color: C.doux, fontSize: 17, lineHeight: 25, marginTop: 8 }}>{g.resume}</T>
        {g.blocs.map((b, i) => {
          const [type, ...txt] = b;
          if (type === "h") {
            nH++;
            return <View key={i}>{nH === 3 && <View style={{ marginTop: 22 }}><PubNative /></View>}<Intertitre txt={txt[0]} /></View>;
          }
          if (type === "l") return (
            <View key={i} style={{ backgroundColor: C.blanc, borderRadius: 20, padding: 16, gap: 12, marginTop: 10 }}>
              {txt.map((x, j) => (
                <View key={j} style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
                  <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: C.violetPale, alignItems: "center", justifyContent: "center", marginTop: 1 }}><T f="gras" style={{ color: C.violet, fontSize: 12 }}>✓</T></View>
                  <T style={{ flex: 1, fontSize: 16, lineHeight: 23 }}>{x}</T>
                </View>
              ))}
            </View>
          );
          return <T key={i} style={{ fontSize: 17, lineHeight: 26, marginTop: 10 }}>{txt[0]}</T>;
        })}
        <View style={{ marginTop: 28 }}><PubNative /></View>
        {!!aussi.length && <>
          <T f="titre" style={{ fontSize: 21, marginTop: 28, marginBottom: 10 }}>À lire aussi</T>
          <View style={{ gap: 10 }}>
            {aussi.map((x) => (
              <Pressable key={x.id} accessibilityRole="button" onPress={() => router.push({ pathname: "/guide", params: { id: x.id } })}
                style={({ pressed }) => ({ backgroundColor: C.blanc, borderRadius: 20, padding: 10, flexDirection: "row", gap: 12, alignItems: "center", transform: [{ scale: pressed ? 0.98 : 1 }] })}>
                <View style={{ width: 96, aspectRatio: 1200 / 630, borderRadius: 12, overflow: "hidden", backgroundColor: C.violetPale }}><Image source={couverture(x.id)} style={{ width: "100%", height: "100%" }} /></View>
                <View style={{ flex: 1 }}><T f="titre" style={{ fontSize: 15, lineHeight: 19 }} numberOfLines={2}>{x.titre}</T><T style={{ color: C.doux, fontSize: 12, marginTop: 2 }}>{minutes(x)} min</T></View>
              </Pressable>
            ))}
          </View>
        </>}
        <T style={{ color: C.doux, fontSize: 12, marginTop: 24 }}>Repères généraux, qui ne remplacent pas l'avis d'un médecin. En cas d'urgence, appelle le 15.</T>
      </View>
      <BannierePub />
    </ScrollView>
  );
}
