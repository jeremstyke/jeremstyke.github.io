// Une partie : la règle, le jeu, puis « Raté » (on rejoue d'une touche) ou « Réussi » (on défie ses amis).
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Animated, Platform, Pressable, Share, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { jeu } from "../../jeux/liste";
import { L } from "../../lib/i18n";
import { ajouterEssai, ajouterReussite, useScores } from "../../lib/scores";
import { C, COULEUR_JEU, F } from "../../lib/theme";
import { Bouton3D } from "../../lib/ui";

type Etat = "regle" | "jeu" | "rate" | "gagne";
const vibre = (t: Haptics.NotificationFeedbackType) => { if (Platform.OS !== "web") Haptics.notificationAsync(t).catch(() => {}); };

function Secousse({ children, cle }: { children: React.ReactNode; cle: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    v.setValue(0);
    Animated.sequence([10, -10, 7, -7, 3, 0].map((x) => Animated.timing(v, { toValue: x, duration: 45, useNativeDriver: Platform.OS !== "web" }))).start();
  }, [cle]);
  return <Animated.View style={{ transform: [{ translateX: v }] }}>{children}</Animated.View>;
}

export default function Partie() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const j = jeu(String(id));
  const ins = useSafeAreaInsets();
  const score = useScores();
  const [etat, setEtat] = useState<Etat>("regle");
  const [essai, setEssai] = useState(0);
  const [raison, setRaison] = useState("");
  if (!j) return null;
  const s = score(j.id);
  const [fond, socle, txt] = COULEUR_JEU[j.id];

  function lancer() { setEssai((n) => n + 1); ajouterEssai(j!.id); setEtat("jeu"); }
  function perdu(r?: string) { setRaison(r || ""); setEtat("rate"); vibre(Haptics.NotificationFeedbackType.Error); }
  function gagne() { ajouterReussite(j!.id); setEtat("gagne"); vibre(Haptics.NotificationFeedbackType.Success); }
  function partager() {
    const n = score(j!.id).essais;
    Share.share({ message: L(`J'ai réussi « ${j!.titre} » dans Impossible après ${n} essai${n > 1 ? "s" : ""} 😤 Tu fais mieux ?`, `I beat "${j!.titre}" in Impossible after ${n} ${n > 1 ? "tries" : "try"} 😤 Can you do better?`) }).catch(() => {});
  }

  const Jeu = j.Composant;
  return (
    <View style={{ flex: 1, backgroundColor: C.fond, paddingTop: ins.top, paddingBottom: ins.bottom }}>
      <View style={{ flexDirection: "row", alignItems: "center", paddingHorizontal: 12, height: 56, gap: 10 }}>
        <Pressable accessibilityRole="button" accessibilityLabel={L("Retour", "Back")} onPress={() => router.back()} hitSlop={8}
          style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: C.carte, alignItems: "center", justifyContent: "center" }}>
          <Text style={{ fontFamily: F.titre, fontSize: 24, color: C.texte, marginTop: -2 }}>‹</Text>
        </Pressable>
        <View style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: 8 }}>
          <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: fond }} />
          <Text style={{ fontFamily: F.titre, fontSize: 20, color: C.texte }} numberOfLines={1}>{j.titre}</Text>
        </View>
        <View style={{ backgroundColor: C.carte, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 6 }}>
          <Text style={{ fontFamily: F.gras, fontSize: 13, color: C.texte2 }}>{L("ESSAI", "TRY")} <Text style={{ color: C.texte }}>{s.essais}</Text></Text>
        </View>
      </View>

      <View style={{ flex: 1 }}>
        {etat === "jeu" ? <Jeu key={essai} onWin={gagne} onLose={perdu} /> : null}

        {etat === "regle" ? (
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 24 }}>
            <View style={{ width: "100%", borderRadius: 28, backgroundColor: socle, paddingBottom: 8 }}>
              <View style={{ borderRadius: 28, backgroundColor: fond, padding: 26, alignItems: "center", gap: 14 }}>
                <View style={{ width: 92, height: 92, borderRadius: 28, backgroundColor: "rgba(255,255,255,0.45)", alignItems: "center", justifyContent: "center" }}><Text style={{ fontSize: 50 }}>{j.icone}</Text></View>
                <Text style={{ fontFamily: F.titre, fontSize: 30, color: txt, textAlign: "center" }}>{j.titre}</Text>
                <Text style={{ fontFamily: F.texte, fontSize: 18, color: txt, textAlign: "center", lineHeight: 25, opacity: 0.85 }}>{j.regle}</Text>
              </View>
            </View>
            <Bouton3D titre={L("C'est parti", "Let's go")} onPress={lancer} style={{ marginTop: 30, alignSelf: "stretch" }} taille={26} />
            {s.essais ? <Text style={{ fontFamily: F.texte, fontSize: 15, color: C.texte2, marginTop: 16 }}>{L(`Déjà ${s.essais} essai${s.essais > 1 ? "s" : ""}`, `Already ${s.essais} ${s.essais > 1 ? "tries" : "try"}`)}</Text> : null}
          </View>
        ) : null}

        {etat === "rate" ? (
          <Pressable accessibilityRole="button" accessibilityLabel={L("Réessayer", "Try again")} onPress={lancer} style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 24 }}>
            <Secousse cle={s.essais}>
              <Text style={{ fontFamily: F.titre, fontSize: 84, color: C.corail, transform: [{ rotate: "-4deg" }], textShadowColor: C.corailFonce, textShadowOffset: { width: 5, height: 5 }, textShadowRadius: 0 }}>{L("RATÉ", "FAIL")}</Text>
            </Secousse>
            {raison ? <Text style={{ fontFamily: F.gras, fontSize: 20, color: C.texte, textAlign: "center", marginTop: 14 }}>{raison}</Text> : null}
            <View style={{ flexDirection: "row", alignItems: "baseline", gap: 8, marginTop: 22, backgroundColor: C.carte, borderRadius: 18, paddingHorizontal: 18, paddingVertical: 10 }}>
              <Text style={{ fontFamily: F.titre, fontSize: 34, color: C.jaune }}>{s.essais}</Text>
              <Text style={{ fontFamily: F.texte, fontSize: 16, color: C.texte2 }}>{L(s.essais > 1 ? "essais" : "essai", s.essais > 1 ? "tries" : "try")}</Text>
            </View>
            <View style={{ marginTop: 40, alignSelf: "stretch", borderRadius: 20, backgroundColor: C.jauneFonce, paddingBottom: 6 }}>
              <View style={{ borderRadius: 20, backgroundColor: C.jaune, minHeight: 64, alignItems: "center", justifyContent: "center" }}>
                <Text style={{ fontFamily: F.titre, fontSize: 26, color: C.noir }}>{L("Encore !", "Again!")}</Text>
              </View>
            </View>
            <Text style={{ fontFamily: F.texte, fontSize: 14, color: C.texte2, marginTop: 12 }}>{L("Touchez n'importe où", "Tap anywhere")}</Text>
          </Pressable>
        ) : null}

        {etat === "gagne" ? (
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 24 }}>
            <Text style={{ fontSize: 70 }}>🏆</Text>
            <Text style={{ fontFamily: F.titre, fontSize: 62, color: C.vert, transform: [{ rotate: "-3deg" }], textShadowColor: C.vertFonce, textShadowOffset: { width: 4, height: 4 }, textShadowRadius: 0, textAlign: "center" }}>{L("RÉUSSI !", "YOU DID IT!")}</Text>
            <Text style={{ fontFamily: F.gras, fontSize: 20, color: C.texte, textAlign: "center", marginTop: 12 }}>{L(`En ${s.essais} essai${s.essais > 1 ? "s" : ""}.`, `In ${s.essais} ${s.essais > 1 ? "tries" : "try"}.`)}</Text>
            <Bouton3D titre={L("Défier mes amis", "Challenge my friends")} onPress={partager} style={{ marginTop: 34, alignSelf: "stretch" }} />
            <Bouton3D titre={L("Autres jeux", "Other games")} onPress={() => router.back()} couleur={C.carte2} socle={C.carte} texte={C.texte} style={{ marginTop: 14, alignSelf: "stretch" }} taille={20} />
          </View>
        ) : null}
      </View>
    </View>
  );
}
