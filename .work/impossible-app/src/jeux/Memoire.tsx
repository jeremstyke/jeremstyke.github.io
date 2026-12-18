// 6. Mémoire flash : 10 chiffres visibles 1 seconde, puis il faut les retaper dans l'ordre.
import { useEffect, useRef, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { L } from "../lib/i18n";
import { C, F } from "../lib/theme";
import type { JeuProps } from "./liste";

const N = 10;
export default function Memoire({ onWin, onLose }: JeuProps) {
  const code = useRef(Array.from({ length: N }, () => Math.floor(Math.random() * 10)).join("")).current;
  const [etat, setEtat] = useState<"pret" | "voir" | "taper">("pret");
  const [saisie, setSaisie] = useState("");
  const fini = useRef(false);
  useEffect(() => { if (etat !== "voir") return; const id = setTimeout(() => setEtat("taper"), 1000); return () => clearTimeout(id); }, [etat]);

  function chiffre(c: string) {
    if (fini.current || etat !== "taper") return;
    const s = saisie + c; setSaisie(s);
    if (code[s.length - 1] !== c) { fini.current = true; onLose(L(`C'était ${code}`, `It was ${code}`)); return; }
    if (s.length === N) { fini.current = true; onWin(); }
  }
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 28 }}>
      {etat === "pret" ? (
        <Pressable accessibilityRole="button" onPress={() => setEtat("voir")} style={{ backgroundColor: C.jaune, borderRadius: 18, borderBottomWidth: 6, borderBottomColor: C.jauneFonce, paddingHorizontal: 28, height: 64, justifyContent: "center" }}>
          <Text style={{ fontSize: 20, fontFamily: F.titre, color: C.noir }}>{L("Voir les chiffres", "Show the digits")}</Text>
        </Pressable>
      ) : (
        <Text style={{ fontSize: 34, fontFamily: F.titre, color: C.texte, letterSpacing: 4, fontVariant: ["tabular-nums"] }}>
          {etat === "voir" ? code : (saisie + "_".repeat(N - saisie.length))}
        </Text>
      )}
      {etat === "taper" ? (
        <View style={{ flexDirection: "row", flexWrap: "wrap", width: 300, gap: 10, justifyContent: "center" }}>
          {["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"].map((c) => (
            <Pressable key={c} accessibilityRole="button" onPress={() => chiffre(c)} style={{ width: 80, height: 60, borderRadius: 14, backgroundColor: C.carte2, borderBottomWidth: 5, borderBottomColor: "#26135a", alignItems: "center", justifyContent: "center" }}>
              <Text style={{ fontSize: 26, fontFamily: F.titre, color: C.texte }}>{c}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}
