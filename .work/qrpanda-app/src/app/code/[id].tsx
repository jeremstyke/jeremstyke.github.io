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
import { L, statsDyn } from "../../lib/dyn";
import { statsDebloquees, videoRecompense } from "../../lib/pub";
import StatsDetail from "../../composants/StatsDetail";

export default function Detail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [c, setC] = useState<Code | null>(null);
  const [msg, setMsg] = useState("");
  const ref = useRef<any>(null);
  const [st, setSt] = useState<any>(null);
  const [libre, setLibre] = useState(false), [vid, setVid] = useState("");
  useEffect(() => { statsDebloquees().then(setLibre); }, []);
  async function regarder() {
    setVid(L("Chargement de la vidéo…", "Loading the video…"));
    const r = await videoRecompense();
    if (r === "ok") { setLibre(true); setVid(""); }
    else if (r === "pasfini") setVid(L("Regardez la vidéo jusqu'au bout pour débloquer les statistiques.", "Watch the video to the end to unlock the statistics."));
    else { setLibre(true); setVid(""); } // aucune vidéo disponible : on ne bloque pas l'utilisateur
  }
  useEffect(() => { code(String(id)).then(setC); }, [id]);
  // 31 déc 2026 : nombre de scans des QR codes dynamiques
  useEffect(() => { if (c && c.champs.dyn) statsDyn(c.champs.dyn).then((j) => { if (j && j.ok) setSt(j); }); }, [c && c.champs.dyn]);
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
        {c.champs.dyn ? (
          <View style={{ backgroundColor: C.pale, borderRadius: 12, padding: 12, marginTop: 12, alignSelf: "stretch" }}>
            <Text style={{ fontWeight: "800", color: C.encre }}>{L("QR code dynamique", "Dynamic QR code")}</Text>
            {libre ? (<>
            <Text style={{ color: C.doux, marginTop: 4 }}>{st ? L(`${st.code.scans || 0} scans au total, ${st.mois || 0} ce mois-ci`, `${st.code.scans || 0} scans in total, ${st.mois || 0} this month`) : L("Chargement des scans…", "Loading scans…")}</Text>
            {st && st.code.dernier_scan ? <Text style={{ color: C.doux, marginTop: 2, fontSize: 13 }}>{L("Dernier scan : ", "Last scan: ") + new Date(st.code.dernier_scan).toLocaleString()}</Text> : null}
            {st ? <StatsDetail st={st} /> : null}
            </>) : (<>
              <Text onPress={regarder} style={{ color: C.bleu, fontWeight: "800", marginTop: 6 }}>{L("▶ Voir les stats de ce QR code (une courte vidéo débloque 24 h)", "▶ See this QR code's stats (a short video unlocks 24 h)")}</Text>
              {vid ? <Text style={{ color: C.doux, marginTop: 6, fontSize: 13 }}>{vid}</Text> : null}
            </>)}
            <Text style={{ color: C.doux, marginTop: 6, fontSize: 13 }}>{L("Pour changer le lien, touchez Modifier : le QR code imprimé reste le même.", "To change the link, tap Edit: the printed QR code stays the same.")}</Text>
            <Text onPress={() => router.push("/stats")} style={{ color: C.bleu, fontWeight: "700", marginTop: 8 }}>{L("Voir toutes mes stats", "See all my stats")}</Text>
          </View>
        ) : null}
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

