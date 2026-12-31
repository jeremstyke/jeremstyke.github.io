// Accueil : son CV en grand (avec un aperçu dès qu'il est commencé), puis la lettre et la liste des CV et lettres
import { L, EN, PAYS, PAGE } from "../lib/i18n";
import { router } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Alert, Image, Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useColorScheme } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import Svg, { Path } from "react-native-svg";
import { cvHtml } from "../lib/cvhtml";
import { cvStore, lettreStore } from "../lib/store";
import { carnetCV, carnetLettres, CV_MAX, cvCommence, lettreCommencee, LETTRES_MAX } from "../lib/lettres";
import { C, surTheme } from "../lib/theme";
import { Bouton, Contact } from "../lib/ui";
import { aRelancer, candidatures } from "../lib/candidatures";
import { interstitiel } from "../lib/pub";
import { useUtilisateur } from "../lib/compte";
import * as WebBrowser from "expo-web-browser";
import { aujourdhui } from "../lib/candidatures";
import { aUnCv, scoreOffre } from "../lib/correspondance";
import { stat } from "../lib/stats";

const ICONES: Record<string, string> = {
  lettre: "M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4",
  candidatures: "M9 4h6v3H9zM7 5H6a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-1M9 13l2 2 4-4",
  dossier: "M3 7a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z",
  offres: "M4 8h16v11a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zM9 8V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M4 13h16",
  compte: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
  entretien: "M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 17v4M9 21h6",
  recruteur: "M3 21V8l6-4 6 4v13M15 21V11h6v10M3 21h18M7 11h4M7 15h4",
  conseils: "M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z",
};
function Icone({ nom, couleur = C.bleu, taille = 22 }: { nom: string; couleur?: string; taille?: number }) {
  return <Svg width={taille} height={taille} viewBox="0 0 24 24" fill="none"><Path d={ICONES[nom]} stroke={couleur} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></Svg>;
}
function Ligne({ titre, texte, onPress, alerte, trait }: { titre: string; texte: string; onPress: () => void; alerte?: boolean; trait?: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={titre + ". " + texte} onPress={onPress} style={({ pressed }) => [st.ligne, trait && st.traitHaut, pressed && { backgroundColor: C.appui }]}>
      <View style={{ flex: 1 }}>
        <Text style={st.ligneT}>{titre}</Text>
        <Text style={[st.ligneS, alerte && { color: C.alerte, fontWeight: "700" }]} numberOfLines={1}>{texte}</Text>
      </View>
      {alerte ? <View style={st.pastille} /> : null}
      <Svg width={18} height={18} viewBox="0 0 24 24" fill="none"><Path d="M9 6l6 6-6 6" stroke={C.chevron} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" /></Svg>
    </Pressable>
  );
}
// 31 déc 2026 (Jeremy : « trop fouillis ») : accueil épuré dans l'esprit du site. Un seul bouton principal, la recherche, 3 offres, une liste simple.
const API = "https://cvlibre-ai-production.up.railway.app/jobs";
type Mini = { id: string; titre: string; entreprise: string; lieu: string; contrat: string; url: string; desc?: string; note?: number };
export default function Accueil() {
  useColorScheme(); // redessine l'écran quand le mode sombre change
  const ins = useSafeAreaInsets();
  const [cv] = cvStore.use();
  const [lettre] = lettreStore.use();
  // Lettre : on reprend celle en cours ; pour en commencer une nouvelle, 10 au maximum.
  function allerLettre() {
    if (!lettreCommencee(lettre) && carnetLettres.liste().length >= LETTRES_MAX) {
      Alert.alert(L("10 lettres maximum", "10 letters maximum"), L("Supprimez une lettre dans « Mes CV et lettres » pour en écrire une nouvelle.", "Delete a letter in \"My resumes and letters\" to write a new one."), [{ text: "OK", style: "cancel" }, { text: L("Mes CV et lettres", "My resumes and letters"), onPress: () => router.push("/compte") }]);
      return;
    }
    router.push("/lettre");
  }
  const u = useUtilisateur();
  const nbRelance = candidatures.use().filter(aRelancer).length;
  const nbCV = carnetCV.use().length;
  // Nouveau CV depuis l'accueil (16 déc 2026) : 10 au maximum, il reprend le modèle, la couleur, la photo et les coordonnées.
  async function nouveauCV() {
    if (carnetCV.liste().length >= CV_MAX) { Alert.alert(L("10 CV maximum", "10 resumes maximum"), L("Supprimez un CV dans « Mes CV et lettres » pour en créer un nouveau.", "Delete a resume in \"My resumes and letters\" to create a new one.")); return; }
    await carnetCV.nouveau(); router.push("/cv");
  }
  const commence = cvCommence(cv);
  const html = useMemo(() => (commence ? cvHtml(cv, "apercu") : ""), [cv, commence]);
  // 3 offres pour vous, d'après le titre et la ville du CV
  const [recherche, setRecherche] = useState("");
  const [villeR, setVilleR] = useState(((cv as any).city || "").trim());
  const [pourVous, setPourVous] = useState<Mini[] | null>(null);
  const qCv = (cv.title || "").trim(), vCv = ((cv as any).city || "").trim();
  useEffect(() => {
    if (!qCv && !vCv) { setPourVous(null); return; }
    let fini = false;
    fetch(API, { method: "POST", headers: { "content-type": "application/json", Origin: "https://cvlibre.com" }, body: JSON.stringify(EN ? { q: qCv, ville: vCv, page: 0, lang: "en", cc: "US", rayon: 30 } : { q: qCv, ville: vCv, page: 0, rayon: 30 }) })
      .then((r) => r.json()).then((j) => {
        if (fini) return;
        const l: Mini[] = (Array.isArray(j.offres) ? j.offres : []).filter((o: any) => o && o.titre && o.url).map((o: any) => ({ ...o, note: aUnCv() ? scoreOffre(o, qCv) : 0 }));
        l.sort((a, b) => (b.note || 0) - (a.note || 0));
        setPourVous(l.slice(0, 3));
      })
      .catch(() => { if (!fini) setPourVous([]); });
    return () => { fini = true; };
  }, [qCv, vCv]);
  // L'offre s'ouvre directement ; au retour, on propose de l'ajouter au suivi (comme dans Offres d'emploi)
  function ouvrirOffre(o: Mini) {
    stat("offre_clic", "/accueil");
    WebBrowser.openBrowserAsync(o.url, { presentationStyle: WebBrowser.WebBrowserPresentationStyle.PAGE_SHEET, controlsColor: "#1f4fd8", dismissButtonStyle: "close" }).then(() => {
      Alert.alert(L("Avez-vous postulé ?", "Did you apply?"), L(`${o.titre}${o.entreprise ? " chez " + o.entreprise : ""}. CVLibre vous rappellera de relancer dans 7 jours.`, `${o.titre}${o.entreprise ? " at " + o.entreprise : ""}. CVLibre will remind you to follow up in 7 days.`),
        [{ text: L("Non, pas encore", "Not yet"), style: "cancel" }, { text: L("Oui, ajouter à mon suivi", "Yes, add to my tracker"), onPress: () => { candidatures.ajouter({ co: o.entreprise || L("Entreprise", "Company"), job: o.titre, date: aujourdhui(), delay: 7, url: o.url, note: "", st: "envoyee" }); stat("offre_postule", "/accueil"); } }]);
    }).catch(() => {});
  }
  function chercherOffres(q?: string, v?: string) {
    const t = (q ?? recherche).trim(), w = (v ?? villeR).trim();
    interstitiel(() => router.push(t || w ? { pathname: "/offres", params: { q: t, ville: w } } : "/offres"));
  }
  return (
    <ScrollView style={{ backgroundColor: C.fond }} contentContainerStyle={{ padding: 22, paddingTop: ins.top + 14, paddingBottom: ins.bottom + 30 }} keyboardShouldPersistTaps="handled">
      <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 26 }}>
        <Image source={require("../../assets/logo-mark.png")} style={{ width: 52, height: 24, marginRight: 4 }} resizeMode="contain" accessibilityIgnoresInvertColors />
        <Text style={{ fontSize: 22, fontWeight: "800", color: C.logo1, flex: 1 }} maxFontSizeMultiplier={1.2} accessibilityRole="header">CV<Text style={{ color: C.logo2 }}>Libre</Text></Text>
        <Pressable accessibilityRole="button" accessibilityLabel={u ? L("Mon compte", "My account") : L("Se connecter", "Sign in")} onPress={() => router.push("/connexion")} hitSlop={10}
          style={({ pressed }) => [u ? st.avatar : st.compteBtn, pressed && { opacity: 0.7 }]}>
          {u ? <Text maxFontSizeMultiplier={1.3} style={{ color: C.blanc, fontWeight: "700", fontSize: 15 }}>{(u.email || "?").charAt(0).toUpperCase()}</Text> : <Icone nom="compte" couleur={C.encre2} taille={22} />}
        </Pressable>
      </View>

      <Text style={st.h1} maxFontSizeMultiplier={1.3}>{L("Créez votre CV gratuit, l'IA trouve les offres faites pour vous", "Build your free resume, then find the jobs that fit you")}</Text>
      <Text style={st.lead}>{L("Gratuit, sans inscription. Vous pouvez aussi juste créer un CV.", "Free, no sign-up. You can also just build a resume.")}</Text>

      {commence ? (
        <View style={st.cvCarte}>
          <Pressable accessibilityRole="button" accessibilityLabel={L("Voir l'aperçu de mon CV", "See my resume preview")} onPress={() => router.push("/apercu")} style={st.mini}>
            <WebView originWhitelist={["*"]} source={{ html }} scrollEnabled={false} pointerEvents="none" style={{ flex: 1, backgroundColor: "#fff" }} />
          </Pressable>
          <View style={{ flex: 1, justifyContent: "center" }}>
            <Text style={st.cvNom} numberOfLines={2}>{cv.name.trim() || L("Mon CV", "My resume")}</Text>
            {cv.title.trim() ? <Text style={st.cvTitre} numberOfLines={2}>{cv.title.trim()}</Text> : null}
            <Pressable onPress={() => router.push("/apercu")} hitSlop={6}><Text style={st.lienBleu}>{L("Télécharger en PDF", "Download PDF")}</Text></Pressable>
            <Pressable onPress={nouveauCV} hitSlop={6}><Text style={[st.lienBleu, { color: C.encre2, fontWeight: "600" }]}>{L("+ Nouveau CV", "+ New resume")}</Text></Pressable>
          </View>
        </View>
      ) : null}
      <Bouton titre={commence ? L("Modifier mon CV", "Edit my resume") : L("Créer mon CV", "Build my resume")} onPress={() => router.push("/cv")} style={{ marginTop: commence ? 12 : 4 }} />

      {/* 31 déc 2026 (Jeremy : « offres d'emploi pas assez clair, juste une petite barre ») : vraie recherche, puis Mes offres du jour */}
      <Text style={st.h2}>{L("Offres d'emploi", "Jobs")}</Text>
      <View style={st.chercheCarte}>
        <View style={st.champ}>
          <Svg width={19} height={19} viewBox="0 0 24 24" fill="none"><Path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-5-5" stroke={C.gris} strokeWidth={2.2} strokeLinecap="round" /></Svg>
          <TextInput value={recherche} onChangeText={setRecherche} placeholder={L("Métier (ex. vendeuse, cariste)", "Job title (e.g. cashier)")} placeholderTextColor={C.gris} returnKeyType="search" onSubmitEditing={() => chercherOffres()} autoCorrect={false}
            style={st.input} accessibilityLabel={L("Métier", "Job title")} />
        </View>
        <View style={[st.champ, st.traitHaut]}>
          <Svg width={19} height={19} viewBox="0 0 24 24" fill="none"><Path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" stroke={C.gris} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></Svg>
          <TextInput value={villeR} onChangeText={setVilleR} placeholder={L("Ville", "City or ZIP code")} placeholderTextColor={C.gris} returnKeyType="search" onSubmitEditing={() => chercherOffres()} autoCorrect={false}
            style={st.input} accessibilityLabel={L("Ville", "City")} />
        </View>
        <View style={{ padding: 12, paddingTop: 4 }}><Bouton titre={L("Rechercher des offres", "Search jobs")} onPress={() => chercherOffres()} /></View>
      </View>

      <Text style={st.h2}>{L("Mes offres du jour", "My jobs of the day")}</Text>
      {pourVous !== null ? (<>
        <View style={st.bloc}>
          {pourVous.length ? pourVous.map((o, i) => (
            <Pressable key={o.id} accessibilityRole="button" onPress={() => ouvrirOffre(o)} style={({ pressed }) => [st.offre, i > 0 && st.traitHaut, pressed && { backgroundColor: C.appui }]}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <Text style={[st.offreT, { flex: 1 }]} numberOfLines={1}>{o.titre}</Text>
                {o.note ? <Text style={[st.note, o.note >= 70 ? st.noteFort : null]}>{o.note} %</Text> : null}
              </View>
              <Text style={st.offreS} numberOfLines={1}>{[o.entreprise, o.lieu, o.contrat].filter(Boolean).join(" · ")}</Text>
            </Pressable>
          )) : <View style={st.offre}><ActivityIndicator color={C.bleu} /></View>}
        </View>
        <Pressable onPress={() => chercherOffres(qCv, vCv)} hitSlop={6}><Text style={[st.lienBleu, { marginTop: 10 }]}>{L("Voir toutes mes offres", "See all my jobs")}</Text></Pressable>
      </>) : (
        <Pressable accessibilityRole="button" onPress={() => router.push("/cv")} style={({ pressed }) => [st.bloc, { padding: 16 }, pressed && { backgroundColor: C.appui }]}>
          <Text style={st.offreT}>{L("Vos offres, choisies selon votre CV", "Jobs picked for your resume")}</Text>
          <Text style={[st.offreS, { lineHeight: 20 }]}>{L("Indiquez le métier visé et votre ville dans votre CV : chaque jour, l'IA vous montre ici les offres qui vous correspondent, avec un score.", "Add the job you want and your city to your resume: every day, AI shows you the jobs that fit you here, with a score.")}</Text>
          <Text style={[st.lienBleu, { marginTop: 8 }]}>{commence ? L("Compléter mon CV", "Complete my resume") : L("Créer mon CV", "Build my resume")}</Text>
        </Pressable>
      )}

      <View style={[st.bloc, { marginTop: 26 }]}>
        <Ligne titre={L("Lettre de motivation", "Cover letter")} texte={lettreCommencee(lettre) ? L("Reprendre ma lettre", "Continue my letter") : L("Écrite avec l'aide de l'IA", "Written with AI help")} onPress={() => interstitiel(allerLettre)} />
        <Ligne titre={L("Entraînement à l'entretien", "Interview practice")} texte={L("L'IA joue le recruteur", "AI plays the recruiter")} onPress={() => interstitiel(() => router.push("/entretien"))} trait />
        <Ligne titre={L("Mes candidatures", "My applications")} texte={nbRelance ? L(`${nbRelance} à relancer aujourd'hui`, `${nbRelance} to follow up today`) : L("Un rappel le jour où relancer", "A reminder on the day to follow up")} alerte={nbRelance > 0} onPress={() => interstitiel(() => router.push("/candidatures"))} trait />
        <Ligne titre={L("Conseils et guides", "Tips and guides")} texte={L("Entretien, recherche d'emploi, CV", "Interviews, job search, resume")} onPress={() => router.push("/conseils")} trait />
        <Ligne titre={L("Mes CV et lettres", "My resumes and letters")} texte={L("Gardés sur ce téléphone", "Saved on this phone")} onPress={() => router.push("/compte")} trait />
      </View>

      {/* 31 déc 2026 (Jeremy) : les recruteurs passent par le site. Règle Apple 3.1.1 : aucun prix. */}
      <Pressable accessibilityRole="link" onPress={() => Linking.openURL(EN ? "https://cvlibre.com/en/employers/?src=app_ios" : "https://cvlibre.com/recruteurs/?src=app_ios")} hitSlop={6} style={{ marginTop: 26, alignItems: "center" }}>
        <Text style={{ fontSize: 14, color: C.encre2 }}>{L("Vous recrutez ? ", "Hiring? ")}<Text style={{ color: C.bleu, fontWeight: "700" }}>{L("Publier une offre sur le site", "Post a job on the website")}</Text></Text>
      </Pressable>
      <Contact style={{ marginTop: 14 }} />
    </ScrollView>
  );
}
const fabrique_st = () => StyleSheet.create({
  h1: { fontSize: 28, fontWeight: "800", color: C.encre, lineHeight: 34, letterSpacing: -0.4 },
  lead: { fontSize: 16, color: C.encre2, lineHeight: 23, marginTop: 10, marginBottom: 18 },
  h2: { fontSize: 18, fontWeight: "800", color: C.encre, marginTop: 28, marginBottom: 10 },
  label: { fontSize: 14, color: C.encre2, marginTop: 26, marginBottom: 8 },
  chercheCarte: { backgroundColor: C.carte, borderRadius: 16, borderWidth: 1, borderColor: C.trait, overflow: "hidden" },
  champ: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 14 },
  input: { flex: 1, fontSize: 16, color: C.encre, paddingVertical: 14 },
  recherche: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: C.carte, borderRadius: 14, borderWidth: 1, borderColor: C.trait, paddingHorizontal: 14 },
  bloc: { backgroundColor: C.carte, borderRadius: 16, borderWidth: 1, borderColor: C.trait, overflow: "hidden" },
  offre: { paddingVertical: 13, paddingHorizontal: 16, minHeight: 56, justifyContent: "center" },
  offreT: { fontSize: 16, fontWeight: "700", color: C.encre },
  offreS: { fontSize: 14, color: C.encre2, marginTop: 2 },
  traitHaut: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.trait },
  ligne: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 14, paddingHorizontal: 16, minHeight: 60 },
  ligneT: { fontSize: 16, fontWeight: "700", color: C.encre },
  ligneS: { fontSize: 14, color: C.encre2, marginTop: 2 },
  pastille: { width: 9, height: 9, borderRadius: 5, backgroundColor: "#f59e0b" },
  lienBleu: { fontSize: 15, fontWeight: "700", color: C.bleu, marginTop: 8 },
  avatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: C.bleuFond, alignItems: "center", justifyContent: "center" },
  compteBtn: { width: 36, height: 36, borderRadius: 18, borderWidth: 1, borderColor: C.trait, backgroundColor: C.carte, alignItems: "center", justifyContent: "center" },
  cvCarte: { flexDirection: "row", gap: 16, backgroundColor: C.carte, borderRadius: 16, borderWidth: 1, borderColor: C.trait, padding: 14 },
  mini: { width: 86, height: 122, borderRadius: 6, overflow: "hidden", backgroundColor: "#fff", borderWidth: 1, borderColor: C.trait },
  note: { fontSize: 12.5, fontWeight: "700", color: C.encre2, backgroundColor: C.fond, borderRadius: 8, paddingHorizontal: 7, paddingVertical: 2, overflow: "hidden" },
  noteFort: { color: C.bleu, backgroundColor: C.bleuPale },
  cvNom: { fontSize: 17, fontWeight: "800", color: C.encre },
  cvTitre: { fontSize: 14, color: C.encre2, marginTop: 2 },
});
let st = fabrique_st();
surTheme(() => { st = fabrique_st(); });

