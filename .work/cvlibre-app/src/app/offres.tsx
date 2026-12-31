// Offres d'emploi (17 déc 2026, demande de Jeremy) : les mêmes offres que cvlibre.com/offres-emploi/ (Careerjet et
// La bonne alternance, via le serveur CVLibre). L'offre s'ouvre dans Safari ; « J'ai postulé » l'ajoute à Mes candidatures.
import { L, EN, PAYS, PAGE } from "../lib/i18n";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Location from "expo-location";
import * as WebBrowser from "expo-web-browser";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActionSheetIOS, ActivityIndicator, Alert, Linking, Modal, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { cvStore } from "../lib/store";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { aujourdhui, candidatures } from "../lib/candidatures";
import { C, surTheme } from "../lib/theme";
import { Bouton, Champ } from "../lib/ui";
import { stat } from "../lib/stats";
import { PubNative } from "../lib/pub";
import { aUnCv, scoreOffre } from "../lib/correspondance";
import { Alerte, changerAlerte, lireAlerte, marquerVues } from "../lib/alerte";
import { AlertePush, activerAlertePush, couperAlertePush, lireAlertePush } from "../lib/alertePush";

const API = "https://cvlibre-ai-production.up.railway.app/jobs";
const CLE = "cvlibre.offres.recherche";
type Offre = { id: string; titre: string; entreprise: string; lieu: string; contrat: string; duree: string; salaire: string; date: string; desc: string; url: string; own?: boolean };
// 31 déc 2026 (Jeremy) : offres publiées sur CVLibre par des entreprises vérifiées, en premier, avec candidature directe
const SB = "https://zltqrnflowxkycrjmhbx.supabase.co/rest/v1/", KEY = "sb_publishable_KVXGhm7oHvaymjzOZyfp6A_03X6EcXr";
const PLI = (t: string) => String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
async function offresCvlibre(q: string, ville: string): Promise<Offre[]> {
  try {
    const r = await fetch(SB + "job_posts?select=id,company,title,city,contract,hours,salary,description,approved_at&country=eq." + (EN ? "US" : "FR") + "&status=eq.approved&expires_at=gt." + encodeURIComponent(new Date().toISOString()) + "&order=approved_at.desc&limit=200", { headers: { apikey: KEY } });
    const l: any[] = r.ok ? await r.json() : [];
    const mots = PLI(q).split(/[^a-z0-9]+/).filter((w) => w.length > 2), v = PLI(ville).replace(/[^a-z0-9]/g, "");
    return l.filter((o) => (!mots.length || mots.some((w) => PLI(o.title + " " + o.description).includes(w))) && (!v || PLI(o.city).replace(/[^a-z0-9]/g, "").includes(v)))
      .map((o) => ({ id: "cvl-" + o.id, own: true, titre: o.title, entreprise: o.company, lieu: o.city, contrat: o.contract, duree: o.hours || "", salaire: o.salary || "", date: o.approved_at, desc: o.description || "", url: (EN ? "https://cvlibre.com/en/jobs/job/?id=" : "https://cvlibre.com/offres-emploi/offre/?id=") + o.id }));
  } catch { return []; }
}
function source(u: string) {
  let h = ""; try { h = new URL(u).hostname.replace(/^www\./, ""); } catch {}
  const K: Record<string, string> = { careerjet: "Careerjet", francetravail: "France Travail", jooble: "Jooble", labonnealternance: "La bonne alternance", indeed: "Indeed" };
  for (const k in K) if (h.includes(k)) return K[k];
  return h || L("site partenaire", "partner site");
}

