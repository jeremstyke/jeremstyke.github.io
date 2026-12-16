// Accueil : son CV en grand (avec un aperçu dès qu'il est commencé), puis la lettre et la liste des CV et lettres
import { router } from "expo-router";
import { useMemo } from "react";
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import { cvHtml } from "../lib/cvhtml";
import { cvStore, lettreStore } from "../lib/store";
import { carnetLettres, cvCommence, lettreCommencee, LETTRES_MAX } from "../lib/lettres";
import { C } from "../lib/theme";
import { Aide, Bouton, Contact } from "../lib/ui";
import { aRelancer, candidatures } from "../lib/candidatures";
import { useUtilisateur } from "../lib/compte";

function Tuile({ icone, titre, texte, onPress }: { icone: string; titre: string; texte: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [st.tuile, pressed && { opacity: 0.85 }]}>
      <View style={st.icone}><Text style={{ fontSize: 22 }}>{icone}</Text></View>
      <Text style={st.tuileT}>{titre}</Text>
      <Text style={st.tuileS} numberOfLines={3}>{texte}</Text>
    </Pressable>
  );
}

export default function Accueil() {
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
  const commence = cvCommence(cv);
  const html = useMemo(() => (commence ? cvHtml(cv, "apercu") : ""), [cv, commence]);
  return (
    <ScrollView style={{ backgroundColor: C.fond }} contentContainerStyle={{ padding: 20, paddingTop: ins.top + 18, paddingBottom: ins.bottom + 30 }}>
      <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 6 }}>
        <Image source={require("../../assets/logo-mark.png")} style={{ width: 84, height: 36, marginRight: 8 }} resizeMode="contain" accessibilityIgnoresInvertColors />
        <Text style={{ fontSize: 30, fontWeight: "900", color: "#0b1f5c" }} accessibilityRole="header">CV<Text style={{ color: "#0a6cf0" }}>Libre</Text></Text>
      </View>
      <Text style={{ fontSize: 17, color: C.encre2, marginBottom: 22, lineHeight: 24 }}>Votre CV et votre lettre de motivation, gratuitement, sans inscription.</Text>

      <View style={st.hero}>
        {commence ? (
          <View style={{ flexDirection: "row", gap: 16 }}>
            <Pressable accessibilityRole="button" accessibilityLabel="Voir l'aperçu de mon CV" onPress={() => router.push("/apercu")} style={st.mini}>
              <WebView originWhitelist={["*"]} source={{ html }} scrollEnabled={false} pointerEvents="none" style={{ flex: 1, backgroundColor: "#fff" }} />
            </Pressable>
            <View style={{ flex: 1, justifyContent: "center" }}>
              <Text style={st.heroSur}>Mon CV 1/1</Text>
              <Text style={st.heroT} numberOfLines={2}>{cv.name.trim() || "Mon CV"}</Text>
              {cv.title.trim() ? <Text style={st.heroS} numberOfLines={2}>{cv.title.trim()}</Text> : null}
            </View>
          </View>
        ) : (
          <View>
            <Text style={st.heroSur}>Commencer</Text>
            <Text style={st.heroT}>Créez votre CV en quelques minutes</Text>
            <Text style={st.heroS}>4 modèles, PDF gratuit sans filigrane, aucune mention CVLibre sur votre CV. Vous pouvez aussi importer votre ancien CV.</Text>
          </View>
        )}
        {commence ? (
          <View style={{ gap: 10, marginTop: 16 }}>
            <Bouton titre="Télécharger en PDF" onPress={() => router.push("/apercu")} style={{ backgroundColor: C.blanc }} type="contour" />
            <Bouton titre="Modifier mon CV" onPress={() => router.push("/cv")} style={{ backgroundColor: "transparent", borderWidth: 2, borderColor: "rgba(255,255,255,0.7)" }} type="contour" couleurTexte={C.blanc} />
          </View>
        ) : <Bouton titre="Créer mon CV" onPress={() => router.push("/cv")} style={{ marginTop: 16, backgroundColor: C.blanc }} type="contour" />}
      </View>

      <View style={{ flexDirection: "row", gap: 12, marginTop: 14 }}>
        <Tuile icone="✍️" titre="Lettre de motivation" texte={lettreCommencee(lettre) ? "Reprendre ma lettre" : "Écrire ma lettre, avec l'aide de l'IA si vous voulez"} onPress={allerLettre} />
        <Tuile icone="📁" titre="Mes CV et lettres" texte="Tous vos CV et vos lettres, sur ce téléphone" onPress={() => router.push("/compte")} />
      </View>

      <Pressable accessibilityRole="button" onPress={() => router.push("/candidatures")} style={({ pressed }) => [st.suivi, pressed && { opacity: 0.85 }]}>
        <View style={st.icone}><Text style={{ fontSize: 22 }}>📋</Text></View>
        <View style={{ flex: 1 }}>
          <Text style={st.tuileT}>Mes candidatures</Text>
          <Text style={st.tuileS}>{nbRelance ? `🔔 ${nbRelance} à relancer aujourd'hui` : "Où j'ai postulé, et un rappel le jour où relancer"}</Text>
        </View>
        <Text style={{ fontSize: 24, color: C.bleu, fontWeight: "700" }}>›</Text>
      </Pressable>

      <Pressable accessibilityRole="button" onPress={() => router.push("/connexion")} style={{ alignItems: "center", paddingTop: 16 }}>
        <Text style={{ fontSize: 15, color: C.bleu, fontWeight: "700", textDecorationLine: "underline" }}>{u ? "Mon compte (" + (u.email || "") + ")" : "Me connecter (facultatif)"}</Text>
      </Pressable>
      <Contact style={{ marginTop: 4 }} />
    </ScrollView>
  );
}

const ombre = { shadowColor: "#0b1f5c", shadowOpacity: 0.08, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 3 };
const st = StyleSheet.create({
  hero: { backgroundColor: C.bleu, borderRadius: 20, padding: 18, ...ombre },
  heroSur: { color: "#bcd0ff", fontSize: 13, fontWeight: "800", textTransform: "uppercase", letterSpacing: 0.6 },
  heroT: { color: C.blanc, fontSize: 22, fontWeight: "800", marginTop: 4, lineHeight: 27 },
  heroS: { color: "#dbe6ff", fontSize: 15, marginTop: 6, lineHeight: 21 },
  heroOk: { color: "#c9f2da", fontSize: 13, fontWeight: "700", marginTop: 10 },
  mini: { width: 104, height: 147, borderRadius: 8, overflow: "hidden", backgroundColor: "#fff" },
  tuile: { flex: 1, backgroundColor: C.blanc, borderRadius: 18, padding: 14, minHeight: 150, ...ombre },
  icone: { width: 42, height: 42, borderRadius: 12, backgroundColor: C.bleuPale, alignItems: "center", justifyContent: "center", marginBottom: 10 },
  suivi: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: C.blanc, borderRadius: 18, padding: 14, marginTop: 12, ...ombre },
  tuileT: { fontSize: 16, fontWeight: "800", color: C.encre },
  tuileS: { fontSize: 13, color: C.encre2, marginTop: 4, lineHeight: 18 },
});
