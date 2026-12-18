// 9. Le rythme parfait : 4 battements montrés (0,6 s), puis le battement disparaît et il faut continuer seul.
// 16 coups à moins de 90 ms du bon moment, sinon c'est perdu.
import * as Haptics from "expo-haptics";
import { useRef, useState } from "react";
import { Platform, Text, View } from "react-native";
import { useBoucle } from "../lib/boucle";
import { L } from "../lib/i18n";
import { C, F } from "../lib/theme";
import type { JeuProps } from "./liste";

const BPM = 0.6, MODELE = 4, OBJECTIF = 16, MARGE = 0.09;
export default function Rythme({ onWin, onLose }: JeuProps) {
  const [debut, setDebut] = useState(0);
  const [pulse, setPulse] = useState(0);
  const [n, setN] = useState(0);
  const fini = useRef(false), dernier = useRef(-1);

  useBoucle(() => {
    if (fini.current || !debut) return;
    const t = (Date.now() - debut) / 1000;
    const k = Math.floor(t / BPM);
    if (k < MODELE && k !== dernier.current) {
      dernier.current = k;
      if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
    }
    setPulse(k < MODELE ? Math.max(0, 1 - (t - k * BPM) / 0.25) : 0);
    // coup attendu manqué
    const attendu = (MODELE + n) * BPM;
    if (t > attendu + MARGE) { fini.current = true; onLose(L(`Coup ${n + 1} oublié`, `Missed beat ${n + 1}`)); }
  }, debut > 0);

  function frappe() {
    if (fini.current) return;
    if (!debut) { setDebut(Date.now()); return; }
    const t = (Date.now() - debut) / 1000;
    if (t < MODELE * BPM - MARGE) return; // pendant le modèle, on écoute
    const attendu = (MODELE + n) * BPM;
    const ecart = t - attendu;
    if (Math.abs(ecart) > MARGE) { fini.current = true; onLose(L(`Coup ${n + 1} : ${Math.round(Math.abs(ecart) * 1000)} ms ${ecart < 0 ? "trop tôt" : "trop tard"}`, `Beat ${n + 1}: ${Math.round(Math.abs(ecart) * 1000)} ms too ${ecart < 0 ? "early" : "late"}`)); return; }
    const m = n + 1; setN(m);
    if (m >= OBJECTIF) { fini.current = true; onWin(); }
  }
  const taille = 150 + pulse * 50;
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 30 }} onStartShouldSetResponder={() => true} onResponderGrant={frappe}>
      <Text style={{ color: C.texte2, fontSize: 22, fontFamily: F.titre }}>{debut ? `${n} / ${OBJECTIF}` : L("Touchez pour lancer le battement", "Tap to start the beat")}</Text>
      <View style={{ width: 200, height: 200, alignItems: "center", justifyContent: "center" }}>
        <View style={{ width: taille, height: taille, borderRadius: taille / 2, backgroundColor: pulse > 0 ? C.jaune : C.carte2 }} />
      </View>
      <Text style={{ color: C.texte2, fontSize: 15, fontFamily: F.texte, textAlign: "center", paddingHorizontal: 30 }}>{debut && Date.now() - debut > MODELE * BPM * 1000 ? L("À vous, continuez le rythme", "Your turn, keep the beat") : L("Écoutez les 4 battements", "Watch the 4 beats")}</Text>
    </View>
  );
}
