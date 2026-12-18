// Une partie : la règle, le jeu, puis « Raté » (on rejoue d'une touche) ou « Réussi » (on partage).
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Platform, Pressable, Share, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { jeu } from "../../jeux/liste";
import { L } from "../../lib/i18n";
import { ajouterEssai, ajouterReussite, useScores } from "../../lib/scores";
import { C } from "../../lib/theme";

type Etat = "regle" | "jeu" | "rate" | "gagne";
const vibre = (t: Haptics.NotificationFeedbackType) => { if (Platform.OS !== "web") Haptics.notificationAsync(t).catch(() => {}); };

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

  function lancer() { setEssai((n) => n + 1); ajouterEssai(j!.id); setEtat("jeu"); }
  function perdu(r?: string) { setRaison(r || ""); setEtat("rate"); vibre(Haptics.NotificationFeedbackType.Error); }
  function gagne() { ajouterReussite(j!.id); setEtat("gagne"); vibre(Haptics.NotificationFeedbackType.Success); }
  function partager() {
    const n = score(j!.id).essais;
    const msg = L(`J'ai réussi « ${j!.titre} » dans Impossible après ${n} essai${n > 1 ? "s" : ""} 😤 Tu fais mieux ?`, `I beat "${j!.titre}" in Impossible after ${n} ${n > 1 ? "tries" : "try"} 😤 Can you do better?`);
    Share.share({ message: msg }).catch(() => {});
  }

  const Jeu = j.Composant;
  return (
    <View style={{ flex: 1, backgroundColor: C.fond, paddingTop: ins.top, paddingBottom: ins.bottom }}>
      <View style={{ flexDirection: "row", alignItems: "center", paddingHorizontal: 8, height: 52 }}>
        <Pressable accessibilityRole="button" accessibilityLabel={L("Retour", "Back")} onPress={() => router.back()} hitSlop={10} style={{ width: 44, height: 44, alignItems: "center", justifyContent: "center" }}>
          <Text style={{ fontSize: 26, color: C.texte, fontWeight: "700" }}>‹</Text>
        </Pressable>
        <Text style={{ flex: 1, fontSize: 18, fontWeight: "800", color: C.texte, textAlign: "center" }} numberOfLines={1}>{j.titre}</Text>
        <Text style={{ width: 70, textAlign: "right", paddingRight: 10, fontSize: 14, color: C.texte2, fontWeight: "700" }}>{L("Essai", "Try")} {s.essais}</Text>
      </View>

      <View style={{ flex: 1 }}>
        {etat === "jeu" ? <Jeu key={essai} onWin={gagne} onLose={perdu} /> : null}

        {etat === "regle" ? (
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 28, gap: 22 }}>
            <Text style={{ fontSize: 64 }}>{j.icone}</Text>
            <Text style={{ fontSize: 20, color: C.texte, textAlign: "center", lineHeight: 28, fontWeight: "600" }}>{j.regle}</Text>
            <Pressable accessibilityRole="button" onPress={lancer} style={{ backgroundColor: C.jaune, borderRadius: 18, height: 64, paddingHorizontal: 44, justifyContent: "center" }}>
              <Text style={{ fontSize: 22, fontWeight: "900", color: C.noir }}>{L("Commencer", "Start")}</Text>
            </Pressable>
          </View>
        ) : null}

        {etat === "rate" ? (
          <Pressable accessibilityRole="button" accessibilityLabel={L("Réessayer", "Try again")} onPress={lancer} style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 28, gap: 14 }}>
            <Text style={{ fontSize: 56, fontWeight: "900", color: C.corail }}>{L("RATÉ", "FAILED")}</Text>
            {raison ? <Text style={{ fontSize: 18, color: C.texte, textAlign: "center" }}>{raison}</Text> : null}
            <Text style={{ fontSize: 16, color: C.texte2 }}>{L(`Essai n°${s.essais}`, `Try #${s.essais}`)}</Text>
            <View style={{ marginTop: 26, backgroundColor: C.jaune, borderRadius: 18, height: 64, paddingHorizontal: 40, justifyContent: "center" }}>
              <Text style={{ fontSize: 22, fontWeight: "900", color: C.noir }}>{L("Touchez pour réessayer", "Tap to try again")}</Text>
            </View>
          </Pressable>
        ) : null}

        {etat === "gagne" ? (
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 28, gap: 14 }}>
            <Text style={{ fontSize: 56, fontWeight: "900", color: C.vert }}>{L("RÉUSSI !", "YOU DID IT!")}</Text>
            <Text style={{ fontSize: 18, color: C.texte, textAlign: "center" }}>{L(`Après ${s.essais} essai${s.essais > 1 ? "s" : ""}.`, `After ${s.essais} ${s.essais > 1 ? "tries" : "try"}.`)}</Text>
            <Pressable accessibilityRole="button" onPress={partager} style={{ marginTop: 20, backgroundColor: C.jaune, borderRadius: 18, height: 60, paddingHorizontal: 40, justifyContent: "center" }}>
              <Text style={{ fontSize: 20, fontWeight: "900", color: C.noir }}>{L("Défier mes amis", "Challenge my friends")}</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={() => router.back()} style={{ height: 50, justifyContent: "center" }}>
              <Text style={{ fontSize: 17, fontWeight: "700", color: C.texte2 }}>{L("Autres jeux", "Other games")}</Text>
            </Pressable>
          </View>
        ) : null}
      </View>
    </View>
  );
}
