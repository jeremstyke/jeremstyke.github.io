// 7. Lis bien : le mot dit une couleur et il est écrit dans une autre. Il faut toucher le bouton de la couleur de l'encre,
// pas celle du mot. Les boutons portent de faux noms et changent de place. 15 de suite, de moins en moins de temps.
import { useRef, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useBoucle } from "../lib/boucle";
import { L } from "../lib/i18n";
import { C, F } from "../lib/theme";
import type { JeuProps } from "./liste";

const COUL = [
  { nom: L("BLEU", "BLUE"), c: "#4cc9f0" }, { nom: L("ROUGE", "RED"), c: "#ff5a5f" },
  { nom: L("VERT", "GREEN"), c: "#3ddc84" }, { nom: L("JAUNE", "YELLOW"), c: "#ffd23f" },
];
const OBJECTIF = 15;
const melange = <T,>(a: T[]) => a.map((v) => [Math.random(), v] as const).sort((x, y) => x[0] - y[0]).map((x) => x[1]);

function tirage() {
  const cible = Math.floor(Math.random() * 4);
  let encre = Math.floor(Math.random() * 4); if (encre === cible) encre = (encre + 1) % 4;
  const ordre = melange([0, 1, 2, 3]);
  const noms = melange([0, 1, 2, 3]); // faux noms sur les boutons
  return { cible, encre, boutons: ordre.map((k, i) => ({ k, nom: COUL[noms[i]].nom })) };
}

export default function LisBien({ onWin, onLose }: JeuProps) {
  const [q, setQ] = useState(tirage);
  const [n, setN] = useState(0);
  const [reste, setReste] = useState(1);
  const fini = useRef(false), duree = useRef(2.2), t0 = useRef(0);

  useBoucle((dt) => {
    if (fini.current) return;
    t0.current += dt;
    const r = 1 - t0.current / duree.current;
    setReste(Math.max(0, r));
    if (r <= 0) { fini.current = true; onLose(L("Trop lent", "Too slow")); }
  });
  function choisir(k: number) {
    if (fini.current) return;
    if (k !== q.cible) { fini.current = true; onLose(L(`Il fallait ${COUL[q.cible].nom}`, `It was ${COUL[q.cible].nom}`)); return; }
    const m = n + 1; setN(m);
    if (m >= OBJECTIF) { fini.current = true; onWin(); return; }
    duree.current = Math.max(0.9, 2.2 - m * 0.09); t0.current = 0; setQ(tirage());
  }
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 24 }}>
      <Text style={{ color: C.texte2, fontSize: 22, fontFamily: F.titre }}>{n} / {OBJECTIF}</Text>
      <View style={{ width: 260, height: 8, borderRadius: 4, backgroundColor: C.carte2, overflow: "hidden" }}><View style={{ width: `${reste * 100}%`, height: 8, backgroundColor: C.jaune }} /></View>
      <Text style={{ fontSize: 52, fontFamily: F.titre, color: COUL[q.cible].c }}>{COUL[q.encre].nom}</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", width: 300, gap: 12, justifyContent: "center" }}>
        {q.boutons.map((b, i) => (
          <Pressable key={i} accessibilityRole="button" onPress={() => choisir(b.k)} style={{ width: 140, height: 76, borderRadius: 16, backgroundColor: COUL[b.k].c, borderBottomWidth: 6, borderBottomColor: "rgba(0,0,0,0.28)", alignItems: "center", justifyContent: "center" }}>
            <Text style={{ fontSize: 18, fontFamily: F.titre, color: C.noir }}>{b.nom}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
