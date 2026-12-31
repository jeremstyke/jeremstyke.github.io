// Onglet Stats (31 déc 2026, Jeremy) : tous les QR codes dynamiques du compte avec leurs scans.
// 31 déc 2026 (Jeremy) : la courte vidéo débloque l'accès aux stats (toute la page) pendant 24 h ; ensuite tout est libre, détail compris.
import React, { useCallback, useState } from "react";
import { ScrollView, View, Text, Pressable, RefreshControl, ActivityIndicator } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Bouton, s } from "../../composants/ui";
import StatsDetail from "../../composants/StatsDetail";
import { C } from "../../lib/theme";
import { L, connecte, moi, statsDyn, lienDyn } from "../../lib/dyn";
import { statsDebloquees, statsJusqua, videoRecompense } from "../../lib/pub";

export default function Stats() {
  const ins = useSafeAreaInsets();
  const [ok, setOk] = useState<boolean | null>(null);
  const [codes, setCodes] = useState<any[]>([]), [mois, setMois] = useState(0), [qui, setQui] = useState("");
  const [charge, setCharge] = useState(false);
  const [ouvert, setOuvert] = useState(""), [det, setDet] = useState<Record<string, any>>({});
  const [libre, setLibre] = useState(false), [vid, setVid] = useState(""), [jusqua, setJusqua] = useState(0);

  const charger = useCallback(async () => {
    setCharge(true);
    const c = await connecte(); setOk(c);
    if (c) { const j = await moi(); if (j && j.ok) { setCodes(j.codes || []); setMois(j.mois || 0); setQui(j.email || ""); } else setOk(false); }
    setLibre(await statsDebloquees()); setJusqua(await statsJusqua());
    setCharge(false);
  }, []);
  useFocusEffect(useCallback(() => { charger(); }, [charger]));

  async function ouvrir(id: string) {
    if (ouvert === id) { setOuvert(""); return; }
    setOuvert(id);
    if (!det[id]) { const j = await statsDyn(id); if (j && j.ok) setDet((d) => ({ ...d, [id]: j })); }
  }
  async function regarder() {
    setVid(L("Chargement de la vidéo…", "Loading the video…"));
    const r = await videoRecompense();
    if (r === "pasfini") { setVid(L("Regardez la vidéo jusqu'au bout pour débloquer les statistiques.", "Watch the video to the end to unlock the statistics.")); return; }
    setLibre(true); setVid(""); setJusqua(await statsJusqua()); // vidéo vue, ou aucune vidéo disponible : on ne bloque pas
  }
  const total = codes.reduce((a, c) => a + (c.scans || 0), 0);
  const date = (d: string) => { try { return new Date(d).toLocaleDateString(); } catch { return ""; } };

  return (
    <ScrollView style={s.ecran} contentContainerStyle={{ padding: 16, paddingTop: ins.top + 12, paddingBottom: 30 }}
      refreshControl={<RefreshControl refreshing={charge && ok !== null} onRefresh={charger} tintColor={C.bleu} />}>
      <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 14 }}>
        <Text style={{ flex: 1, fontSize: 28, fontWeight: "800", color: C.encre }}>{L("Stats", "Stats")}</Text>
        {ok ? <Pressable accessibilityRole="button" onPress={() => router.push("/compte")} hitSlop={8}><Text style={{ color: C.bleu, fontWeight: "800" }}>{L("Mon compte", "My account")}</Text></Pressable> : null}
      </View>
      <Text style={{ color: C.doux, fontSize: 15, lineHeight: 21, marginTop: -6, marginBottom: 16 }}>{L("Combien de fois vos QR codes dynamiques ont été scannés. Les QR codes statiques ne comptent pas les scans.", "How many times your dynamic QR codes have been scanned. Static QR codes do not count scans.")}</Text>

      {ok === null ? <ActivityIndicator color={C.bleu} style={{ marginTop: 30 }} /> : !ok ? (
        <View style={s.carte}>
          <Text style={s.h2}>{L("Suivez vos QR codes dynamiques", "Track your dynamic QR codes")}</Text>
          <Text style={{ color: C.doux, lineHeight: 21, marginBottom: 14 }}>{L("Connectez-vous avec votre e-mail pour voir combien de fois chacun de vos QR codes dynamiques est scanné, et changer leur lien quand vous voulez. Gratuit.", "Sign in with your email to see how many times each of your dynamic QR codes is scanned, and change their link anytime. Free.")}</Text>
          <Bouton titre={L("Se connecter", "Sign in")} onPress={() => router.push("/compte")} />
        </View>
      ) : !libre ? (
        <View style={s.carte}>
          <Text style={s.h2}>{L("Vos stats sont prêtes", "Your stats are ready")}</Text>
          <Text style={{ color: C.doux, lineHeight: 21, marginBottom: 14 }}>{L("Regardez une courte vidéo pour voir les stats de vos " + codes.length + " QR codes dynamiques pendant 24 h : scans, 30 derniers jours, appareils et régions.", "Watch a short video to see the stats of your " + codes.length + " dynamic QR codes for 24 hours: scans, last 30 days, devices and regions.")}</Text>
          <Bouton titre={L("▶ Regarder la vidéo et voir mes stats", "▶ Watch the video and see my stats")} onPress={regarder} />
          {vid ? <Text style={{ color: C.doux, marginTop: 10, fontSize: 13 }}>{vid}</Text> : null}
        </View>
      ) : (<>
        <View style={{ flexDirection: "row", gap: 8, marginBottom: 14 }}>
          {[[String(codes.length), L("QR codes dynamiques", "dynamic QR codes")], [String(total), L("scans en tout", "scans in total")], [String(codes.filter((c) => (c.scans || 0) > 0).length), L("déjà scannés", "already scanned")]].map(([n, l]) => (
            <View key={l} style={[s.carte, { flex: 1, alignItems: "center", padding: 12, marginBottom: 0 }]}>
              <Text style={{ fontSize: 22, fontWeight: "800", color: C.encre }}>{n}</Text>
              <Text style={{ fontSize: 12, color: C.doux, textAlign: "center" }}>{l}</Text>
            </View>
          ))}
        </View>
        {!codes.length ? (
          <View style={s.carte}>
            <Text style={{ color: C.doux, lineHeight: 21, marginBottom: 12 }}>{L("Vous n'avez pas encore de QR code dynamique.", "You have no dynamic QR code yet.")}</Text>
            <Bouton titre={L("Créer un QR code dynamique", "Create a dynamic QR code")} onPress={() => router.push({ pathname: "/creer", params: { type: "lien", dyn: "1" } })} />
          </View>
        ) : codes.map((c) => (
          <View key={c.id} style={[s.carte, { marginBottom: 10 }]}>
            <Pressable accessibilityRole="button" onPress={() => ouvrir(c.id)} style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: "800", color: C.encre, fontSize: 16 }} numberOfLines={1}>{c.nom || lienDyn(c.id).replace("https://", "")}</Text>
                <Text style={{ color: C.doux, fontSize: 13, marginTop: 2 }} numberOfLines={1}>{L("Mène vers ", "Opens ") + String(c.dest || "").replace(/^https?:\/\//, "")}</Text>
                <Text style={{ color: C.doux, fontSize: 12.5, marginTop: 2 }}>{c.dernier_scan ? L("Dernier scan : ", "Last scan: ") + date(c.dernier_scan) : L("Pas encore scanné", "Not scanned yet")}</Text>
              </View>
              <View style={{ alignItems: "center" }}>
                <Text style={{ fontSize: 22, fontWeight: "800", color: C.bleu }}>{c.scans || 0}</Text>
                <Text style={{ fontSize: 12, color: C.doux }}>{(c.scans || 0) > 1 ? L("scans", "scans") : L("scan", "scan")}</Text>
              </View>
              <Text style={{ fontSize: 20, color: C.doux }}>{ouvert === c.id ? "⌃" : "⌄"}</Text>
            </Pressable>
            {ouvert === c.id ? (
              <View style={{ marginTop: 10, borderTopWidth: 1, borderTopColor: C.ligne, paddingTop: 8 }}>
                <Text style={{ color: C.bleu, fontSize: 13, fontWeight: "700" }}>{lienDyn(c.id).replace("https://", "")}</Text>
                {!det[c.id] ? <ActivityIndicator color={C.bleu} style={{ marginTop: 10 }} /> : <StatsDetail st={det[c.id]} />}
              </View>
            ) : null}
          </View>
        ))}
        {jusqua > Date.now() ? <Text style={{ color: C.ok, fontSize: 13, textAlign: "center", marginBottom: 6, fontWeight: "700" }}>{L("🔓 Stats débloquées jusqu'à ", "🔓 Stats unlocked until ") + new Date(jusqua).toLocaleString([], { weekday: "short", hour: "2-digit", minute: "2-digit" })}</Text> : null}
        {codes.length ? <Text style={{ color: C.doux, fontSize: 13, textAlign: "center", marginBottom: 6 }}>{L("Touchez un QR code pour voir le détail : les 30 derniers jours, les appareils et les régions.", "Tap a QR code to see the details: last 30 days, devices and regions.")}</Text> : null}
        {qui ? <Text style={{ color: C.doux, fontSize: 12.5, textAlign: "center", marginTop: 6 }}>{L("Connecté : ", "Signed in: ") + qui}</Text> : null}
      </>)}
    </ScrollView>
  );
}
