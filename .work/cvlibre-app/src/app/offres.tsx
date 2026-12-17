// Offres d'emploi (17 déc 2026, demande de Jeremy) : les mêmes offres que cvlibre.com/offres-emploi/ (Careerjet et
// La bonne alternance, via le serveur CVLibre). L'offre s'ouvre dans Safari ; « J'ai postulé » l'ajoute à Mes candidatures.
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Location from "expo-location";
import * as WebBrowser from "expo-web-browser";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { aujourdhui, candidatures } from "../lib/candidatures";
import { C, surTheme } from "../lib/theme";
import { Bouton, Champ } from "../lib/ui";
import { stat } from "../lib/stats";
import { PavePub } from "../lib/pub";

const API = "https://cvlibre-ai-production.up.railway.app/jobs";
const CLE = "cvlibre.offres.recherche";
type Offre = { id: string; titre: string; entreprise: string; lieu: string; contrat: string; duree: string; salaire: string; date: string; desc: string; url: string };
const CONTRATS: [string, string][] = [["", "Tous"], ["CDI", "CDI"], ["CDD", "CDD"], ["MIS", "Intérim"], ["SAI", "Saisonnier"], ["ALT", "Alternance"]];

function depuis(iso: string) {
  const t = Date.parse(iso); if (!t) return "";
  const d = Math.floor((Date.now() - t) / 864e5);
  return d <= 0 ? "Publiée aujourd'hui" : d === 1 ? "Publiée hier" : "Publiée il y a " + d + " jours";
}
function salaireFr(s: string) {
  return String(s || "").replace(/ per hour/i, " de l'heure").replace(/ per year/i, " par an").replace(/ per month/i, " par mois").replace(/ per week/i, " par semaine").replace(/ per day/i, " par jour");
}

function CarteOffre({ o }: { o: Offre }) {
  const [ouvert, setOuvert] = useState(false);
  const [ajoutee, setAjoutee] = useState(false);
  const desc = String(o.desc || "");
  const court = desc.length > 260 ? desc.slice(0, 260).replace(/\s+\S*$/, "") + "..." : desc;
  const tags = [o.contrat, o.duree, salaireFr(o.salaire)].filter(Boolean);
  function postule() {
    candidatures.ajouter({ co: o.entreprise || "Entreprise", job: o.titre, date: aujourdhui(), delay: 7, url: o.url, note: "", st: "envoyee" });
    setAjoutee(true); stat("offre_postule", "/offres");
    Alert.alert("Ajoutée à Mes candidatures", "Vous aurez un rappel pour relancer dans 7 jours.", [{ text: "OK", style: "cancel" }, { text: "Voir", onPress: () => router.push("/candidatures") }]);
  }
  return (
    <View style={st.carte}>
      <Text style={st.titre}>{o.titre}</Text>
      <Text style={st.meta}>{[o.entreprise, o.lieu].filter(Boolean).join(" · ") || "Entreprise non précisée"}</Text>
      {tags.length ? <View style={st.tags}>{tags.map((t) => <Text key={t} style={st.tag}>{t}</Text>)}</View> : null}
      {desc ? <Text style={st.desc}>{ouvert ? desc : court}</Text> : null}
      {desc.length > 260 ? <Pressable onPress={() => setOuvert(!ouvert)} hitSlop={6}><Text style={st.lien}>{ouvert ? "Réduire" : "Lire la suite"}</Text></Pressable> : null}
      {o.date ? <Text style={st.date}>{depuis(o.date)}</Text> : null}
      <View style={{ flexDirection: "row", gap: 10, marginTop: 12 }}>
        <Bouton titre="Voir l'offre" onPress={() => { stat("offre_clic", "/offres"); WebBrowser.openBrowserAsync(o.url, { presentationStyle: WebBrowser.WebBrowserPresentationStyle.PAGE_SHEET, controlsColor: "#1f4fd8", dismissButtonStyle: "close" }).catch(() => {}); }} style={{ flex: 1 }} />
        <Bouton titre={ajoutee ? "Ajoutée" : "J'ai postulé"} type="contour" desactive={ajoutee} onPress={postule} style={{ flex: 1 }} />
      </View>
    </View>
  );
}

