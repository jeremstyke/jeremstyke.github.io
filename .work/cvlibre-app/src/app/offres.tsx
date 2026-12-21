// Offres d'emploi (17 déc 2026, demande de Jeremy) : les mêmes offres que cvlibre.com/offres-emploi/ (Careerjet et
// La bonne alternance, via le serveur CVLibre). L'offre s'ouvre dans Safari ; « J'ai postulé » l'ajoute à Mes candidatures.
import { L, EN, PAYS, PAGE } from "../lib/i18n";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Location from "expo-location";
import * as WebBrowser from "expo-web-browser";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Linking, Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { aujourdhui, candidatures } from "../lib/candidatures";
import { C, surTheme } from "../lib/theme";
import { Bouton, Champ } from "../lib/ui";
import { stat } from "../lib/stats";
import { PavePub } from "../lib/pub";
import { Alerte, changerAlerte, lireAlerte, marquerVues } from "../lib/alerte";

const API = "https://cvlibre-ai-production.up.railway.app/jobs";
const CLE = "cvlibre.offres.recherche";
type Offre = { id: string; titre: string; entreprise: string; lieu: string; contrat: string; duree: string; salaire: string; date: string; desc: string; url: string };
// 1.5 (21 déc 2026, Jeremy) : temps de travail, comme sur le site (f temps plein, p temps partiel, m mi-temps).
const TEMPS: [string, string][] = EN ? [["", "All"], ["f", "Full-time"], ["p", "Part-time"]] : [["", "Tous"], ["f", "Temps plein"], ["p", "Temps partiel"], ["m", "Mi-temps"]];
const CONTRATS: [string, string][] = [["", "Tous"], ["CDI", "CDI"], ["CDD", "CDD"], ["MIS", "Intérim"], ["SAI", "Saisonnier"], ["ALT", "Alternance"]];

function depuis(iso: string) {
  const t = Date.parse(iso); if (!t) return "";
  const d = Math.floor((Date.now() - t) / 864e5);
  if (EN) return d <= 0 ? "Posted today" : d === 1 ? "Posted yesterday" : "Posted " + d + " days ago";
  return d <= 0 ? "Publiée aujourd'hui" : d === 1 ? "Publiée hier" : "Publiée il y a " + d + " jours";
}
function salaireFr(s: string) {
  if (EN) return String(s || "").replace(/^US\$/, "$");
  return String(s || "").replace(/ per hour/i, " de l'heure").replace(/ per year/i, " par an").replace(/ per month/i, " par mois").replace(/ per week/i, " par semaine").replace(/ per day/i, " par jour");
}

