// Accueil : son CV en grand (avec un aperçu dès qu'il est commencé), puis la lettre et la liste des CV et lettres
import { L, EN, PAYS, PAGE } from "../lib/i18n";
import { router } from "expo-router";
import { useMemo } from "react";
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View, useColorScheme } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import Svg, { Path } from "react-native-svg";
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
};
function Icone({ nom, couleur = C.bleu, taille = 22 }: { nom: string; couleur?: string; taille?: number }) {
  return <Svg width={taille} height={taille} viewBox="0 0 24 24" fill="none"><Path d={ICONES[nom]} stroke={couleur} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></Svg>;
}
// 18 déc 2026 (Jeremy) : l'accueil suit le parcours en 4 étapes (CV, lettre, postuler, suivi), comme cvlibre.com.
function Etape({ n, fait, actif, titre, texte, onPress, alerte }: { n: number; fait: boolean; actif: boolean; titre: string; texte: string; onPress: () => void; alerte?: boolean }) {
  const sur = fait ? L(`Étape ${n} · Fait`, `Step ${n} · Done`) : actif ? L(`Étape ${n} · À faire maintenant`, `Step ${n} · Do this now`) : L(`Étape ${n}`, `Step ${n}`);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={sur + ". " + titre + ". " + texte} onPress={onPress} style={({ pressed }) => [st.ligne, pressed && { backgroundColor: C.appui }]}>
      <View style={[st.icone, fait && { backgroundColor: "#e6f4ec" }, actif && !fait && { backgroundColor: C.bleuFond }]}>
        {fait ? <Svg width={22} height={22} viewBox="0 0 24 24" fill="none"><Path d="M5 12l5 5L20 7" stroke={C.vert} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" /></Svg>
          : <Text maxFontSizeMultiplier={1.2} style={{ fontSize: 18, fontWeight: "800", color: actif ? C.blanc : C.bleu }}>{n}</Text>}
      </View>
      <View style={{ flex: 1 }}>
        <Text maxFontSizeMultiplier={1.3} style={{ fontSize: 13, fontWeight: "700", color: fait ? C.vert : C.bleu }}>{sur}</Text>
        <Text style={st.ligneT}>{titre}</Text>
        <Text style={[st.ligneS, alerte && { color: C.alerte, fontWeight: "700" }]} numberOfLines={1}>{texte}</Text>
      </View>
      {alerte ? <View style={st.pastille} /> : null}
      <Svg width={18} height={18} viewBox="0 0 24 24" fill="none"><Path d="M9 6l6 6-6 6" stroke={C.chevron} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" /></Svg>
    </Pressable>
  );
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
  const cands = candidatures.use();
  const relances = cands.filter(aRelancer);
  const nbRelance = relances.length;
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
      <Text style={{ fontSize: 17, color: C.encre2, marginBottom: 22, lineHeight: 24 }}>{L("Trouvez un emploi en 4 étapes, gratuitement, sans inscription.", "Find a job in 4 steps, free, no sign-up.")}</Text>

      {(() => {
        const e1 = commence, e2 = lettreCommencee(lettre), e3 = cands.length > 0, e4 = cands.some((x) => x.st !== "envoyee");
        const nb = [e1, e2, e3, e4].filter(Boolean).length;
        const actif = !e1 ? 1 : !e2 ? 2 : !e3 ? 3 : 4;
        const barre = (
          <View style={{ flexDirection: "row", gap: 6, marginTop: 12 }}>
            {[e1, e2, e3, e4].map((f, i) => <View key={i} style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: f ? "#ffffff" : "rgba(255,255,255,0.3)" }} />)}
          </View>
        );
        let carte;
        if (!e1) carte = (
          <View style={st.hero}>
            <Text style={st.heroSur}>{L("Bienvenue sur CVLibre", "Welcome to CVLibre")}</Text>
            <Text style={st.heroT}>{L("Commencez par votre CV, il ne faut que 10 minutes", "Start with your resume, it only takes 10 minutes")}</Text>
            {barre}
            <Bouton titre={L("Créer mon CV", "Build my resume")} onPress={() => router.push("/cv")} style={{ marginTop: 16, backgroundColor: "#ffffff", borderColor: "#ffffff" }} type="contour" couleurTexte="#1f4fd8" />
            <Bouton titre={L("J'ai déjà un CV : l'importer", "I have a resume: import it")} onPress={() => router.push("/cv")} style={{ marginTop: 10, backgroundColor: "transparent", borderWidth: 2, borderColor: "rgba(255,255,255,0.7)" }} type="contour" couleurTexte={C.blanc} />
          </View>
        );
        else {
          const r = relances[0];
          const [t, s2, bt, go] = r ? [L(`Relancez ${r.co}`, `Follow up with ${r.co}`), r.job, L("Relancer maintenant", "Follow up now"), () => router.push("/candidatures")]
            : !e2 ? [L("Écrivez votre lettre de motivation", "Write your cover letter"), L("Vos coordonnées sont reprises de votre CV.", "Your details are taken from your resume."), L("Écrire ma lettre", "Write my letter"), () => interstitiel(allerLettre)]
            : [L("Trouvez une offre et postulez", "Find a job and apply"), L("Des offres près de chez vous, avec votre CV et votre lettre.", "Jobs near you, with your resume and letter."), L("Voir les offres", "See jobs"), () => interstitiel(() => router.push("/offres"))];
          carte = (
            <View style={st.hero}>
              <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                <Text style={st.heroSur}>{L("Votre progression", "Your progress")}</Text>
                <Text maxFontSizeMultiplier={1.3} style={{ color: C.blanc, fontWeight: "800", fontSize: 14 }}>{L(`${nb} étapes sur 4`, `${nb} of 4 steps`)}</Text>
              </View>
              {barre}
              <View style={{ flexDirection: "row", gap: 14, marginTop: 16 }}>
                <Pressable accessibilityRole="button" accessibilityLabel={L("Voir l'aperçu de mon CV", "See my resume preview")} onPress={() => router.push("/apercu")} style={st.mini}>
                  <WebView originWhitelist={["*"]} source={{ html }} scrollEnabled={false} pointerEvents="none" style={{ flex: 1, backgroundColor: "#fff" }} />
                </Pressable>
                <View style={{ flex: 1, justifyContent: "center" }}>
                  <Text style={st.heroT} numberOfLines={3}>{t}</Text>
                  <Text style={st.heroS} numberOfLines={3}>{s2}</Text>
                </View>
              </View>
              <Bouton titre={bt} onPress={go} style={{ marginTop: 16, backgroundColor: "#ffffff", borderColor: "#ffffff" }} type="contour" couleurTexte="#1f4fd8" />
              <Bouton titre={L("Télécharger mon CV en PDF", "Download my resume")} type="lien" couleurTexte={C.blanc} onPress={() => router.push("/apercu")} style={{ alignSelf: "center", marginTop: 4 }} />
            </View>
          );
        }
        return (
          <>
            {carte}
            <View style={st.liste}>
              <Etape n={1} fait={e1} actif={actif === 1} titre={L("Mon CV", "My resume")} texte={e1 ? (cv.title.trim() || cv.name.trim() || L("Modifier mon CV", "Edit my resume")) : L("Modèle, couleur, PDF ou Word", "Template, color, PDF or Word")} onPress={() => router.push("/cv")} />
              <View style={st.sep} />
              <Etape n={2} fait={e2} actif={actif === 2} titre={L("Ma lettre de motivation", "My cover letter")} texte={e2 ? L("Reprendre ma lettre", "Continue my letter") : L("Seul ou avec l'aide de l'IA", "On your own or with AI help")} onPress={() => interstitiel(allerLettre)} />
              <View style={st.sep} />
              <Etape n={3} fait={e3} actif={actif === 3} titre={L("Postuler", "Apply")} texte={L("Des offres près de chez vous", "Jobs near you")} onPress={() => interstitiel(() => router.push("/offres"))} />
              <View style={st.sep} />
              <Etape n={4} fait={e4} actif={actif === 4} titre={L("Mes candidatures", "My applications")} alerte={nbRelance > 0}
                texte={nbRelance ? L(`${cands.length} envoyée${cands.length > 1 ? "s" : ""} · ${nbRelance} à relancer`, `${cands.length} sent · ${nbRelance} to follow up`) : cands.length ? L(`${cands.length} envoyée${cands.length > 1 ? "s" : ""}`, `${cands.length} sent`) : L("Un rappel le jour où relancer", "A reminder on the day to follow up")}
                onPress={() => interstitiel(() => router.push("/candidatures"))} />
            </View>
            <View style={st.liste}>
              <Ligne icone="dossier" titre={L("Mes CV et lettres", "My resumes and letters")} texte={nbCV > 1 ? L(`${nbCV} CV · Créer un nouveau CV`, `${nbCV} resumes · Create a new one`) : L("Gardés sur ce téléphone", "Saved on this phone")} onPress={() => router.push("/compte")} />
            </View>
          </>
        );
      })()}

      <Contact style={{ marginTop: 10 }} />
    </ScrollView>
  );
}

