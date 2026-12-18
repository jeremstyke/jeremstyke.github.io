// 5. La tour : un bloc va et vient, on touche pour le poser ; ce qui dépasse est coupé. 15 blocs, de plus en plus vite.
import { useRef, useState } from "react";
import { Text, View } from "react-native";
import { useBoucle } from "../lib/boucle";
import { L } from "../lib/i18n";
import { C, F } from "../lib/theme";
import type { JeuProps } from "./liste";

type Bloc = { x: number; w: number };
const OBJECTIF = 15, H = 30;
const COULEURS = ["#ffd23f", "#ff9f1c", "#ff5a5f", "#c77dff", "#4cc9f0", "#3ddc84"];

export default function Tour({ onWin, onLose }: JeuProps) {
  const [t, setT] = useState({ w: 0, h: 0 });
  const [pile, setPile] = useState<Bloc[]>([]);
  const [mobile, setMobile] = useState<Bloc & { v: number }>({ x: 0, w: 0, v: 0 });
  const fini = useRef(false);

  function demarrer(w: number) {
    const base = { x: w * 0.2, w: w * 0.6 };
    setPile([base]);
    setMobile({ x: 0, w: base.w, v: 150 });
  }
  useBoucle((dt) => {
    if (fini.current) return;
    setMobile((m) => {
      let x = m.x + m.v * dt, v = m.v;
      if (x < 0) { x = 0; v = Math.abs(v); }
      if (x + m.w > t.w) { x = t.w - m.w; v = -Math.abs(v); }
      return { ...m, x, v };
    });
  }, pile.length > 0);

  function poser() {
    if (fini.current || !pile.length) return;
    const haut = pile[pile.length - 1];
    const g = Math.max(haut.x, mobile.x), d = Math.min(haut.x + haut.w, mobile.x + mobile.w);
    const w = d - g;
    if (w < 6) { fini.current = true; onLose(L(`Tombé au bloc ${pile.length}`, `Fell at block ${pile.length}`)); return; }
    const nouvelle = [...pile, { x: g, w }];
    setPile(nouvelle);
    if (nouvelle.length - 1 >= OBJECTIF) { fini.current = true; onWin(); return; }
    const vitesse = 150 + 22 * (nouvelle.length - 1);
    setMobile({ x: Math.random() < 0.5 ? 0 : t.w - w, w, v: Math.random() < 0.5 ? vitesse : -vitesse });
  }
  // la pile défile pour que le haut reste visible
  const decalage = Math.max(0, (pile.length + 1) * H - t.h * 0.6);
  return (
    <View style={{ flex: 1, overflow: "hidden" }} onLayout={(e) => { const { width, height } = e.nativeEvent.layout; setT({ w: width, h: height }); if (!pile.length) demarrer(width); }}
      onStartShouldSetResponder={() => true} onResponderGrant={poser}>
      <Text style={{ position: "absolute", top: 4, left: 0, right: 0, textAlign: "center", color: C.texte2, fontSize: 22, fontFamily: F.titre, zIndex: 2 }}>{Math.max(0, pile.length - 1)} / {OBJECTIF}</Text>
      {pile.map((b, i) => (
        <View key={i} pointerEvents="none" style={{ position: "absolute", left: b.x, width: b.w, height: H - 2, bottom: i * H - decalage, backgroundColor: COULEURS[i % COULEURS.length], borderRadius: 4 }} />
      ))}
      {pile.length && !fini.current ? <View pointerEvents="none" style={{ position: "absolute", left: mobile.x, width: mobile.w, height: H - 2, bottom: pile.length * H - decalage, backgroundColor: COULEURS[pile.length % COULEURS.length], borderRadius: 4, opacity: 0.9 }} /> : null}
    </View>
  );
}
