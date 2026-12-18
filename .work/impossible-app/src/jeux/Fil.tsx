// 3. Le fil : suivre un couloir qui rétrécit, du départ à l'arrivée, sans sortir et sans lever le doigt.
import { useRef, useState } from "react";
import { Text, View } from "react-native";
import { L } from "../lib/i18n";
import { C, F } from "../lib/theme";
import type { JeuProps } from "./liste";

const P: [number, number][] = [[0.15, 0.9], [0.15, 0.72], [0.85, 0.72], [0.85, 0.52], [0.3, 0.52], [0.3, 0.32], [0.72, 0.32], [0.72, 0.12], [0.15, 0.12]];
const LARGEUR = [30, 26, 23, 20, 18, 16, 14, 13]; // demi-largeur en points, segment par segment

export default function Fil({ onWin, onLose }: JeuProps) {
  const [t, setT] = useState({ w: 0, h: 0 });
  const [suivi, setSuivi] = useState(false);
  const [doigt, setDoigt] = useState<{ x: number; y: number } | null>(null);
  const fini = useRef(false);
  const pt = (i: number) => ({ x: P[i][0] * t.w, y: P[i][1] * t.h });
  const rects = P.slice(1).map((_, i) => {
    const a = pt(i), b = pt(i + 1), hw = LARGEUR[i];
    return { x: Math.min(a.x, b.x) - hw, y: Math.min(a.y, b.y) - hw, w: Math.abs(b.x - a.x) + 2 * hw, h: Math.abs(b.y - a.y) + 2 * hw };
  });
  const dedans = (x: number, y: number) => rects.some((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
  const depart = pt(0), arrivee = pt(P.length - 1);

  function bouge(x: number, y: number) {
    if (fini.current) return;
    setDoigt({ x, y });
    if (!suivi) return;
    if (!dedans(x, y)) { fini.current = true; onLose(L("Vous avez touché le bord", "You touched the edge")); return; }
    if (Math.hypot(x - arrivee.x, y - arrivee.y) < 16) { fini.current = true; onWin(); }
  }
  return (
    <View style={{ flex: 1 }} onLayout={(e) => setT({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
      onStartShouldSetResponder={() => true} onMoveShouldSetResponder={() => true}
      onResponderGrant={(e) => {
        const { locationX: x, locationY: y } = e.nativeEvent;
        if (Math.hypot(x - depart.x, y - depart.y) < 34) { setSuivi(true); setDoigt({ x, y }); }
      }}
      onResponderMove={(e) => bouge(e.nativeEvent.locationX, e.nativeEvent.locationY)}
      onResponderRelease={() => { if (suivi && !fini.current) { fini.current = true; onLose(L("Vous avez levé le doigt", "You lifted your finger")); } }}>
      {t.w ? rects.map((r, i) => <View key={i} style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, backgroundColor: C.carte2 }} pointerEvents="none" />) : null}
      {t.w ? <View pointerEvents="none" style={{ position: "absolute", left: depart.x - 26, top: depart.y - 26, width: 52, height: 52, borderRadius: 26, backgroundColor: suivi ? C.carte2 : C.jaune, alignItems: "center", justifyContent: "center" }}><Text style={{ fontFamily: F.titre, color: C.noir, fontSize: 12 }}>{suivi ? "" : L("DÉPART", "START")}</Text></View> : null}
      {t.w ? <View pointerEvents="none" style={{ position: "absolute", left: arrivee.x - 16, top: arrivee.y - 16, width: 32, height: 32, borderRadius: 16, backgroundColor: C.vert }} /> : null}
      {doigt && suivi ? <View pointerEvents="none" style={{ position: "absolute", left: doigt.x - 9, top: doigt.y - 9, width: 18, height: 18, borderRadius: 9, backgroundColor: C.jaune }} /> : null}
      {!suivi ? <Text pointerEvents="none" style={{ position: "absolute", bottom: 4, left: 0, right: 0, textAlign: "center", color: C.texte2, fontSize: 15 }}>{L("Posez le doigt sur DÉPART", "Put your finger on START")}</Text> : null}
    </View>
  );
}
