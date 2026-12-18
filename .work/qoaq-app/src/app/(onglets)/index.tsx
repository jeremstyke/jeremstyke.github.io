// Accueil : bouton pour un nouveau tirage et la liste des tirages gardés sur le téléphone.
import { router, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ecouter, nomType, Tirage, tirages, TYPES } from "../../lib/stock";
import { C } from "../../lib/theme";
import { Bouton, Carte } from "../../lib/ui";

export default function Accueil() {
  const h = useSafeAreaInsets().top;
  const [liste, setListe] = useState<Tirage[]>([]);
  const charger = useCallback(() => { tirages().then(setListe); }, []);
  useFocusEffect(charger);
  useEffect(() => ecouter(charger), [charger]);

  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingTop: h + 12, paddingBottom: 40 }}>
      <View style={st.tete}>
        <Image source={require("../../../assets/icon.png")} style={st.logo} />
        <Text style={st.nom}>{"Qui offre à qui\u00a0?"}</Text>
      </View>
      <Text style={st.intro}>Le tirage au sort de cadeaux, gratuit et sans compte. Chacun reçoit son lien privé : personne ne connaît le tirage, pas même toi.</Text>

      <View style={st.hero}>
        <Text style={st.heroT}>Organiser un tirage</Text>
        <Text style={st.heroP}>Noël en famille, collègues, amis, ange gardien... C'est prêt en 2 minutes.</Text>
        <Bouton titre="Nouveau tirage" type="bord" onPress={() => router.push("/nouveau")} style={{ marginTop: 12, borderColor: C.blanc }} />
      </View>

      <Text style={st.sec}>Un tirage pour chaque occasion</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", marginBottom: 14 }}>
        {TYPES.filter((x) => x[0] !== "autre").map(([k, n, , e]) => (
          <Pressable key={k} accessibilityRole="button" onPress={() => router.push(`/nouveau?type=${k}`)} style={({ pressed }) => [st.occ, pressed && { opacity: 0.7 }]}>
            <Text style={st.occT}>{e} {n}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={st.sec}>Mes tirages</Text>
      {liste.length === 0 ? (
        <Carte><Text style={{ color: C.doux, fontSize: 15, lineHeight: 21 }}>Tes tirages apparaîtront ici. Tu pourras renvoyer les liens et voir qui a déjà découvert son résultat.</Text></Carte>
      ) : liste.map((t) => (
        <Pressable key={t.id} accessibilityRole="button" onPress={() => router.push(`/tirage/${t.id}`)} style={({ pressed }) => [st.ligne, pressed && { opacity: 0.8 }]}>
          <Text style={{ fontSize: 26, marginRight: 12 }}>{(TYPES.find((x) => x[0] === t.t) || TYPES[TYPES.length - 1])[3]}</Text>
          <View style={{ flex: 1 }}>
            <Text style={st.ev} numberOfLines={1}>{t.ev || nomType(t.t)}</Text>
            <Text style={st.meta}>{t.n} participants{t.b ? ` · ${t.b} €` : ""}{t.d ? ` · ${t.d.split("-").reverse().join("/")}` : ""}</Text>
          </View>
          <Text style={{ color: C.doux, fontSize: 22 }}>›</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const st = StyleSheet.create({
  tete: { flexDirection: "row", alignItems: "center", marginBottom: 8 },
  logo: { width: 44, height: 44, borderRadius: 11, marginRight: 10 },
  nom: { fontSize: 26, fontWeight: "900", color: C.nuit },
  intro: { color: C.doux, fontSize: 15, lineHeight: 21, marginBottom: 16 },
  hero: { backgroundColor: C.nuit, borderRadius: 20, padding: 18, marginBottom: 22 },
  heroT: { color: C.blanc, fontSize: 22, fontWeight: "900" },
  heroP: { color: "#cfe3da", fontSize: 15, lineHeight: 21, marginTop: 6 },
  occ: { backgroundColor: C.blanc, borderWidth: 1.5, borderColor: C.ligne, borderRadius: 20, paddingHorizontal: 13, minHeight: 40, justifyContent: "center", marginRight: 8, marginBottom: 8 },
  occT: { fontSize: 15, fontWeight: "700", color: C.encre },
  sec: { fontSize: 20, fontWeight: "900", color: C.encre, marginBottom: 10 },
  ligne: { flexDirection: "row", alignItems: "center", backgroundColor: C.blanc, borderRadius: 16, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: C.ligne },
  ev: { fontSize: 16, fontWeight: "800", color: C.encre },
  meta: { fontSize: 14, color: C.doux, marginTop: 2 },
});