const ombre = () => ({ shadowColor: C.ombre, shadowOpacity: 0.08, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 3 });
const fabrique_st = () => StyleSheet.create({
  hero: { backgroundColor: C.bleuFond, borderRadius: 20, padding: 18, ...ombre() },
  heroSur: { color: "#bcd0ff", fontSize: 15, fontWeight: "700" },
  heroT: { color: C.blanc, fontSize: 22, fontWeight: "800", marginTop: 4, lineHeight: 27 },
  heroS: { color: "#dbe6ff", fontSize: 15, marginTop: 6, lineHeight: 21 },
  heroOk: { color: "#c9f2da", fontSize: 13, fontWeight: "700", marginTop: 10 },
  mini: { width: 104, height: 147, borderRadius: 8, overflow: "hidden", backgroundColor: "#fff" },
  liste: { backgroundColor: C.carte, borderRadius: 20, marginTop: 14, overflow: "hidden", ...ombre() },
  ligne: { flexDirection: "row", alignItems: "center", gap: 14, paddingVertical: 14, paddingHorizontal: 16, minHeight: 68 },
  ligneT: { fontSize: 17, fontWeight: "700", color: C.encre },
  ligneS: { fontSize: 14, color: C.encre2, marginTop: 2 },
  sep: { height: StyleSheet.hairlineWidth, backgroundColor: C.trait, marginLeft: 72 },
  pastille: { width: 10, height: 10, borderRadius: 5, backgroundColor: "#f59e0b" },
  avatar: { width: 38, height: 38, borderRadius: 19, backgroundColor: C.bleuFond, alignItems: "center", justifyContent: "center" },
  connexion: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 12, minHeight: 38, paddingVertical: 6, borderRadius: 19, backgroundColor: C.bleuPale },
  tuile: { flex: 1, backgroundColor: C.carte, borderRadius: 18, padding: 14, minHeight: 150, ...ombre() },
  icone: { width: 42, height: 42, borderRadius: 12, backgroundColor: C.bleuPale, alignItems: "center", justifyContent: "center" },
  suivi: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: C.carte, borderRadius: 18, padding: 14, marginTop: 12, ...ombre() },
  tuileT: { fontSize: 16, fontWeight: "800", color: C.encre },
  tuileS: { fontSize: 13, color: C.encre2, marginTop: 4, lineHeight: 18 },
});
let st = fabrique_st();
surTheme(() => { st = fabrique_st(); });