function Postuler({ o, ouvert, fermer, fait }: { o: Offre; ouvert: boolean; fermer: () => void; fait: () => void }) {
  const cv = cvStore.get();
  const aCv = !!(cv.title || cv.summary || (cv.exp || []).some((x) => x && (x.role || x.desc)));
  const [nom, setNom] = useState(cv.name || ""), [mail, setMail] = useState(cv.email || ""), [tel, setTel] = useState(cv.phone || ""), [mot, setMot] = useState("");
  const [ok, setOk] = useState(false), [charge, setCharge] = useState(false), [msg, setMsg] = useState(""), [envoye, setEnvoye] = useState("");
  async function envoyer() {
    if (nom.trim().length < 2) { setMsg(L("Indiquez votre prénom et votre nom.", "Enter your full name.")); return; }
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(mail.trim())) { setMsg(L("Indiquez un e-mail valide pour que le recruteur puisse vous répondre.", "Enter a valid email so the employer can reply.")); return; }
    if (!ok) { setMsg(L("Cochez l'accord pour envoyer votre candidature.", "Turn on the consent to send your application.")); return; }
    const c: any = {}; ["name", "title", "email", "phone", "city", "link", "summary", "skills", "hobbies", "exp", "edu", "langs"].forEach((k) => { if ((cv as any)[k]) c[k] = (cv as any)[k]; });
    setCharge(true); setMsg("");
    try {
      const r = await fetch(SB + "rpc/job_apply", { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify({ p_job: o.id.replace(/^cvl-/, ""), p_name: nom.trim(), p_email: mail.trim(), p_phone: tel.trim() || null, p_message: mot.trim() || null, p_cv: c }) });
      const j = await r.json();
      if (j && j.ok) { stat("job_apply", "/offres"); setEnvoye(j.deja ? L("Vous aviez déjà postulé : le recruteur a bien votre candidature.", "You had already applied: the employer has your application.") : L("Le recruteur la retrouve dans son espace CVLibre et vous répondra par e-mail ou par téléphone.", "The employer sees it in their CVLibre space and will reply by email or phone.")); fait(); }
      else setMsg(({ offre: L("Cette offre n'est plus disponible.", "This job is no longer available."), limite: L("Vous avez envoyé beaucoup de candidatures aujourd'hui. Réessayez demain.", "You have sent many applications today. Try again tomorrow."), cv: L("Votre CV est trop long pour être envoyé.", "Your resume is too long to send.") } as any)[j && j.raison] || L("L'envoi n'a pas marché. Réessayez.", "Sending failed. Try again."));
    } catch { setMsg(L("Pas de connexion, réessayez.", "No connection, try again.")); }
    setCharge(false);
  }
  return (
    <Modal visible={ouvert} animationType="slide" presentationStyle="pageSheet" onRequestClose={fermer}>
      <ScrollView style={{ backgroundColor: C.fond }} contentContainerStyle={{ padding: 20, paddingBottom: 60 }} keyboardShouldPersistTaps="handled">
        <Text style={st.mT}>{envoye ? L("✅ Candidature envoyée", "✅ Application sent") : L("Postuler", "Apply")}</Text>
        <Text style={st.meta}>{o.titre}{o.entreprise ? " · " + o.entreprise : ""}{o.lieu ? " · " + o.lieu : ""}</Text>
        {envoye ? (<>
          <Text style={[st.desc, { marginTop: 14 }]}>{envoye} {L("Elle est ajoutée à Mes candidatures.", "It has been added to My applications.")}</Text>
          <Bouton titre={L("Fermer", "Close")} onPress={fermer} style={{ marginTop: 18 }} />
        </>) : (<>
          <View style={[st.alerte, { marginTop: 14, marginBottom: 14 }]}><Text style={[st.alerteS, { flex: 1 }]}>{aCv ? L("📄 Votre CV de l'appli sera envoyé : ", "📄 Your resume from the app will be sent: ") + (cv.title || L("Mon CV", "My resume")) + "." : L("Vous n'avez pas encore de CV dans l'appli. Créez-le d'abord (quelques minutes), puis revenez sur cette offre.", "You have no resume in the app yet. Build it first (a few minutes), then come back to this job.")}</Text></View>
          {aCv ? (<>
            <Champ label={L("Prénom et nom", "Full name")} value={nom} onChangeText={setNom} autoComplete="name" />
            <Champ label="E-mail" value={mail} onChangeText={setMail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
            <Champ label={L("Téléphone", "Phone")} value={tel} onChangeText={setTel} keyboardType="phone-pad" autoComplete="tel" />
            <Champ label={L("Votre message (facultatif)", "Your message (optional)")} value={mot} onChangeText={setMot} multiline placeholder={L("Quelques lignes pour vous présenter au recruteur.", "A few lines to introduce yourself to the employer.")} />
            <View style={[st.alerte, { marginTop: 0 }]}><Text style={[st.alerteS, { flex: 1 }]}>{L("J'accepte que mon CV, mes coordonnées et mon message soient transmis à ", "I agree that my resume, contact details and message are sent to ") + (o.entreprise || L("ce recruteur", "this employer")) + L(" pour cette candidature.", " for this application.")}</Text><Switch value={ok} onValueChange={setOk} trackColor={{ true: C.bleu }} /></View>
            <Bouton titre={L("Envoyer ma candidature", "Send my application")} onPress={envoyer} charge={charge} style={{ marginTop: 16 }} />
          </>) : <Bouton titre={L("Créer mon CV", "Build my resume")} onPress={() => { fermer(); router.push("/cv"); }} style={{ marginTop: 6 }} />}
          {msg ? <Text style={st.msg}>{msg}</Text> : null}
          <Bouton titre={L("Annuler", "Cancel")} type="contour" onPress={fermer} style={{ marginTop: 10 }} />
        </>)}
      </ScrollView>
    </Modal>
  );
}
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