function CarteOffre({ o, nouvelle }: { o: Offre; nouvelle?: boolean }) {
  const [ouvert, setOuvert] = useState(false);
  const [ajoutee, setAjoutee] = useState(false);
  const desc = String(o.desc || "");
  const court = desc.length > 260 ? desc.slice(0, 260).replace(/\s+\S*$/, "") + "..." : desc;
  const tags = [o.contrat, o.duree, salaireFr(o.salaire)].filter(Boolean);
  function postule() {
    candidatures.ajouter({ co: o.entreprise || L("Entreprise", "Company"), job: o.titre, date: aujourdhui(), delay: 7, url: o.url, note: "", st: "envoyee" });
    setAjoutee(true); stat("offre_postule", "/offres");
    Alert.alert(L("Ajoutée à Mes candidatures", "Added to My applications"), L("Vous aurez un rappel pour relancer dans 7 jours.", "You will get a reminder to follow up in 7 days."), [{ text: "OK", style: "cancel" }, { text: L("Voir", "View"), onPress: () => router.push("/candidatures") }]);
  }
  // 18 déc 2026 (Jeremy) : en revenant de l'offre, on demande si la personne a postulé (voir une offre n'est pas postuler).
  function voir() {
    stat("offre_clic", "/offres");
    WebBrowser.openBrowserAsync(o.url, { presentationStyle: WebBrowser.WebBrowserPresentationStyle.PAGE_SHEET, controlsColor: "#1f4fd8", dismissButtonStyle: "close" })
      .then(() => {
        if (ajoutee) return;
        stat("offre_question", "/offres");
        Alert.alert(L("Avez-vous postulé ?", "Did you apply?"),
          L(`${o.titre}${o.entreprise ? " chez " + o.entreprise : ""}. Ajoutez-la à votre suivi : CVLibre vous rappellera de relancer dans 7 jours.`, `${o.titre}${o.entreprise ? " at " + o.entreprise : ""}. Add it to your tracker: CVLibre will remind you to follow up in 7 days.`),
          [{ text: L("Non, pas encore", "Not yet"), style: "cancel", onPress: () => stat("offre_question_non", "/offres") }, { text: L("Oui, ajouter à mon suivi", "Yes, add to my tracker"), onPress: postule }]);
      }).catch(() => {});
  }
  return (
    <View style={st.carte}>
      {nouvelle ? <Text style={st.nouv}>{L("Nouvelle", "New")}</Text> : null}
      <Text style={st.titre}>{o.titre}</Text>
      <Text style={st.meta}>{[o.entreprise, o.lieu].filter(Boolean).join(" · ") || L("Entreprise non précisée", "Company not specified")}</Text>
      {tags.length ? <View style={st.tags}>{tags.map((t) => <Text key={t} style={st.tag}>{t}</Text>)}</View> : null}
      {desc ? <Text style={st.desc}>{ouvert ? desc : court}</Text> : null}
      {desc.length > 260 ? <Pressable onPress={() => setOuvert(!ouvert)} hitSlop={6}><Text style={st.lien}>{ouvert ? L("Réduire", "Show less") : L("Lire la suite", "Read more")}</Text></Pressable> : null}
      {o.date ? <Text style={st.date}>{depuis(o.date)}</Text> : null}
      <View style={{ flexDirection: "row", gap: 10, marginTop: 12 }}>
        <Bouton titre={L("Voir l'offre", "View job")} onPress={voir} style={{ flex: 1 }} />
        <Bouton titre={ajoutee ? L("Ajoutée", "Added") : L("J'ai postulé", "I applied")} type="contour" desactive={ajoutee} onPress={postule} style={{ flex: 1 }} />
      </View>
    </View>
  );
}

