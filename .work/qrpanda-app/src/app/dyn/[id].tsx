// Détail d'un QR code modifiable : QR code à partager, nombre de scans, changer le lien, supprimer.
import React, { useEffect, useRef, useState } from "react";
import { ScrollView, View, Text, Alert, ActivityIndicator } from "react-native";
import { useLocalSearchParams, router, Stack } from "expo-router";
import QR from "../../composants/QR";
import { Bouton, Champ, s, I } from "../../composants/ui";
import { C } from "../../lib/theme";
import { STYLE_DEFAUT } from "../../lib/qr";
import { partager, dansPhotos } from "../../lib/export";
import { lienDyn, message, modifier, stats, supprimer } from "../../lib/dyn";
import { debloquerStats, useStatsVisibles } from "../../lib/stats-debloquees";
import { interstitielApresAction } from "../../lib/pubs";

export default function DetailDyn() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [c, setC] = useState<{ nom: string; dest: string; scans: number; mois?: number } | null>(null);
  const [nom, setNom] = useState(""), [dest, setDest] = useState(""), [edit, setEdit] = useState(false), [msg, setMsg] = useState(""), [err, setErr] = useState("");
  const ref = useRef<any>(null);
  const statsVisibles = useStatsVisibles();
  useEffect(() => { stats(String(id)).then((j) => { if (j.ok) { setC({ nom: j.code.nom || "", dest: j.code.dest, scans: j.code.scans || 0, mois: j.mois }); setNom(j.code.nom || ""); setDest(j.code.dest); } else setErr(message(j)); }); }, [id]);
  if (!c) return <View style={[s.ecran, { alignItems: "center", justifyContent: "center", padding: 24 }]}>{err ? <Text style={{ color: C.doux, textAlign: "center" }}>{err}</Text> : <ActivityIndicator color={C.bleu} />}</View>;
  async function enregistrer() {
    setErr(""); const d = /^https?:\/\//i.test(dest.trim()) ? dest.trim() : "https://" + dest.trim();
    const j = await modifier(String(id), nom.trim(), d);
    if (!j.ok) { setErr(message(j)); return; }
    setC({ ...c!, nom: nom.trim(), dest: d }); setEdit(false); setMsg("Le lien est changé. Le QR code imprimé mène maintenant vers la nouvelle adresse.");
  }
  function sup() {
    Alert.alert("Supprimer ce QR code ?", "Le QR code ne mènera plus nulle part, même s'il est déjà imprimé.", [{ text: "Annuler", style: "cancel" }, { text: "Supprimer", style: "destructive", onPress: async () => { const j = await supprimer(String(id)); if (j.ok) router.back(); else setErr(message(j)); } }]);
  }
  return (
    <ScrollView style={s.ecran} contentContainerStyle={{ padding: 16, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: c.nom || "QR code modifiable" }} />
      <View style={s.hero}>
        <View ref={ref} collapsable={false} style={{ backgroundColor: "#ffffff", padding: 8, borderRadius: 16 }}><QR texte={lienDyn(String(id))} style={STYLE_DEFAUT} taille={250} /></View>
        {statsVisibles ? (
        <View style={{ flexDirection: "row", gap: 24, marginTop: 14 }}>
          <View style={{ alignItems: "center" }}><Text style={{ color: "#fff", fontSize: 26, fontWeight: "900" }}>{c.scans.toLocaleString("fr-FR")}</Text><Text style={{ color: "#c7d2fe", fontSize: 13 }}>scans au total</Text></View>
          {typeof c.mois === "number" ? <View style={{ alignItems: "center" }}><Text style={{ color: "#fff", fontSize: 26, fontWeight: "900" }}>{c.mois.toLocaleString("fr-FR")}</Text><Text style={{ color: "#c7d2fe", fontSize: 13 }}>ce mois-ci</Text></View> : null}
        </View>
        ) : (
          <Text onPress={debloquerStats} style={{ color: "#fff", fontWeight: "800", marginTop: 14, backgroundColor: "rgba(255,255,255,.18)", paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12, overflow: "hidden" }}>📊 Voir les statistiques (courte vidéo)</Text>
        )}
      </View>
      <View style={{ flexDirection: "row", gap: 8, marginBottom: 14 }}>
        <Bouton titre="Partager" icone={I.partager} onPress={async () => { await partager(ref, c.nom || "QR code"); interstitielApresAction(); }} />
        <Bouton titre="Photos" icone={I.photo} type="contour" onPress={async () => { interstitielApresAction(); setMsg((await dansPhotos(ref)) ? "QR code enregistré dans Photos." : ""); }} />
      </View>
      <View style={s.carte}>
        <Text style={s.h2}>Destination</Text>
        {edit ? (<>
          <Champ label="Nom" value={nom} onChangeText={setNom} />
          <Champ label="Nouveau lien" value={dest} onChangeText={setDest} autoCapitalize="none" autoCorrect={false} keyboardType="url" />
          <View style={{ flexDirection: "row", gap: 8 }}><Bouton titre="Annuler" type="doux" onPress={() => { setEdit(false); setNom(c.nom); setDest(c.dest); }} /><Bouton titre="Enregistrer" onPress={enregistrer} desactive={!dest.trim()} /></View>
        </>) : (<>
          <Text style={{ color: C.encre, fontSize: 15, marginBottom: 12 }} selectable>{c.dest}</Text>
          <View style={{ flexDirection: "row" }}><Bouton titre="Changer le lien" icone={I.crayon} type="contour" onPress={() => setEdit(true)} /></View>
        </>)}
        {err ? <Text style={{ color: C.rouge, marginTop: 10 }}>{err}</Text> : null}
      </View>
      {msg ? <Text style={{ color: C.ok, fontWeight: "700", textAlign: "center", marginBottom: 12 }}>{msg}</Text> : null}
      <View style={{ flexDirection: "row" }}><Bouton titre="Supprimer ce QR code" icone={I.poubelle} type="danger" onPress={sup} /></View>
    </ScrollView>
  );
}