function CarteOffre({ o, nouvelle, q }: { o: Offre; nouvelle?: boolean; q?: string }) {
  const note = aUnCv() ? scoreOffre(o, q) : 0;
  const [ouvert, setOuvert] = useState(false);
  const [ajoutee, setAjoutee] = useState(false);
  const [form, setForm] = useState(false);
  const desc = String(o.desc || "");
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
  // 31 déc 2026 (Jeremy : « trop fouillis ») : carte sobre, toute la carte ouvre l'offre
  const meta = [o.contrat, o.duree, salaireFr(o.salaire), o.date ? depuis(o.date) : ""].filter(Boolean).join(" · ");
  return (
    <View style={st.carte}>
      <Pressable accessibilityRole="button" accessibilityLabel={o.titre} onPress={() => (o.own ? setOuvert(!ouvert) : voir())} style={({ pressed }) => pressed && { opacity: 0.7 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 4 }}>
          {nouvelle ? <Text style={st.nouv}>{L("Nouvelle", "New")}</Text> : null}
          <Text style={[st.src, o.own && st.srcOwn]} numberOfLines={1}>{o.own ? L("Publiée sur CVLibre · entreprise vérifiée", "Posted on CVLibre · verified employer") : source(o.url)}</Text>
        </View>
        <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 8 }}>
          <Text style={[st.titre, { flex: 1 }]}>{o.titre}</Text>
          {note ? <Text style={[st.note, note >= 70 ? st.noteFort : null]} accessibilityLabel={L(`Correspond à ${note} % à votre CV`, `${note}% match with your resume`)}>{note} %</Text> : null}
        </View>
        <Text style={st.meta}>{[o.entreprise, o.lieu].filter(Boolean).join(" · ") || L("Entreprise non précisée", "Company not specified")}</Text>
        {meta ? <Text style={st.date}>{meta}</Text> : null}
        {o.own && ouvert && desc ? <Text style={st.desc}>{desc}</Text> : null}
      </Pressable>
      {o.own ? (<>
        <Bouton titre={ajoutee ? L("Candidature envoyée", "Application sent") : L("Postuler avec mon CV", "Apply with my resume")} desactive={ajoutee} onPress={() => setForm(true)} style={{ marginTop: 12 }} />
        <Pressable onPress={() => WebBrowser.openBrowserAsync(o.url).catch(() => {})} hitSlop={6}><Text style={[st.lien, { textAlign: "center", marginTop: 10 }]}>{L("Voir l'offre et l'entreprise", "See the job and the company")}</Text></Pressable>
        <Postuler o={o} ouvert={form} fermer={() => setForm(false)} fait={() => { candidatures.ajouter({ co: o.entreprise || L("Entreprise", "Company"), job: o.titre, date: aujourdhui(), delay: 7, url: o.url, note: L("Candidature envoyée sur CVLibre", "Applied on CVLibre"), st: "envoyee" }); setAjoutee(true); }} />
      </>) : (
      <View style={st.actions}>
        <Pressable onPress={voir} hitSlop={8}><Text style={st.lien}>{L("Voir l'offre", "View job")}</Text></Pressable>
        <Pressable onPress={ajoutee ? undefined : postule} hitSlop={8}><Text style={[st.lien, { color: ajoutee ? C.vert : C.encre2 }]}>{ajoutee ? L("✓ Dans mon suivi", "✓ Tracked") : L("J'ai postulé", "I applied")}</Text></Pressable>
      </View>)}
    </View>
  );
}


