// 4. Pas le rouge : toucher 25 ronds verts avant qu'ils disparaissent, jamais un rouge. De plus en plus vite.
import { useRef, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useBoucle, hasard } from "../lib/boucle";
import { L } from "../lib/i18n";
import { C, F } from "../lib/theme";
import type { JeuProps } from "./liste";

type Rond = { id: number; x: number; y: number; rouge: boolean; vie: number; max: number };
const OBJECTIF = 25, R = 34;

export default function PasLeRouge({ onWin, onLose }: JeuProps) {
  const [t, setT] = useState({ w: 0, h: 0 });
  const [ronds, setRonds] = useState<Rond[]>([]);
  const [n, setN] = useState(0);
  const attente = useRef(0.5), suivant = useRef(1), fini = useRef(false), nRef = useRef(0);

  useBoucle((dt) => {
    if (fini.current) return;
    const p = nRef.current / OBJECTIF;
    attente.current -= dt;
    setRonds((l) => {
      const out: Rond[] = [];
      for (const r of l) {
        const vie = r.vie - dt;
        if (vie <= 0) { if (!r.rouge && !fini.current) { fini.current = true; setTimeout(() => onLose(L("Un vert vous a échappé", "A green one got away")), 0); } continue; }
        out.push({ ...r, vie });
      }
      if (attente.current <= 0) {
        attente.current = 0.85 - 0.45 * p;
        const rouge = Math.random() < 0.3 + 0.15 * p;
        const max = rouge ? 1.5 : 1.6 - 0.8 * p;
        out.push({ id: suivant.current++, x: hasard(R, t.w - R), y: hasard(R + 30, t.h - R), rouge, vie: max, max });
      }
      return out;
    });
  }, t.w > 0);

  return (
    <View style={{ flex: 1 }} onLayout={(e) => setT({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
      <Text style={{ position: "absolute", top: 4, left: 0, right: 0, textAlign: "center", color: C.texte2, fontSize: 22, fontFamily: F.titre }}>{n} / {OBJECTIF}</Text>
      {ronds.map((r) => (
        <Pressable key={r.id} accessibilityRole="button" accessibilityLabel={r.rouge ? L("Rond rouge", "Red dot") : L("Rond vert", "Green dot")}
          onPress={() => {
            if (fini.current) return;
            if (r.rouge) { fini.current = true; onLose(L("Vous avez touché un rouge", "You tapped a red one")); return; }
            setRonds((l) => l.filter((x) => x.id !== r.id));
            nRef.current += 1; setN(nRef.current);
            if (nRef.current >= OBJECTIF) { fini.current = true; onWin(); }
          }}
          style={{ position: "absolute", left: r.x - R, top: r.y - R, width: 2 * R, height: 2 * R, borderRadius: R, backgroundColor: r.rouge ? C.corail : C.vert, opacity: 0.35 + 0.65 * (r.vie / r.max) }} />
      ))}
    </View>
  );
}
