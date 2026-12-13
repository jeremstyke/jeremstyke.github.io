// Détail d'un QR code : grand format, partage, photos, modification, suppression.
import React, { useEffect, useRef, useState } from "react";
import { ScrollView, View, Text, Alert, Platform } from "react-native";
import { useLocalSearchParams, router, Stack } from "expo-router";
import QR from "../../composants/QR";
import { Bouton, s, I } from "../../composants/ui";
import { t, Cle } from "../../lib/i18n";
import { C } from "../../lib/theme";
import { code, supprimer, Code, contenu, resume } from "../../lib/qr";
import { partager, dansPhotos } from "../../lib/export";

export default function Detail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [c, setC] = useState<Code | null>(null);
  const [msg, setMsg] = useState("");
  const ref = useRef<any>(null);
  useEffect(() => { code(String(id)).then(setC); }, [id]);
  if (!c) return null;
  const sup = () => {
    const go = async () => { await supprimer(c.id); router.back(); };
    if (Platform.OS === "web") { if (confirm(t("supprimerQ"))) go(); return; }
    Alert.alert(t("supprimerQ"), c.nom, [{ text: t("annuler"), style: "cancel" }, { text: t("supprimer"), style: "destructive", onPress: go }]);
  };
  return (
    <ScrollView style={s.ecran} contentContainerStyle={{ padding: 16 }}>
      <Stack.Screen options={{ title: c.nom }} />
      <View style={[s.carte, { alignItems: "center" }]}>
        <View ref={ref} collapsable={false} style={{ backgroundColor: c.style.bg, padding: 6, borderRadius: 10 }}><QR texte={contenu(c.type, c.champs)} style={c.style} taille={280} /></View>
        <Text style={[s.h2, { marginTop: 12, marginBottom: 2 }]}>{c.nom}</Text>
        <Text style={{ color: C.doux, textAlign: "center" }}>{t(c.type as Cle)} · {resume(c)}</Text>
      </View>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <Bouton titre={t("partager")} icone={I.partager} onPress={async () => { await partager(ref, c.nom); }} />
        <Bouton titre={t("photos")} icone={I.photo} type="contour" onPress={async () => { setMsg((await dansPhotos(ref)) ? t("dansPhotos") : ""); }} />
      </View>
      {msg ? <Text style={{ color: C.ok, fontWeight: "700", textAlign: "center", marginTop: 10 }}>{msg}</Text> : null}
      <View style={{ height: 10 }} />
      <View style={{ flexDirection: "row", gap: 8 }}>
        <Bouton titre={t("modifier")} icone={I.crayon} type="doux" onPress={() => router.push({ pathname: "/creer", params: { id: c.id, type: c.type } })} />
        <Bouton titre={t("supprimer")} icone={I.poubelle} type="danger" onPress={sup} />
      </View>
    </ScrollView>
  );
}