const RAYONS = [5, 10, 20, 30, 50, 100];
// 31 déc 2026 (Jeremy) : alerte emploi par e-mail, 1 e-mail par jour au maximum, confirmation par e-mail, désabonnement en un clic.
function AlerteMail({ q, ville }: { q: string; ville: string }) {
  const [ouvert, setOuvert] = useState(false);
  const [mail, setMail] = useState(cvStore.get().email || "");
  const [charge, setCharge] = useState(false), [msg, setMsg] = useState(""), [fait, setFait] = useState(false);
  async function creer() {
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(mail.trim())) { setMsg(L("Indiquez un e-mail valide.", "Enter a valid email.")); return; }
    setCharge(true); setMsg("");
    try {
      const r = await fetch("https://zltqrnflowxkycrjmhbx.supabase.co/functions/v1/cvlibre-alertes", { method: "POST", headers: { "content-type": "application/json", Origin: "https://cvlibre.com" }, body: JSON.stringify({ action: "add", email: mail.trim(), q, ville, lang: EN ? "en" : "fr" }) });
      const j = await r.json().catch(() => ({}));
      if (r.ok && !j.error) { setFait(true); stat("alerte_mail_ok", "/offres"); }
      else setMsg(j.error === "email" ? L("Cet e-mail ne semble pas valide.", "This email does not look valid.") : j.error === "trop" ? L("Vous avez déjà beaucoup d'alertes. Supprimez-en une depuis un e-mail d'alerte.", "You already have many alerts. Remove one from an alert email.") : L("L'alerte n'a pas pu être créée. Réessayez.", "The alert could not be created. Please try again."));
    } catch { setMsg(L("Connexion impossible. Réessayez.", "Unable to connect. Please try again.")); }
    setCharge(false);
  }
  return (
    <View style={st.bloc}>
      <Text style={st.alerteT}>{L("Par e-mail", "By email")}</Text>
      <Text style={st.alerteS}>{L("1 e-mail par jour au maximum, seulement s'il y a du nouveau. Désabonnement en un clic.", "At most 1 email a day, only when there is something new. Unsubscribe in one click.")}</Text>
      {true ? (fait ? <Text style={[st.alerteS, { marginTop: 10, color: C.vert, fontWeight: "700" }]}>{L("C'est presque fini : ouvrez l'e-mail que nous venons d'envoyer et confirmez votre alerte.", "Almost done: open the email we just sent and confirm your alert.")}</Text> : <View style={{ marginTop: 12 }}>
        <Champ label={L("Votre e-mail", "Your email")} value={mail} onChangeText={setMail} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} textContentType="emailAddress" />
        {msg ? <Text style={[st.alerteS, { color: C.rouge, marginTop: -6, marginBottom: 8 }]}>{msg}</Text> : null}
        <Bouton titre={L("Créer mon alerte", "Create my alert")} onPress={creer} charge={charge} />
      </View>) : null}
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
  // 31 déc 2026 (Jeremy) : on choisit le rayon autour de la ville, comme sur le site
  const [rayon, setRayon] = useState(20);
  const rayon0 = rayon;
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
  const { auto, q: qParam, ville: vParam } = useLocalSearchParams<{ auto?: string; q?: string; ville?: string }>();
  const [alerteOuverte, setAlerteOuverte] = useState(false);
  const [push, setPush] = useState<AlertePush | null>(null);
  const [pushCharge, setPushCharge] = useState(false);
  useEffect(() => { lireAlertePush().then(setPush).catch(() => {}); }, []);
  const pushIci = !!push && push.q.trim().toLowerCase() === faite.q.trim().toLowerCase() && push.ville.trim().toLowerCase() === faite.ville.trim().toLowerCase();
  async function basculerPush(on: boolean) {
    setPushCharge(true);
    try {
      if (!on) { await couperAlertePush(); setPush(null); stat("alerte_push_off", "/offres"); return; }
      const r = await activerAlertePush(faite.q.trim(), faite.ville.trim());
      if (r === "refus") { Alert.alert(L("Notifications désactivées", "Notifications are off"), L("Autorisez les notifications de CVLibre dans Réglages pour être prévenu des nouvelles offres.", "Allow CVLibre notifications in Settings to hear about new jobs."), [{ text: "OK", style: "cancel" }, { text: L("Réglages", "Settings"), onPress: () => Linking.openSettings().catch(() => {}) }]); return; }
      if (r === "erreur") { Alert.alert(L("Alerte non créée", "Alert not created"), L("L'alerte n'a pas pu être créée. Vérifiez votre connexion et réessayez.", "The alert could not be created. Check your connection and try again.")); return; }
      setPush(await lireAlertePush()); stat("alerte_push_on", "/offres");
    } finally { setPushCharge(false); }
  }
  function choisir(titre: string, options: [string, string][], actuel: string, ok: (v: string) => void) {
    const libelles = options.map(([v, l]) => (v === actuel ? "✓ " : "") + l);
    if (Platform.OS === "ios") ActionSheetIOS.showActionSheetWithOptions({ title: titre, options: [...libelles, L("Annuler", "Cancel")], cancelButtonIndex: libelles.length }, (i) => { if (i < options.length) ok(options[i][0]); });
    else Alert.alert(titre, "", [...options.map(([v, l]) => ({ text: l, onPress: () => ok(v) })), { text: L("Annuler", "Cancel"), style: "cancel" as const }]);
  }

  useEffect(() => {
    lireAlerte().then(setAlerte).catch(() => {});
    AsyncStorage.getItem(CLE).then((s) => {
      if (qParam || vParam) { setQ(String(qParam || "")); setVille(String(vParam || "")); chercher(0, { q: String(qParam || ""), ville: String(vParam || ""), contrat: "", temps: "", rayon: 20 }); return; }
      if (!s) return; try { const v = JSON.parse(s); setQ(v.q || ""); setVille(v.ville || ""); setContrat(v.contrat || ""); setTemps(v.temps || ""); if (v.rayon) setRayon(v.rayon);
        // ouverte depuis la notification du matin, ou recherche déjà faite : on montre tout de suite les offres
        if (v.q || v.ville) chercher(0, { q: v.q || "", ville: v.ville || "", contrat: v.contrat || "", temps: v.temps || "", rayon: v.rayon || 20 });
      } catch {} }).catch(() => {});
  }, [auto, qParam, vParam]);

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

  async function chercher(p: number, v?: { q: string; ville: string; contrat: string; temps?: string; rayon?: number }) {
    const q = v ? v.q : q0, ville = v ? v.ville : ville0, contrat = v ? v.contrat : contrat0, temps = v ? v.temps || "" : temps0, rayon = v ? v.rayon || 20 : rayon0;
    if (!q.trim() && !ville.trim()) { setMsg(L("Indiquez un métier ou une ville.", "Enter a job title or a city.")); return; }
    setCharge(true); setMsg(""); setCherche(true);
    if (p === 0) { stat("offre_recherche", "/offres"); }
    if (p === 0) AsyncStorage.setItem(CLE, JSON.stringify({ q, ville, contrat, temps, rayon })).catch(() => {});
    try {
      const r = await fetch(API, { method: "POST", headers: { "content-type": "application/json", Origin: "https://cvlibre.com" }, body: JSON.stringify(EN ? { q: q.trim(), ville: ville.trim(), contrat: "", temps: temps === "m" ? "p" : temps, page: p, lang: "en", cc: "US", rayon } : { q: q.trim(), ville: ville.trim(), contrat, temps, page: p, rayon }) });
      const j = await r.json();
      const liste: Offre[] = Array.isArray(j.offres) ? j.offres.filter((o: any) => o && o.titre && o.url) : [];
      const miennes = p === 0 ? await offresCvlibre(q, ville) : [];
      setOffres(p === 0 ? [...miennes, ...liste] : [...offres, ...liste.filter((o) => !offres.some((x) => x.id === o.id))]);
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
      <View style={st.bloc0}>
        <View style={st.champ}>
          <Svg width={19} height={19} viewBox="0 0 24 24" fill="none"><Path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-5-5" stroke={C.gris} strokeWidth={2.2} strokeLinecap="round" /></Svg>
          <TextInput value={q} onChangeText={setQ} placeholder={L("Métier (ex. vendeuse, cariste)", "Job title (e.g. cashier)")} placeholderTextColor={C.gris} returnKeyType="search" onSubmitEditing={() => chercher(0)} autoCorrect={false} style={st.input} accessibilityLabel={L("Métier", "Job title")} />
        </View>
        <View style={[st.champ, st.traitHaut]}>
          <Svg width={19} height={19} viewBox="0 0 24 24" fill="none"><Path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" stroke={C.gris} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></Svg>
          <TextInput value={ville} onChangeText={setVille} placeholder={L("Ville", "City or ZIP code")} placeholderTextColor={C.gris} returnKeyType="search" onSubmitEditing={() => chercher(0)} autoCorrect={false} style={st.input} accessibilityLabel={L("Ville", "City")} />
          {ville.trim() ? <Pressable accessibilityRole="button" accessibilityLabel={L("Rayon", "Distance")} hitSlop={8} onPress={() => choisir(L("Rayon autour de la ville", "Distance from the city"), RAYONS.map((r) => [String(r), r + (EN ? " mi" : " km")]), String(rayon), (v) => setRayon(Number(v)))}>
            <Text style={st.rayon}>{rayon} {EN ? "mi" : "km"} ▾</Text>
          </Pressable> : null}
        </View>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 12 }}>
        {EN ? null : <Pressable accessibilityRole="button" onPress={() => choisir("Contrat", CONTRATS, contrat, setContrat)} style={[st.puce, !!contrat && st.puceOn]}><Text style={[st.puceT, !!contrat && st.puceTOn]}>{contrat ? (CONTRATS.find((c) => c[0] === contrat) || ["", ""])[1] : "Contrat"} ▾</Text></Pressable>}
        <Pressable accessibilityRole="button" onPress={() => choisir(L("Temps de travail", "Hours"), TEMPS, temps, setTemps)} style={[st.puce, !!temps && st.puceOn]}><Text style={[st.puceT, !!temps && st.puceTOn]}>{temps ? (TEMPS.find((t) => t[0] === temps) || ["", ""])[1] : L("Temps de travail", "Hours")} ▾</Text></Pressable>
        <Pressable accessibilityRole="button" onPress={autourDeMoi} disabled={geo} style={st.puce}>{geo ? <ActivityIndicator size="small" color={C.bleu} /> : <Text style={st.puceT}>{L("Autour de moi", "Near me")}</Text>}</Pressable>
      </ScrollView>
      <Bouton titre={L("Rechercher", "Search")} onPress={() => chercher(0)} charge={charge && page === 0} />
      {msg ? <Text style={st.msg}>{msg}</Text> : null}
      {offres.length ? (
        <View style={st.entete}>
          <Text style={st.nb}>{offres.length} {EN ? (offres.length > 1 ? "jobs" : "job") : "offre" + (offres.length > 1 ? "s" : "")}</Text>
          {faite.q || faite.ville ? <Pressable accessibilityRole="button" onPress={() => setAlerteOuverte(true)} hitSlop={8}><Text style={st.lien}>{alerteIci || pushIci ? L("🔔 Alerte activée", "🔔 Alert on") : L("🔔 Créer une alerte", "🔔 Create an alert")}</Text></Pressable> : null}
        </View>
      ) : null}
      <Modal visible={alerteOuverte} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setAlerteOuverte(false)}>
        <ScrollView style={{ backgroundColor: C.fond }} contentContainerStyle={{ padding: 22, paddingBottom: 60 }} keyboardShouldPersistTaps="handled">
          <Text style={st.mT}>{L("Alerte emploi", "Job alert")}</Text>
          <Text style={[st.meta, { marginBottom: 18 }]}>{[faite.q, faite.ville].filter(Boolean).join(" · ")}</Text>
          <View style={[st.bloc, { flexDirection: "row", alignItems: "center", gap: 12 }]}>
            <View style={{ flex: 1 }}>
              <Text style={st.alerteT}>{L("Notification chaque matin", "Notification every morning")}</Text>
              <Text style={st.alerteS}>{L("Les nouvelles offres de cette recherche, à 8 h 45.", "New jobs for this search, at 8:45 am.")}</Text>
            </View>
            <Switch value={alerteIci} onValueChange={basculerAlerte} trackColor={{ true: C.bleu }} accessibilityLabel={L("Notification chaque matin", "Notification every morning")} />
          </View>
          <View style={{ height: 12 }} />
          <View style={[st.bloc, { flexDirection: "row", alignItems: "center", gap: 12 }]}>
            <View style={{ flex: 1 }}>
              <Text style={st.alerteT}>{L("Notification à chaque nouvelle offre", "Notification for every new job")}</Text>
              <Text style={st.alerteS}>{L("Dès qu'une offre paraît pour cette recherche, de 8 h à 21 h. Une seule alerte de ce type à la fois.", "As soon as a job is posted for this search, from 8 am to 9 pm. One alert of this kind at a time.")}</Text>
            </View>
            {pushCharge ? <ActivityIndicator color={C.bleu} /> : <Switch value={pushIci} onValueChange={basculerPush} trackColor={{ true: C.bleu }} accessibilityLabel={L("Notification à chaque nouvelle offre", "Notification for every new job")} />}
          </View>
          <View style={{ height: 12 }} />
          <AlerteMail q={faite.q} ville={faite.ville} />
          <Bouton titre={L("Fermer", "Close")} type="contour" onPress={() => setAlerteOuverte(false)} style={{ marginTop: 18 }} />
        </ScrollView>
      </Modal>
      {nouv.size ? <Text style={st.nouvN}>{L(`${nouv.size} nouvelle${nouv.size > 1 ? "s" : ""} offre${nouv.size > 1 ? "s" : ""} depuis votre dernière visite`, `${nouv.size} new job${nouv.size > 1 ? "s" : ""} since your last visit`)}</Text> : null}
      {/* 31 déc 2026 (Jeremy) : une pub native toutes les 5 offres (à la place du pavé 300 x 250) */}
      {offres.map((o, i) => <View key={o.id}><CarteOffre o={o} q={faite.q} nouvelle={nouv.has(String(o.id))} />{(i + 1) % 5 === 0 && i < offres.length - 1 ? <View style={{ marginTop: 10 }}><PubNative /></View> : null}</View>)}
      {offres.length && !fin ? <Bouton titre={L("Voir plus d'offres", "Show more jobs")} type="contour" onPress={() => chercher(page + 1)} charge={charge && page >= 0 && offres.length > 0} style={{ marginTop: 6 }} /> : null}
      {charge && !offres.length && cherche ? <ActivityIndicator style={{ marginTop: 20 }} color={C.bleu} /> : null}
      {offres.length ? <Text style={st.source}>{L("Offres « Publiée sur CVLibre » : déposées par des entreprises vérifiées. Offres externes : fournies par Careerjet et La bonne alternance, vous postulez sur leur site.", "“Posted on CVLibre” jobs come from verified employers. External jobs are provided by Careerjet: you apply on their site.")}</Text> : null}
    </ScrollView>
  );
}

