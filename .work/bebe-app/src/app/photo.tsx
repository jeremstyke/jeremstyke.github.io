// Voir un souvenir du livre de bébé en grand (2 janv. 2027, Jeremy : « dans Aujourd'hui, quand on clique sur la photo du jour, on devrait pouvoir la voir »)
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Image, Pressable, ScrollView, Share, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { T } from "../composants/ui";
import { supprimerPhoto, urlsPhotos } from "../lib/photos";
import { supprimer, useStore } from "../lib/store";
import { C } from "../lib/theme";

const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

export default function Photo() {
  const ins = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const e = useStore((s) => (id ? s.events[id] : undefined));
  const [url, setUrl] = useState<string | null>(null);
  const [rate, setRate] = useState(false);
  const charger = () => { const ph = e?.data?.photo; if (!ph) return; setRate(false); urlsPhotos([ph]).then((u) => { if (u[ph]) setUrl(u[ph]); else setRate(true); }).catch(() => setRate(true)); };
  useEffect(charger, [e?.data?.photo]);
  if (!e) return <View style={{ flex: 1, backgroundColor: "#000" }} />;
  const d = new Date(e.t);
  const quand = d.getDate() + " " + MOIS[d.getMonth()] + " " + d.getFullYear() + ", " + d.getHours() + " h " + String(d.getMinutes()).padStart(2, "0");
  const retirer = () => Alert.alert("Retirer ce souvenir ?", "La photo sera supprimée pour toute la famille.", [{ text: "Annuler", style: "cancel" }, { text: "Retirer", style: "destructive", onPress: () => { if (e.data?.photo) supprimerPhoto(e.data.photo); supprimer(e.id); router.back(); } }]);
  return (
    <ScrollView style={{ backgroundColor: "#0E0D16" }} contentContainerStyle={{ paddingTop: ins.top + 8, paddingBottom: ins.bottom + 30 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 16, marginBottom: 10 }}>
        <Pressable accessibilityRole="button" onPress={() => router.back()} style={{ minHeight: 44, justifyContent: "center" }}><T f="gras" style={{ color: "#fff", fontSize: 17 }}>Fermer</T></Pressable>
        <Pressable accessibilityRole="button" onPress={() => router.push("/livre")} style={{ minHeight: 44, justifyContent: "center" }}><T f="gras" style={{ color: "#C3BAFF", fontSize: 17 }}>Tout le livre</T></Pressable>
      </View>
      {e.data?.photo ? (url ? <Image source={{ uri: url }} onError={() => { setUrl(null); setRate(true); }} style={{ width: "100%", aspectRatio: 3 / 4 }} resizeMode="contain" accessibilityLabel={e.data?.legende || "Photo du jour"} />
        : <View style={{ width: "100%", aspectRatio: 3 / 4, alignItems: "center", justifyContent: "center", gap: 12 }}>{rate ? <><T style={{ color: "#fff", textAlign: "center", paddingHorizontal: 30 }}>La photo n'a pas pu se charger. Vérifie ta connexion.</T><Pressable accessibilityRole="button" onPress={charger} style={{ minHeight: 44, paddingHorizontal: 18, borderRadius: 14, backgroundColor: "#2A2840", justifyContent: "center" }}><T f="gras" style={{ color: "#C3BAFF" }}>Réessayer</T></Pressable></> : <ActivityIndicator color="#fff" />}</View>) : null}
      <View style={{ padding: 20, gap: 4 }}>
        {e.data?.premiereNom ? <T f="titre" style={{ color: "#FFD76A", fontSize: 22 }}>{e.data.premiereNom}</T> : null}
        {e.data?.legende ? <T style={{ color: "#fff", fontSize: 18 }}>{e.data.legende}</T> : null}
        <T style={{ color: "#A7A3BE", fontSize: 14, marginTop: 4 }}>{quand}{e.auteur ? " · ajouté par " + e.auteur : ""}</T>
        <View style={{ flexDirection: "row", gap: 10, marginTop: 18 }}>
          {url ? <Pressable accessibilityRole="button" onPress={() => Share.share({ url, message: e.data?.legende || "" }).catch(() => {})} style={{ flex: 1, minHeight: 48, borderRadius: 16, backgroundColor: C.violet, alignItems: "center", justifyContent: "center" }}><T f="gras" style={{ color: "#fff" }}>Partager</T></Pressable> : null}
          <Pressable accessibilityRole="button" onPress={retirer} style={{ minHeight: 48, paddingHorizontal: 18, borderRadius: 16, backgroundColor: "#2A2840", alignItems: "center", justifyContent: "center" }}><T f="gras" style={{ color: "#FF8A8A" }}>Retirer</T></Pressable>
        </View>
      </View>
    </ScrollView>
  );
}
