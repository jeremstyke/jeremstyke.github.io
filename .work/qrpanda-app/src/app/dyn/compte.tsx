// Compte des QR codes modifiables : se déconnecter, supprimer son compte (obligatoire pour l'App Store).
import React, { useEffect, useState } from "react";
import { ScrollView, View, Text, Alert } from "react-native";
import { router, Stack } from "expo-router";
import { Bouton, s } from "../../composants/ui";
import { C } from "../../lib/theme";
import { deconnecter, message, moi, supprimerCompte } from "../../lib/dyn";

export default function CompteDyn() {
  const [email, setEmail] = useState(""), [n, setN] = useState(0), [err, setErr] = useState("");
  useEffect(() => { moi().then((j) => { if (j.ok) { setEmail(j.email || ""); setN((j.codes || []).length); } }); }, []);
  return (
    <ScrollView style={s.ecran} contentContainerStyle={{ padding: 16 }}>
      <Stack.Screen options={{ title: "Mon compte" }} />
      <View style={[s.carte, { flexDirection: "row", alignItems: "center", gap: 12 }]}>
        <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: C.bleu, alignItems: "center", justifyContent: "center" }}><Text style={{ color: "#fff", fontSize: 22, fontWeight: "800" }}>{(email[0] || "?").toUpperCase()}</Text></View>
        <View style={{ flex: 1 }}><Text style={{ fontSize: 17, fontWeight: "800", color: C.encre }} numberOfLines={1}>{email}</Text><Text style={{ color: C.doux, marginTop: 2 }}>{n} QR code{n > 1 ? "s" : ""} modifiable{n > 1 ? "s" : ""}</Text></View>
      </View>
      <View style={{ flexDirection: "row", marginBottom: 12 }}><Bouton titre="Me déconnecter" type="contour" onPress={async () => { await deconnecter(); router.back(); }} /></View>
      <View style={{ flexDirection: "row" }}><Bouton titre="Supprimer mon compte" type="danger" onPress={() => Alert.alert("Supprimer votre compte ?", "Vos QR codes modifiables seront supprimés et ne mèneront plus nulle part, même imprimés.", [{ text: "Annuler", style: "cancel" }, { text: "Supprimer", style: "destructive", onPress: async () => { const j = await supprimerCompte(); if (j.ok) router.back(); else setErr(message(j)); } }])} /></View>
      {err ? <Text style={{ color: C.rouge, marginTop: 10, textAlign: "center" }}>{err}</Text> : null}
    </ScrollView>
  );
}