const fabrique_st = () => StyleSheet.create({
  bloc0: { backgroundColor: C.carte, borderRadius: 14, borderWidth: 1, borderColor: C.trait, overflow: "hidden" },
  champ: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 14 },
  input: { flex: 1, fontSize: 16, color: C.encre, paddingVertical: 13 },
  traitHaut: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.trait },
  rayon: { fontSize: 14, fontWeight: "700", color: C.bleu },
  puce: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: C.trait, backgroundColor: C.carte, minHeight: 36, justifyContent: "center" },
  puceOn: { backgroundColor: C.bleuPale, borderColor: C.bleu },
  puceT: { fontSize: 14, fontWeight: "600", color: C.encre2 },
  puceTOn: { color: C.bleu },
  msg: { marginTop: 14, fontSize: 15, color: C.encre2, lineHeight: 21 },
  entete: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 22, marginBottom: 2 },
  nb: { fontSize: 14, color: C.encre2 },
  carte: { backgroundColor: C.carte, borderRadius: 14, borderWidth: 1, borderColor: C.trait, padding: 16, marginTop: 10 },
  titre: { fontSize: 16.5, fontWeight: "700", color: C.encre, lineHeight: 22 },
  meta: { fontSize: 14, color: C.encre2, marginTop: 3 },
  desc: { fontSize: 15, color: C.encre, marginTop: 10, lineHeight: 21 },
  lien: { fontSize: 15, color: C.bleu, fontWeight: "700" },
  date: { fontSize: 13, color: C.gris, marginTop: 6 },
  actions: { flexDirection: "row", justifyContent: "space-between", marginTop: 12, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.trait },
  bloc: { backgroundColor: C.carte, borderRadius: 14, borderWidth: 1, borderColor: C.trait, padding: 16 },
  alerte: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: C.bleuPale, borderRadius: 14, padding: 14 },
  alerteT: { fontSize: 16, fontWeight: "700", color: C.encre },
  alerteS: { fontSize: 14, color: C.encre2, marginTop: 2, lineHeight: 19 },
  nouv: { fontSize: 11.5, fontWeight: "800", color: "#166534", backgroundColor: "#dff3e6", paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999, overflow: "hidden" },
  nouvN: { marginTop: 12, fontSize: 14, fontWeight: "700", color: "#166534" },
  source: { fontSize: 13, color: C.gris, marginTop: 18, lineHeight: 18 },
  src: { fontSize: 12.5, color: C.gris, flexShrink: 1 },
  srcOwn: { color: "#166534", fontWeight: "700" },
  note: { fontSize: 12.5, fontWeight: "700", color: C.encre2, backgroundColor: C.fond, borderRadius: 8, paddingHorizontal: 7, paddingVertical: 2, overflow: "hidden", marginTop: 1 },
  noteFort: { color: C.bleu, backgroundColor: C.bleuPale },
  mT: { fontSize: 24, fontWeight: "800", color: C.encre, marginBottom: 4 },
});
let st = fabrique_st();
surTheme(() => { st = fabrique_st(); });