export default function Offres() {
  const ins = useSafeAreaInsets();
  const [q, setQ] = useState("");
  const [ville, setVille] = useState("");
  const [contrat, setContrat] = useState("");
  const [offres, setOffres] = useState<Offre[]>([]);
  const [page, setPage] = useState(0);
  const [fin, setFin] = useState(false);
  const [charge, setCharge] = useState(false);
  const [msg, setMsg] = useState("");
  const [cherche, setCherche] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(CLE).then((s) => { if (!s) return; try { const v = JSON.parse(s); setQ(v.q || ""); setVille(v.ville || ""); setContrat(v.contrat || ""); } catch {} }).catch(() => {});
  }, []);

  // 17 déc 2026 (Jeremy) : « Autour de moi », la position sert seulement à trouver le nom de la commune (geo.api.gouv.fr), rien n'est gardé.
  const [geo, setGeo] = useState(false);
  async function autourDeMoi() {
    setGeo(true); setMsg("");
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") { setMsg("Position refusée. Vous pouvez l'autoriser dans Réglages > CVLibre > Position, ou taper votre ville."); setGeo(false); return; }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const r = await fetch("https://geo.api.gouv.fr/communes?lat=" + pos.coords.latitude.toFixed(3) + "&lon=" + pos.coords.longitude.toFixed(3) + "&fields=nom&format=json");
      const j = await r.json();
      if (Array.isArray(j) && j[0] && j[0].nom) { setVille(j[0].nom); stat("offre_geo", "/offres"); }
      else setMsg("Ville introuvable à cette position. Tapez votre ville.");
    } catch { setMsg("Position indisponible. Tapez votre ville."); }
    setGeo(false);
  }

  async function chercher(p: number) {
    if (!q.trim() && !ville.trim()) { setMsg("Indiquez un métier ou une ville."); return; }
    setCharge(true); setMsg(""); setCherche(true);
    if (p === 0) { stat("offre_recherche", "/offres"); }
    if (p === 0) AsyncStorage.setItem(CLE, JSON.stringify({ q, ville, contrat })).catch(() => {});
    try {
      const r = await fetch(API, { method: "POST", headers: { "content-type": "application/json", Origin: "https://cvlibre.com" }, body: JSON.stringify({ q: q.trim(), ville: ville.trim(), contrat, page: p }) });
      const j = await r.json();
      const liste: Offre[] = Array.isArray(j.offres) ? j.offres.filter((o: any) => o && o.titre && o.url) : [];
      setOffres(p === 0 ? liste : [...offres, ...liste.filter((o) => !offres.some((x) => x.id === o.id))]);
      setPage(p); setFin(liste.length < 10);
      if (p === 0 && !liste.length) setMsg(j.error ? "La recherche n'a pas marché cette fois. Réessayez." : "Aucune offre trouvée. Essayez un autre métier ou une ville proche.");
    } catch { setMsg("Connexion impossible. Vérifiez votre connexion et réessayez."); }
    setCharge(false);
  }

  return (
    <ScrollView style={{ backgroundColor: C.fond }} contentContainerStyle={{ padding: 20, paddingBottom: ins.bottom + 80 }} keyboardShouldPersistTaps="handled">
      <Text style={st.intro}>Des offres d'emploi partout en France, mises à jour chaque jour.</Text>
      <Champ label="Métier" placeholder="Ex. Vendeuse, Comptable, Cariste" value={q} onChangeText={setQ} returnKeyType="search" onSubmitEditing={() => chercher(0)} autoCorrect={false} />
      <Champ label="Ville" placeholder="Ex. Lyon" value={ville} onChangeText={setVille} returnKeyType="search" onSubmitEditing={() => chercher(0)} autoCorrect={false} />
      <Pressable accessibilityRole="button" onPress={autourDeMoi} disabled={geo} hitSlop={6} style={{ alignSelf: "flex-start", marginTop: -6, marginBottom: 14, flexDirection: "row", alignItems: "center", gap: 6 }}>
        {geo ? <ActivityIndicator size="small" color={C.bleu} /> : null}<Text style={st.lien}>📍 Autour de moi</Text>
      </Pressable>
      <Text style={st.label}>Contrat</Text>
      <View style={st.puces}>
        {CONTRATS.map(([v, l]) => (
          <Pressable key={v} accessibilityRole="button" accessibilityState={{ selected: contrat === v }} onPress={() => setContrat(v)} style={[st.puce, contrat === v && st.puceOn]}>
            <Text style={[st.puceT, contrat === v && { color: C.blanc }]}>{l}</Text>
          </Pressable>
        ))}
      </View>
      <Bouton titre="Rechercher" onPress={() => chercher(0)} charge={charge && page === 0} style={{ marginTop: 6 }} />
      {msg ? <Text style={st.msg}>{msg}</Text> : null}
      {offres.length ? <Text style={st.nb}>{offres.length} offre{offres.length > 1 ? "s" : ""}</Text> : null}
      {/* 17 déc 2026 (Jeremy) : un pavé pub 300 x 250 toutes les 4 offres */}
      {offres.map((o, i) => <View key={o.id}><CarteOffre o={o} />{(i + 1) % 4 === 0 && i < offres.length - 1 ? <View style={{ marginTop: 16 }}><PavePub /></View> : null}</View>)}
      {offres.length && !fin ? <Bouton titre="Voir plus d'offres" type="contour" onPress={() => chercher(page + 1)} charge={charge && page >= 0 && offres.length > 0} style={{ marginTop: 6 }} /> : null}
      {charge && !offres.length && cherche ? <ActivityIndicator style={{ marginTop: 20 }} color={C.bleu} /> : null}
      {offres.length ? <Text style={st.source}>Offres fournies par Careerjet et La bonne alternance. CVLibre ne recrute pas et ne trie pas les candidatures.</Text> : null}
    </ScrollView>
  );
}

