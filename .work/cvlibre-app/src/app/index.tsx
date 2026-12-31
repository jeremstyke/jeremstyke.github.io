// Accueil : son CV en grand (avec un aperçu dès qu'il est commencé), puis la lettre et la liste des CV et lettres
import { L, EN, PAYS, PAGE } from "../lib/i18n";
import { router } from "expo-router";
import { useMemo } from "react";
import { Alert, Image, Linking, Pressable, ScrollView, StyleSheet, Text, View, useColorScheme } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from "react-native-svg";
import { cvHtml } from "../lib/cvhtml";
import { cvStore, lettreStore } from "../lib/store";
import { carnetCV, carnetLettres, CV_MAX, cvCommence, lettreCommencee, LETTRES_MAX } from "../lib/lettres";
import { C, surTheme } from "../lib/theme";
import { Aide, Bouton, Contact } from "../lib/ui";
import { aRelancer, candidatures } from "../lib/candidatures";
import { interstitiel } from "../lib/pub";
import { useUtilisateur } from "../lib/compte";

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
function Ligne({ icone, titre, texte, onPress, alerte }: { icone: string; titre: string; texte: string; onPress: () => void; alerte?: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={titre + ". " + texte} onPress={onPress} style={({ pressed }) => [st.ligne, pressed && { backgroundColor: C.appui }]}>
      <View style={st.icone}><Icone nom={icone} /></View>
      <View style={{ flex: 1 }}>
        <Text style={st.ligneT}>{titre}</Text>
        <Text style={[st.ligneS, alerte && { color: C.alerte, fontWeight: "700" }]} numberOfLines={1}>{texte}</Text>
      </View>
      {alerte ? <View style={st.pastille} /> : null}
      <Svg width={18} height={18} viewBox="0 0 24 24" fill="none"><Path d="M9 6l6 6-6 6" stroke={C.chevron} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" /></Svg>
    </Pressable>
  );
}

