// Accueil : bouton pour un nouveau tirage et la liste des tirages gardés sur le téléphone.
import { router, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { ecouter, nomType, Tirage, tirages, TYPES } from "../../lib/stock";
import { C } from "../../lib/theme";
import { Carte, Entete } from "../../lib/ui";

export default function Accueil() {
  const [liste, setListe] = useState<Tirage[]>([]);
  const charger = useCallback(() => { tirages().then(setListe); }, []);
  useFocusEffect(charger);
  useEffect(() => ecouter(charger), [charger]);

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
      <Entete titre={"Qui offre à qui\u00a0?"} sous="Le tirage au sort de cadeaux : chacun découvre en secret à qui il offre.">
        <Pressable accessibilityRole="button" onPress={() => router.push("/nouveau")} style={({ pressed }) => [st.go, pressed && { opacity: 0.85 }]}>
          <Text style={st.goT}>🎁  Nouveau tirage</Text>
        </Pressable>
      </Entete>
      <View style={{ padding: 16 }}>
      <Text style={st.sec}>Choisis l'occasion</Text>
      <View style={st.grille}>
        {TYPES.filter((x) => x[0] !== "autre").map(([k, n, , e]) => (
          <Pressable key={k} accessibilityRole="button" onPress={() => router.push(`/nouveau?type=${k}`)} style={({ pressed }) => [st.occ, pressed && { opacity: 0.7, transform: [{ scale: 0.98 }] }]}>
            <Text style={{ fontSize: 30 }}>{e}</Text>
            <Text style={st.occT} numberOfLines={1}>{n}</Text>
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
      </View>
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
  go: { marginTop: 18, backgroundColor: C.or, borderRadius: 16, minHeight: 54, alignItems: "center", justifyContent: "center" },
  goT: { color: C.nuit, fontSize: 18, fontWeight: "900" },
  grille: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", marginBottom: 14 },
  occ: { width: "48.5%", backgroundColor: C.blanc, borderWidth: 1, borderColor: C.ligne, borderRadius: 18, paddingVertical: 16, paddingHorizontal: 14, marginBottom: 10 },
  occT: { fontSize: 16, fontWeight: "800", color: C.encre, marginTop: 6 },
  sec: { fontSize: 20, fontWeight: "900", color: C.encre, marginBottom: 10 },
  ligne: { flexDirection: "row", alignItems: "center", backgroundColor: C.blanc, borderRadius: 16, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: C.ligne },
  ev: { fontSize: 16, fontWeight: "800", color: C.encre },
  meta: { fontSize: 14, color: C.doux, marginTop: 2 },
});
