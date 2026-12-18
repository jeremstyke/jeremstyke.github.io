// 2. 10 secondes pile : arrêter entre 9,95 et 10,05 s. L'affichage s'éteint après 3 secondes.
import { useRef, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useBoucle } from "../lib/boucle";
import { L } from "../lib/i18n";
import { C, F } from "../lib/theme";
import type { JeuProps } from "./liste";

export default function Chrono({ onWin, onLose }: JeuProps) {
  const [etat, setEtat] = useState<"pret" | "court" | "fin">("pret");
  const [t, setT] = useState(0);
  const debut = useRef(0);
  useBoucle(() => {
    const v = (Date.now() - debut.current) / 1000;
    setT(v);
    if (v > 15) { setEtat("fin"); onLose(L("Vous avez dépassé 15 secondes", "You went past 15 seconds")); }
  }, etat === "court");

  function appui() {
    if (etat === "pret") { debut.current = Date.now(); setT(0); setEtat("court"); return; }
    if (etat !== "court") return;
    const v = (Date.now() - debut.current) / 1000;
    setT(v); setEtat("fin");
    const ecart = Math.abs(v - 10);
    if (ecart <= 0.05) onWin();
    else onLose(L(`${v.toFixed(2).replace(".", ",")} s, il fallait 10,00`, `${v.toFixed(2)} s, it had to be 10.00`));
  }
  const visible = etat !== "court" || t < 3;
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 40 }}>
      <Text style={{ fontSize: 96, fontFamily: F.titre, color: visible ? C.texte : C.carte2, fontVariant: ["tabular-nums"] }}>
        {visible ? t.toFixed(2).replace(".", L(",", ".")) : "?,??"}
      </Text>
      <Pressable accessibilityRole="button" onPress={appui} style={{ width: 200, height: 200, borderRadius: 100, backgroundColor: etat === "court" ? C.corail : C.jaune, borderBottomWidth: 10, borderBottomColor: etat === "court" ? C.corailFonce : C.jauneFonce, alignItems: "center", justifyContent: "center" }}>
        <Text style={{ fontSize: 28, fontFamily: F.titre, color: C.noir }}>{etat === "court" ? L("STOP", "STOP") : L("GO", "GO")}</Text>
      </Pressable>
    </View>
  );
}