// 31 déc 2026 (Jeremy : « fait l'appli super jolie », design premium) : tuiles des actions principales.
function Tuile({ icone, titre, texte, fond, couleur, onPress, badge }: { icone: string; titre: string; texte: string; fond: string; couleur: string; onPress: () => void; badge?: string }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={titre + ". " + texte} onPress={onPress} style={({ pressed }) => [st.tuile, pressed && { transform: [{ scale: 0.97 }], opacity: 0.95 }]}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
        <View style={[st.tuileI, { backgroundColor: fond }]}><Icone nom={icone} couleur={couleur} taille={24} /></View>
        {badge ? <View style={st.badge}><Text style={st.badgeT} maxFontSizeMultiplier={1.2}>{badge}</Text></View> : null}
      </View>
      <View style={{ flex: 1 }} />
      <Text style={st.tuileT} numberOfLines={2} maxFontSizeMultiplier={1.3}>{titre}</Text>
      <Text style={st.tuileS} numberOfLines={2} maxFontSizeMultiplier={1.3}>{texte}</Text>
    </Pressable>
  );
}
function FondHero() {
  return (
    <Svg style={StyleSheet.absoluteFill} preserveAspectRatio="none" viewBox="0 0 100 100" pointerEvents="none">
      <Defs><LinearGradient id="g" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#2a5cf0" /><Stop offset="1" stopColor="#0b1f5c" /></LinearGradient></Defs>
      <Rect x="0" y="0" width="100" height="100" fill="url(#g)" />
      <Circle cx="96" cy="6" r="34" fill="#ffffff" opacity={0.07} />
      <Circle cx="8" cy="104" r="28" fill="#ffffff" opacity={0.05} />
    </Svg>
  );
}
function salut() { const h = new Date().getHours(); return h < 5 || h >= 18 ? L("Bonsoir", "Good evening") : L("Bonjour", "Hello"); }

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
  return (
    <ScrollView style={{ backgroundColor: C.fond }} contentContainerStyle={{ padding: 20, paddingTop: ins.top + 18, paddingBottom: ins.bottom + 30 }}>
      <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 6 }}>
        <Image source={require("../../assets/logo-mark.png")} style={{ width: 70, height: 30, marginRight: 6 }} resizeMode="contain" accessibilityIgnoresInvertColors />
        <Text style={{ fontSize: 30, fontWeight: "900", color: C.logo1, flex: 1, marginRight: 8 }} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6} maxFontSizeMultiplier={1.2} accessibilityRole="header">CV<Text style={{ color: C.logo2 }}>Libre</Text></Text>
        <Pressable accessibilityRole="button" accessibilityLabel={u ? L("Mon compte", "My account") : L("Se connecter", "Sign in")} onPress={() => router.push("/connexion")} hitSlop={8}
          style={({ pressed }) => [u ? st.avatar : st.connexion, pressed && { opacity: 0.8 }]}>
          {u ? <Text maxFontSizeMultiplier={1.3} style={{ color: C.blanc, fontWeight: "800", fontSize: 17 }}>{(u.email || "?").charAt(0).toUpperCase()}</Text>
            : <><Icone nom="compte" taille={18} /><Text maxFontSizeMultiplier={1.2} numberOfLines={1} style={{ color: C.bleu, fontWeight: "700", fontSize: 15 }}>{L("Connexion", "Sign in")}</Text></>}
        </Pressable>
      </View>
      <Text style={st.salut} maxFontSizeMultiplier={1.3}>{salut()}{cv.name.trim() ? " " + cv.name.trim().split(/\s+/)[0] : ""} 👋</Text>
      <Text style={{ fontSize: 16, color: C.encre2, marginBottom: 20, lineHeight: 23 }}>{L("Votre CV gratuit, puis les offres d'emploi faites pour vous.", "Your free resume, then the jobs that fit you.")}</Text>

      <View style={st.hero}>
        <FondHero />
        {commence ? (
          <View style={{ flexDirection: "row", gap: 16 }}>
            <Pressable accessibilityRole="button" accessibilityLabel={L("Voir l'aperçu de mon CV", "See my resume preview")} onPress={() => router.push("/apercu")} style={st.mini}>
              <WebView originWhitelist={["*"]} source={{ html }} scrollEnabled={false} pointerEvents="none" style={{ flex: 1, backgroundColor: "#fff" }} />
            </Pressable>
            <View style={{ flex: 1, justifyContent: "center" }}>
              <Text style={st.heroSur}>{nbCV > 1 ? L("Mon dernier CV", "My latest resume") : L("Mon CV", "My resume")}</Text>
              <Text style={st.heroT} numberOfLines={2}>{cv.name.trim() || L("Mon CV", "My resume")}</Text>
              {cv.title.trim() ? <Text style={st.heroS} numberOfLines={2}>{cv.title.trim()}</Text> : null}
            </View>
          </View>
        ) : (
          <View>
            <Text style={st.heroSur}>{L("Commencer", "Get started")}</Text>
            <Text style={st.heroT}>{L("Créez votre CV en quelques minutes", "Build your resume in minutes")}</Text>
            <Text style={st.heroS}>{L("4 modèles, 16 couleurs, PDF gratuit sans filigrane, aucune mention CVLibre sur votre CV. Vous pouvez aussi importer votre ancien CV.", "4 templates, 16 colors, free PDF or Word with no watermark, no CVLibre branding on your resume. You can also import your old resume.")}</Text>
          </View>
        )}
        {commence ? (
          <View style={{ gap: 10, marginTop: 16 }}>
            <Bouton titre={L("Télécharger en PDF", "Download PDF or Word")} onPress={() => router.push("/apercu")} style={{ backgroundColor: "#ffffff", borderColor: "#ffffff" }} type="contour" couleurTexte="#1f4fd8" />
            <Bouton titre={L("Modifier mon CV", "Edit my resume")} onPress={() => router.push("/cv")} style={{ backgroundColor: "transparent", borderWidth: 2, borderColor: "rgba(255,255,255,0.7)" }} type="contour" couleurTexte={C.blanc} />
            <Bouton titre={L("+ Créer un nouveau CV", "+ Create a new resume")} type="lien" couleurTexte={C.blanc} onPress={nouveauCV} style={{ alignSelf: "center" }} />
          </View>
        ) : <Bouton titre={L("Créer mon CV", "Build my resume")} onPress={() => router.push("/cv")} style={{ marginTop: 16, backgroundColor: "#ffffff", borderColor: "#ffffff" }} type="contour" couleurTexte="#1f4fd8" />}
      </View>

      <View style={st.grille}>
        <Tuile icone="offres" titre={L("Offres d'emploi", "Jobs")} texte={L("Près de chez vous", "Near you")} fond="#e8eefc" couleur="#1f4fd8" onPress={() => interstitiel(() => router.push("/offres"))} />
        <Tuile icone="lettre" titre={L("Lettre de motivation", "Cover letter")} texte={lettreCommencee(lettre) ? L("Reprendre ma lettre", "Continue my letter") : L("Avec l'aide de l'IA", "With AI help")} fond="#f3e8ff" couleur="#6d28d9" onPress={() => interstitiel(allerLettre)} />
      </View>
      <View style={st.grille}>
        <Tuile icone="entretien" titre={L("Entraînement à l'entretien", "Interview practice")} texte={L("L'IA joue le recruteur", "AI plays the recruiter")} fond="#dcfce7" couleur="#15803d" onPress={() => interstitiel(() => router.push("/entretien"))} />
        <Tuile icone="conseils" titre={L("Conseils et guides", "Tips and guides")} texte={L("Entretien, recherche, France Travail", "Interviews, job search")} fond="#fef3c7" couleur="#b45309" onPress={() => router.push("/conseils")} />
      </View>

      <View style={st.liste}>
        <Ligne icone="candidatures" titre={L("Mes candidatures", "My applications")} texte={nbRelance ? L(`${nbRelance} à relancer aujourd'hui`, `${nbRelance} to follow up today`) : L("Un rappel le jour où relancer", "A reminder on the day to follow up")} alerte={nbRelance > 0} onPress={() => interstitiel(() => router.push("/candidatures"))} />
        <View style={st.sep} />
        <Ligne icone="dossier" titre={L("Mes CV et lettres", "My resumes and letters")} texte={L("Gardés sur ce téléphone", "Saved on this phone")} onPress={() => router.push("/compte")} />
      </View>

      {/* 30 déc 2026 (Jeremy) : encadré vers le site. Règle Apple 3.1.1 : jamais d'argent ici (pas de prix, pas d'option payante). */}
      <Pressable accessibilityRole="link" accessibilityLabel={L("Encore plus d'outils sur cvlibre.com", "Even more tools on cvlibre.com")} onPress={() => Linking.openURL(EN ? "https://cvlibre.com/en/?src=app_ios" : "https://cvlibre.com/mes-offres/?src=app_ios")}
        style={({ pressed }) => [st.site, pressed && { opacity: 0.85 }]}>
        <Text style={st.siteT}>{L("✨ Encore plus d'outils sur cvlibre.com", "✨ Even more tools on cvlibre.com")}</Text>
        <Text style={st.siteS}>{L("Les offres d'emploi classées selon votre CV, votre candidature préparée en un clic, l'entraînement à l'entretien et les courriers (démission, relance).", "Jobs for your resume, cover letters, interview practice and follow-up letters.")}</Text>
        <Text style={st.siteL}>{L("Ouvrir cvlibre.com ›", "Open cvlibre.com ›")}</Text>
      </Pressable>

      {/* 31 déc 2026 (Jeremy) : « Vous recrutez ? » vers l'espace recruteur du site (publication gratuite, aucun prix ici : règle Apple 3.1.1) */}
      <Pressable accessibilityRole="link" accessibilityLabel={L("Vous recrutez ? Espace recruteur sur cvlibre.com", "Hiring? Employer space on cvlibre.com")} onPress={() => Linking.openURL(EN ? "https://cvlibre.com/en/employers/?src=app_ios" : "https://cvlibre.com/recruteurs/?src=app_ios")}
        style={({ pressed }) => [st.rec, pressed && { opacity: 0.85 }]}>
        <View style={st.recI}><Icone nom="recruteur" couleur="#ffffff" taille={22} /></View>
        <View style={{ flex: 1 }}>
          <Text style={st.recT}>{L("Vous recrutez ?", "Hiring?")}</Text>
          <Text style={st.recS}>{L("Publiez vos offres et recevez les candidatures avec CV dans votre espace recruteur.", "Post your jobs and get applications with resumes in your employer space.")}</Text>
        </View>
        <Text style={st.recL}>›</Text>
      </Pressable>

      <Contact style={{ marginTop: 10 }} />
    </ScrollView>
  );
}