const fabrique_st = () => StyleSheet.create({
  intro: { fontSize: 16, color: C.encre2, marginBottom: 16, lineHeight: 22 },
  label: { fontSize: 15, fontWeight: "700", color: C.encre, marginBottom: 8 },
  puces: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 12 },
  puce: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1.5, borderColor: C.trait, backgroundColor: C.carte },
  puceOn: { backgroundColor: C.bleuFond, borderColor: C.bleuFond },
  puceT: { fontSize: 15, fontWeight: "600", color: C.encre },
  msg: { marginTop: 14, fontSize: 15, color: C.encre2, lineHeight: 21 },
  nb: { marginTop: 18, marginBottom: 4, fontSize: 14, fontWeight: "700", color: C.encre2 },
  carte: { backgroundColor: C.carte, borderRadius: 18, padding: 16, marginTop: 12, shadowColor: C.ombre, shadowOpacity: 0.08, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 3 },
  titre: { fontSize: 17, fontWeight: "800", color: C.encre, lineHeight: 22 },
  meta: { fontSize: 14, color: C.encre2, marginTop: 4 },
  tags: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 8 },
  tag: { fontSize: 13, fontWeight: "700", color: C.bleu, backgroundColor: C.bleuPale, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, overflow: "hidden" },
  desc: { fontSize: 15, color: C.encre, marginTop: 10, lineHeight: 21 },
  lien: { fontSize: 15, color: C.bleu, fontWeight: "700", marginTop: 6 },
  date: { fontSize: 13, color: C.gris, marginTop: 8 },
  source: { fontSize: 13, color: C.gris, marginTop: 18, lineHeight: 18 },
});
let st = fabrique_st();
surTheme(() => { st = fabrique_st(); });
