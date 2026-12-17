// Accueil : son CV en grand (avec un aperçu dès qu'il est commencé), puis la lettre et la liste des CV et lettres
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
      Alert.alert("10 lettres maximum", "Supprimez une lettre dans « Mes CV et lettres » pour en écrire une nouvelle.", [{ text: "OK", style: "cancel" }, { text: "Mes CV et lettres", onPress: () => router.push("/compte") }]);
      return;
    }
    router.push("/lettre");
  }
  const u = useUtilisateur();
  const nbRelance = candidatures.use().filter(aRelancer).length;
  const nbCV = carnetCV.use().length;
  // Nouveau CV depuis l'accueil (16 déc 2026) : 10 au maximum, il reprend le modèle, la couleur, la photo et les coordonnées.
  async function nouveauCV() {
    if (carnetCV.liste().length >= CV_MAX) { Alert.alert("10 CV maximum", "Supprimez un CV dans « Mes CV et lettres » pour en créer un nouveau."); return; }
    await carnetCV.nouveau(); router.push("/cv");
  }
  const commence = cvCommence(cv);
  const html = useMemo(() => (commence ? cvHtml(cv, "apercu") : ""), [cv, commence]);
  return (
    <ScrollView style={{ backgroundColor: C.fond }} contentContainerStyle={{ padding: 20, paddingTop: ins.top + 18, paddingBottom: ins.bottom + 30 }}>
      <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 6 }}>
        <Image source={require("../../assets/logo-mark.png")} style={{ width: 70, height: 30, marginRight: 6 }} resizeMode="contain" accessibilityIgnoresInvertColors />
        <Text style={{ fontSize: 30, fontWeight: "900", color: C.logo1, flex: 1, marginRight: 8 }} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6} maxFontSizeMultiplier={1.2} accessibilityRole="header">CV<Text style={{ color: C.logo2 }}>Libre</Text></Text>
        <Pressable accessibilityRole="button" accessibilityLabel={u ? "Mon compte" : "Se connecter"} onPress={() => router.push("/connexion")} hitSlop={8}
          style={({ pressed }) => [u ? st.avatar : st.connexion, pressed && { opacity: 0.8 }]}>
          {u ? <Text maxFontSizeMultiplier={1.3} style={{ color: C.blanc, fontWeight: "800", fontSize: 17 }}>{(u.email || "?").charAt(0).toUpperCase()}</Text>
            : <><Icone nom="compte" taille={18} /><Text maxFontSizeMultiplier={1.2} numberOfLines={1} style={{ color: C.bleu, fontWeight: "700", fontSize: 15 }}>Connexion</Text></>}
        </Pressable>
      </View>
      <Text style={{ fontSize: 17, color: C.encre2, marginBottom: 22, lineHeight: 24 }}>Votre CV et votre lettre de motivation, gratuitement, sans inscription.</Text>

      <View style={st.hero}>
        {commence ? (
          <View style={{ flexDirection: "row", gap: 16 }}>
            <Pressable accessibilityRole="button" accessibilityLabel="Voir l'aperçu de mon CV" onPress={() => router.push("/apercu")} style={st.mini}>
              <WebView originWhitelist={["*"]} source={{ html }} scrollEnabled={false} pointerEvents="none" style={{ flex: 1, backgroundColor: "#fff" }} />
            </Pressable>
            <View style={{ flex: 1, justifyContent: "center" }}>
              <Text style={st.heroSur}>{nbCV > 1 ? "Mon dernier CV" : "Mon CV"}</Text>
              <Text style={st.heroT} numberOfLines={2}>{cv.name.trim() || "Mon CV"}</Text>
              {cv.title.trim() ? <Text style={st.heroS} numberOfLines={2}>{cv.title.trim()}</Text> : null}
            </View>
          </View>
        ) : (
          <View>
            <Text style={st.heroSur}>Commencer</Text>
            <Text style={st.heroT}>Créez votre CV en quelques minutes</Text>
            <Text style={st.heroS}>4 modèles, 16 couleurs, PDF gratuit sans filigrane, aucune mention CVLibre sur votre CV. Vous pouvez aussi importer votre ancien CV.</Text>
          </View>
        )}
        {commence ? (
          <View style={{ gap: 10, marginTop: 16 }}>
            <Bouton titre="Télécharger en PDF" onPress={() => router.push("/apercu")} style={{ backgroundColor: "#ffffff", borderColor: "#ffffff" }} type="contour" couleurTexte="#1f4fd8" />
            <Bouton titre="Modifier mon CV" onPress={() => router.push("/cv")} style={{ backgroundColor: "transparent", borderWidth: 2, borderColor: "rgba(255,255,255,0.7)" }} type="contour" couleurTexte={C.blanc} />
            <Bouton titre="+ Créer un nouveau CV" type="lien" couleurTexte={C.blanc} onPress={nouveauCV} style={{ alignSelf: "center" }} />
          </View>
        ) : <Bouton titre="Créer mon CV" onPress={() => router.push("/cv")} style={{ marginTop: 16, backgroundColor: "#ffffff", borderColor: "#ffffff" }} type="contour" couleurTexte="#1f4fd8" />}
      </View>

      <View style={st.liste}>
        <Ligne icone="offres" titre="Offres d'emploi" texte="Un emploi près de chez vous" onPress={() => interstitiel(() => router.push("/offres"))} />
        <View style={st.sep} />
        <Ligne icone="lettre" titre="Lettre de motivation" texte={lettreCommencee(lettre) ? "Reprendre ma lettre" : "Avec l'aide de l'IA si vous voulez"} onPress={() => interstitiel(allerLettre)} />
        <View style={st.sep} />
        <Ligne icone="candidatures" titre="Mes candidatures" texte={nbRelance ? `${nbRelance} à relancer aujourd'hui` : "Un rappel le jour où relancer"} alerte={nbRelance > 0} onPress={() => interstitiel(() => router.push("/candidatures"))} />
        <View style={st.sep} />
        <Ligne icone="dossier" titre="Mes CV et lettres" texte="Gardés sur ce téléphone" onPress={() => router.push("/compte")} />
      </View>

      <Contact style={{ marginTop: 10 }} />
    </ScrollView>
  );
}

const ombre = () => ({ shadowColor: C.ombre, shadowOpacity: 0.08, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 3 });
const fabrique_st = () => StyleSheet.create({
  hero: { backgroundColor: C.bleuFond, borderRadius: 20, padding: 18, ...ombre() },
  heroSur: { color: "#bcd0ff", fontSize: 13, fontWeight: "800", textTransform: "uppercase", letterSpacing: 0.6 },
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

