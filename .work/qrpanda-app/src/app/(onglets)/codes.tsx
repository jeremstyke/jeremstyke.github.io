// Liste des QR codes enregistrés sur l'appareil.
import React, { useEffect, useState } from "react";
import { FlatList, View, Text, Pressable, Linking, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import Constants from "expo-constants";
import QR from "../../composants/QR";
import { Bouton, s, I } from "../../composants/ui";
import { t, LANGUE, Cle } from "../../lib/i18n";
import { C } from "../../lib/theme";
import { choixPubDisponibles, ouvrirChoixPub, etatPub } from "../../lib/pub";
import { codes, abonner, Code, contenu, resume } from "../../lib/qr";

export default function MesCodes() {
  const [l, setL] = useState<Code[]>([]);
  useEffect(() => { const f = () => codes().then(setL); f(); return abonner(f); }, []);
  const pied = (
    <View style={{ paddingTop: 10, gap: 10, alignItems: "center" }}>
      <Text style={{ color: C.doux, fontSize: 13 }} onPress={() => Linking.openURL(LANGUE === "fr" ? "https://qrcodegratuit.org/confidentialite/?src=app" : "https://qrcodegratuit.org/en/privacy/?src=app")}>{t("confidentialite")}</Text>
      <Text style={{ color: C.doux, fontSize: 12 }} onLongPress={() => Alert.alert("Pub", etatPub())}>QR Code Panda {Constants.expoConfig?.version}</Text>
      {choixPubDisponibles() ? <Text style={{ color: C.doux, fontSize: 13 }} onPress={ouvrirChoixPub}>{t("choixPub")}</Text> : null}
    </View>
  );
  return (
    <SafeAreaView style={s.ecran} edges={["top"]}>
      <FlatList data={l} keyExtractor={(c) => c.id} numColumns={2} columnWrapperStyle={{ gap: 12 }} contentContainerStyle={{ padding: 16, paddingBottom: 30 }}
        ListHeaderComponent={<Text style={[s.h1, { marginBottom: 16, marginTop: 4 }]}>{t("mesCodes")}</Text>}
        ListEmptyComponent={<View style={[s.carte, { alignItems: "center", paddingVertical: 30 }]}><Text style={s.h2}>{t("vide")}</Text><Text style={[s.sous, { textAlign: "center", marginBottom: 16 }]}>{t("videSous")}</Text><View style={{ width: "100%", flexDirection: "row" }}><Bouton titre={t("creerPremier")} icone={I.plus} onPress={() => router.navigate("/")} /></View></View>}
        ListFooterComponent={pied}
        renderItem={({ item }) => (
          <Pressable onPress={() => router.push(`/code/${item.id}`)} style={({ pressed }) => [s.carte, { flex: 1, maxWidth: "48.5%", alignItems: "center", padding: 12, opacity: pressed ? 0.8 : 1 }]}>
            <View style={{ backgroundColor: item.style.bg, padding: 6, borderRadius: 12 }}><QR texte={contenu(item.type, item.champs)} style={item.style} taille={120} /></View>
            <Text style={{ fontSize: 15, fontWeight: "800", color: C.encre, marginTop: 10, alignSelf: "stretch" }} numberOfLines={1}>{item.nom}</Text>
            <Text style={{ color: C.doux, marginTop: 2, fontSize: 13, alignSelf: "stretch" }} numberOfLines={1}>{t(item.type as Cle)} · {resume(item)}</Text>
          </Pressable>
        )} />
    </SafeAreaView>
  );
}