const ombre = () => ({ shadowColor: C.ombre, shadowOpacity: 0.08, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 3 });
const fabrique_st = () => StyleSheet.create({
  hero: { backgroundColor: "#1f4fd8", borderRadius: 24, padding: 20, overflow: "hidden", ...ombre() },
  salut: { fontSize: 28, fontWeight: "900", color: C.encre, marginTop: 10, letterSpacing: -0.4 },
  grille: { flexDirection: "row", gap: 12, marginTop: 12 },
  tuileI: { width: 46, height: 46, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  badge: { backgroundColor: "#f59e0b", borderRadius: 10, paddingHorizontal: 7, paddingVertical: 2 },
  badgeT: { color: "#fff", fontWeight: "800", fontSize: 12 },
  heroSur: { color: "#bcd0ff", fontSize: 13, fontWeight: "800", textTransform: "uppercase", letterSpacing: 0.6 },
  heroT: { color: C.blanc, fontSize: 22, fontWeight: "800", marginTop: 4, lineHeight: 27 },
  heroS: { color: "#dbe6ff", fontSize: 15, marginTop: 6, lineHeight: 21 },
  heroOk: { color: "#c9f2da", fontSize: 13, fontWeight: "700", marginTop: 10 },
  mini: { width: 104, height: 147, borderRadius: 8, overflow: "hidden", backgroundColor: "#fff" },
  liste: { backgroundColor: C.carte, borderRadius: 20, marginTop: 12, overflow: "hidden", ...ombre() },
  ligne: { flexDirection: "row", alignItems: "center", gap: 14, paddingVertical: 14, paddingHorizontal: 16, minHeight: 68 },
  ligneT: { fontSize: 17, fontWeight: "700", color: C.encre },
  ligneS: { fontSize: 14, color: C.encre2, marginTop: 2 },
  sep: { height: StyleSheet.hairlineWidth, backgroundColor: C.trait, marginLeft: 72 },
  pastille: { width: 10, height: 10, borderRadius: 5, backgroundColor: "#f59e0b" },
  avatar: { width: 38, height: 38, borderRadius: 19, backgroundColor: C.bleuFond, alignItems: "center", justifyContent: "center" },
  connexion: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 12, minHeight: 38, paddingVertical: 6, borderRadius: 19, backgroundColor: C.bleuPale },
  tuile: { flex: 1, backgroundColor: C.carte, borderRadius: 20, padding: 16, minHeight: 148, ...ombre() },
  icone: { width: 42, height: 42, borderRadius: 12, backgroundColor: C.bleuPale, alignItems: "center", justifyContent: "center" },
  suivi: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: C.carte, borderRadius: 18, padding: 14, marginTop: 12, ...ombre() },
  tuileT: { fontSize: 16.5, fontWeight: "800", color: C.encre, marginTop: 14, lineHeight: 21 },
  tuileS: { fontSize: 13.5, color: C.encre2, marginTop: 3, lineHeight: 18 },
  site: { backgroundColor: C.bleuPale, borderRadius: 18, padding: 16, marginTop: 14 },
  siteT: { fontSize: 16, fontWeight: "800", color: C.encre },
  siteS: { fontSize: 14, color: C.encre2, marginTop: 4, lineHeight: 20 },
  siteL: { fontSize: 14, fontWeight: "800", color: "#1f4fd8", marginTop: 8 },
  rec: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: "#10213f", borderRadius: 18, padding: 16, marginTop: 12 },
  recI: { width: 42, height: 42, borderRadius: 12, backgroundColor: "rgba(255,255,255,0.14)", alignItems: "center", justifyContent: "center" },
  recT: { fontSize: 16, fontWeight: "800", color: "#ffffff" },
  recS: { fontSize: 13.5, color: "#dce3f0", marginTop: 2, lineHeight: 19 },
  recL: { fontSize: 26, color: "#ffffff", fontWeight: "300" },
});
let st = fabrique_st();
surTheme(() => { st = fabrique_st(); });

