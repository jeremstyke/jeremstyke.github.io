// Liste d'envies reçue par un lien : on voit les envies, avec un lien vers une boutique partenaire ou Amazon.
import { useLocalSearchParams, useNavigation, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";
import { listeLire, partenairesEnvies, Produit } from "../lib/api";
import { C } from "../lib/theme";
import { Bouton } from "../lib/ui";
import { CarteEnvie } from "../lib/envie";

export default function VoirListe() {
  const { l } = useLocalSearchParams<{ l: string }>();
  const router = useRouter();
  const nav = useNavigation();
  const [etat, setEtat] = useState<"charge" | "ok" | "absente" | "reseau">("charge");
  const [titre, setTitre] = useState("");
  const [items, setItems] = useState<string[]>([]);
  const [prods, setProds] = useState<(Produit | null)[]>([]);

  useEffect(() => {
    if (!l) { setEtat("absente"); return; }
    listeLire(String(l)).then((j) => {
      if (!j.ok) { setEtat("absente"); return; }
      const t = j.titre || (j.prenom ? `Les envies de ${j.prenom}` : "Liste d'envies");
      setTitre(t); nav.setOptions({ title: j.prenom ? `Les envies de ${j.prenom}` : "Liste d'envies" });
      const its: string[] = j.items || [];
      setItems(its); setEtat("ok");
      partenairesEnvies(its).then(setProds).catch(() => {});
    }).catch(() => setEtat("reseau"));
  }, [l]);

  if (etat === "charge") return <View style={s.centre}><ActivityIndicator color={C.vert} /></View>;
  if (etat !== "ok") return (
    <View style={[s.centre, { padding: 24 }]}>
      <Text style={s.t}>{etat === "reseau" ? "Pas de connexion. Vérifie ton réseau et réessaie." : "Cette liste n'existe plus."}</Text>
      <Bouton titre="Retour à l'accueil" onPress={() => router.replace("/")} style={{ marginTop: 16 }} />
    </View>
  );
  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 50 }}>
      <View style={s.carte}>
        <Text style={s.t}>{titre}</Text>
        {items.length ? items.map((x, k) => <CarteEnvie key={k} envie={x} produit={prods[k] || null} />) : <Text style={{ color: C.doux, fontSize: 15, marginTop: 8 }}>Liste vide pour l'instant.</Text>}
      </View>
      <Bouton titre="💝 Faire ma liste d'envies" type="bord" onPress={() => router.push("/envies")} style={{ marginTop: 16 }} />
      <Text style={{ color: C.doux, fontSize: 12, marginTop: 10, textAlign: "center" }}>Les liens vers Amazon et nos boutiques partenaires sont des liens affiliés.</Text>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  centre: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: C.fond },
  carte: { backgroundColor: C.blanc, borderRadius: 20, padding: 18, borderWidth: 1, borderColor: C.ligne },
  t: { fontSize: 20, fontWeight: "800", color: C.encre, textAlign: "center" },
});