export default function Offres() {
  const ins = useSafeAreaInsets();
  const [q, setQ] = useState("");
  const q0 = q;
  const [ville, setVille] = useState("");
  const ville0 = ville;
  const [contrat, setContrat] = useState("");
  const contrat0 = contrat;
  const [temps, setTemps] = useState("");
  const temps0 = temps;
  const [offres, setOffres] = useState<Offre[]>([]);
  const [page, setPage] = useState(0);
  const [fin, setFin] = useState(false);
  const [charge, setCharge] = useState(false);
  const [msg, setMsg] = useState("");
  const [cherche, setCherche] = useState(false);
  // 18 déc 2026 (Jeremy) : alerte « offres du jour » chaque matin, et badge « Nouvelle » depuis la dernière visite.
  const [alerte, setAlerte] = useState<Alerte | null>(null);
  const [nouv, setNouv] = useState<Set<string>>(new Set());
  const [faite, setFaite] = useState({ q: "", ville: "" });
  const { auto } = useLocalSearchParams<{ auto?: string }>();

  useEffect(() => {
    lireAlerte().then(setAlerte).catch(() => {});
    AsyncStorage.getItem(CLE).then((s) => {
      if (!s) return; try { const v = JSON.parse(s); setQ(v.q || ""); setVille(v.ville || ""); setContrat(v.contrat || ""); setTemps(v.temps || "");
        // ouverte depuis la notification du matin, ou recherche déjà faite : on montre tout de suite les offres
        if (v.q || v.ville) chercher(0, { q: v.q || "", ville: v.ville || "", contrat: v.contrat || "", temps: v.temps || "" });
      } catch {} }).catch(() => {});
  }, [auto]);

  const alerteIci = !!alerte && alerte.q.trim().toLowerCase() === faite.q.trim().toLowerCase() && alerte.ville.trim().toLowerCase() === faite.ville.trim().toLowerCase();
  async function basculerAlerte(on: boolean) {
    if (!on) { await changerAlerte(null); setAlerte(null); stat("alerte_offres_off", "/offres"); return; }
    const a = { q: faite.q.trim(), ville: faite.ville.trim(), contrat };
    const ok = await changerAlerte(a).catch(() => false);
    if (!ok) {
      Alert.alert(L("Notifications désactivées", "Notifications are off"), L("Autorisez les notifications de CVLibre dans Réglages pour recevoir les offres chaque matin.", "Allow CVLibre notifications in Settings to get jobs every morning."), [{ text: "OK", style: "cancel" }, { text: L("Réglages", "Settings"), onPress: () => Linking.openSettings().catch(() => {}) }]);
      return;
    }
    setAlerte(a); stat("alerte_offres_on", "/offres");
  }

  // 17 déc 2026 (Jeremy) : « Autour de moi », la position sert seulement à trouver le nom de la commune (geo.api.gouv.fr), rien n'est gardé.
  const [geo, setGeo] = useState(false);
  async function autourDeMoi() {
    setGeo(true); setMsg("");
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") { setMsg(L("Position refusée. Vous pouvez l'autoriser dans Réglages > CVLibre > Position, ou taper votre ville.", "Location denied. You can allow it in Settings > CVLibre > Location, or type your city.")); setGeo(false); return; }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      if (EN) {
        // 1.4 : aux États-Unis, la ville vient de BigDataCloud (gratuit, sans clé), comme sur cvlibre.com/en/jobs/.
        const r = await fetch("https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=" + pos.coords.latitude.toFixed(3) + "&longitude=" + pos.coords.longitude.toFixed(3) + "&localityLanguage=en");
        const j = await r.json();
        const v = j && (j.city || j.locality), s = j && /^US-/.test(j.principalSubdivisionCode || "") ? String(j.principalSubdivisionCode).slice(3) : "";
        if (v) { setVille(v + (s ? ", " + s : "")); stat("offre_geo", "/offres"); } else setMsg("City not found at this location. Type your city.");
      } else {
      const r = await fetch("https://geo.api.gouv.fr/communes?lat=" + pos.coords.latitude.toFixed(3) + "&lon=" + pos.coords.longitude.toFixed(3) + "&fields=nom&format=json");
      const j = await r.json();
      if (Array.isArray(j) && j[0] && j[0].nom) { setVille(j[0].nom); stat("offre_geo", "/offres"); }
      else setMsg("Ville introuvable à cette position. Tapez votre ville.");
      }
    } catch { setMsg(L("Position indisponible. Tapez votre ville.", "Location unavailable. Type your city.")); }
    setGeo(false);
  }

  async function chercher(p: number, v?: { q: string; ville: string; contrat: string; temps?: string }) {
    const q = v ? v.q : q0, ville = v ? v.ville : ville0, contrat = v ? v.contrat : contrat0, temps = v ? v.temps || "" : temps0;
    if (!q.trim() && !ville.trim()) { setMsg(L("Indiquez un métier ou une ville.", "Enter a job title or a city.")); return; }
    setCharge(true); setMsg(""); setCherche(true);
    if (p === 0) { stat("offre_recherche", "/offres"); }
    if (p === 0) AsyncStorage.setItem(CLE, JSON.stringify({ q, ville, contrat, temps })).catch(() => {});
    try {
      const r = await fetch(API, { method: "POST", headers: { "content-type": "application/json", Origin: "https://cvlibre.com" }, body: JSON.stringify(EN ? { q: q.trim(), ville: ville.trim(), contrat: "", temps: temps === "m" ? "p" : temps, page: p, lang: "en", cc: "US" } : { q: q.trim(), ville: ville.trim(), contrat, temps, page: p }) });
      const j = await r.json();
      const liste: Offre[] = Array.isArray(j.offres) ? j.offres.filter((o: any) => o && o.titre && o.url) : [];
      setOffres(p === 0 ? liste : [...offres, ...liste.filter((o) => !offres.some((x) => x.id === o.id))]);
      if (p === 0) setFaite({ q: q.trim(), ville: ville.trim() });
      const avant = await marquerVues((q.trim() + "|" + ville.trim()).toLowerCase(), liste.map((o) => String(o.id)));
      const n = avant ? liste.filter((o) => !avant.has(String(o.id))).map((o) => String(o.id)) : [];
      setNouv((old) => p === 0 ? new Set(n) : new Set([...old, ...n]));
      if (p === 0 && n.length) stat("offres_nouvelles", "/offres", String(n.length));
      setPage(p); setFin(liste.length < 10);
      if (p === 0 && j.repli === "p" && liste.length) setMsg("Aucune offre marquée mi-temps : voici les offres à temps partiel.");
      if (p === 0 && !liste.length) setMsg(j.error ? L("La recherche n'a pas marché cette fois. Réessayez.", "The search did not work this time. Please try again.") : L("Aucune offre trouvée. Essayez un autre métier ou une ville proche.", "No jobs found. Try another job title or a nearby city."));
    } catch { setMsg(L("Connexion impossible. Vérifiez votre connexion et réessayez.", "Unable to connect. Check your connection and try again.")); }
    setCharge(false);
  }

  return (
    <ScrollView style={{ backgroundColor: C.fond }} contentContainerStyle={{ padding: 20, paddingBottom: ins.bottom + 80 }} keyboardShouldPersistTaps="handled">
      <Text style={st.intro}>{L("Des offres d'emploi partout en France, mises à jour chaque jour.", "Job openings across the United States, updated every day.")}</Text>
      <Champ label={L("Métier", "Job title")} placeholder={L("Ex. Vendeuse, Comptable, Cariste", "E.g. Cashier, Accountant, Warehouse Associate")} value={q} onChangeText={setQ} returnKeyType="search" onSubmitEditing={() => chercher(0)} autoCorrect={false} />
      <Champ label={L("Ville", "City or ZIP code")} placeholder={L("Ex. Lyon", "E.g. Austin, TX")} value={ville} onChangeText={setVille} returnKeyType="search" onSubmitEditing={() => chercher(0)} autoCorrect={false} />
      <Pressable accessibilityRole="button" onPress={autourDeMoi} disabled={geo} hitSlop={6} style={{ alignSelf: "flex-start", marginTop: -6, marginBottom: 14, flexDirection: "row", alignItems: "center", gap: 6 }}>
        {geo ? <ActivityIndicator size="small" color={C.bleu} /> : null}<Text style={st.lien}>{L("📍 Autour de moi", "📍 Near me")}</Text>
      </Pressable>
      {EN ? null : <><Text style={st.label}>Contrat</Text>
      <View style={st.puces}>
        {CONTRATS.map(([v, l]) => (
          <Pressable key={v} accessibilityRole="button" accessibilityState={{ selected: contrat === v }} onPress={() => setContrat(v)} style={[st.puce, contrat === v && st.puceOn]}>
            <Text style={[st.puceT, contrat === v && { color: C.blanc }]}>{l}</Text>
          </Pressable>
        ))}
      </View></>}
      <Text style={st.label}>{L("Temps de travail", "Hours")}</Text>
      <View style={st.puces}>
        {TEMPS.map(([v, l]) => (
          <Pressable key={v || "tous"} accessibilityRole="button" accessibilityState={{ selected: temps === v }} onPress={() => setTemps(v)} style={[st.puce, temps === v && st.puceOn]}>
            <Text style={[st.puceT, temps === v && { color: C.blanc }]}>{l}</Text>
          </Pressable>
        ))}
      </View>
      <Bouton titre={L("Rechercher", "Search")} onPress={() => chercher(0)} charge={charge && page === 0} style={{ marginTop: 6 }} />
      {msg ? <Text style={st.msg}>{msg}</Text> : null}
      {offres.length && (faite.q || faite.ville) ? (
        <View style={st.alerte}>
          <View style={{ flex: 1 }}>
            <Text style={st.alerteT}>{L("🔔 Me prévenir chaque matin", "🔔 Notify me every morning")}</Text>
            <Text style={st.alerteS}>{L(`Les offres ${faite.q ? "« " + faite.q + " »" : ""}${faite.ville ? " à " + faite.ville : ""}, à 8 h 45.`, `${faite.q ? "“" + faite.q + "” jobs" : "Jobs"}${faite.ville ? " near " + faite.ville : ""}, at 8:45 am.`)}</Text>
          </View>
          <Switch value={alerteIci} onValueChange={basculerAlerte} trackColor={{ true: C.bleu }} accessibilityLabel={L("Me prévenir chaque matin des nouvelles offres", "Notify me every morning about new jobs")} />
        </View>
      ) : null}
      {nouv.size ? <Text style={st.nouvN}>{L(`${nouv.size} nouvelle${nouv.size > 1 ? "s" : ""} offre${nouv.size > 1 ? "s" : ""} depuis votre dernière visite`, `${nouv.size} new job${nouv.size > 1 ? "s" : ""} since your last visit`)}</Text> : null}
      {offres.length ? <Text style={st.nb}>{offres.length} {EN ? (offres.length > 1 ? "jobs" : "job") : "offre" + (offres.length > 1 ? "s" : "")}</Text> : null}
      {/* 17 déc 2026 (Jeremy) : un pavé pub 300 x 250 toutes les 5 offres */}
      {offres.map((o, i) => <View key={o.id}><CarteOffre o={o} nouvelle={nouv.has(String(o.id))} />{(i + 1) % 5 === 0 && i < offres.length - 1 ? <View style={{ marginTop: 16 }}><PavePub /></View> : null}</View>)}
      {offres.length && !fin ? <Bouton titre={L("Voir plus d'offres", "Show more jobs")} type="contour" onPress={() => chercher(page + 1)} charge={charge && page >= 0 && offres.length > 0} style={{ marginTop: 6 }} /> : null}
      {charge && !offres.length && cherche ? <ActivityIndicator style={{ marginTop: 20 }} color={C.bleu} /> : null}
      {offres.length ? <Text style={st.source}>{L("Offres fournies par Careerjet et La bonne alternance. CVLibre ne recrute pas et ne trie pas les candidatures.", "Jobs provided by Careerjet. CVLibre is not the employer and does not screen applications.")}</Text> : null}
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
  alerte: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: C.bleuPale, borderRadius: 16, padding: 14, marginTop: 18 },
  alerteT: { fontSize: 16, fontWeight: "800", color: C.encre },
  alerteS: { fontSize: 14, color: C.encre2, marginTop: 2, lineHeight: 19 },
  nouv: { alignSelf: "flex-start", fontSize: 12, fontWeight: "800", color: "#166534", backgroundColor: "#dff3e6", paddingHorizontal: 9, paddingVertical: 3, borderRadius: 999, overflow: "hidden", marginBottom: 6 },
  nouvN: { marginTop: 12, fontSize: 15, fontWeight: "700", color: "#166534" },
  source: { fontSize: 13, color: C.gris, marginTop: 18, lineHeight: 18 },
});
let st = fabrique_st();
surTheme(() => { st = fabrique_st(); });
