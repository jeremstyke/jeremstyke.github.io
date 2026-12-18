// 10. Le sol piégé : on court tout seul, on touche pour sauter. Trous, pics, et des pièges qui n'apparaissent
// qu'au dernier moment (sol qui s'effondre, pic qui sort). Le parcours est toujours le même : on apprend en mourant.
import { useRef, useState } from "react";
import { Text, View } from "react-native";
import { useBoucle } from "../lib/boucle";
import { L } from "../lib/i18n";
import { C, F } from "../lib/theme";
import type { JeuProps } from "./liste";

type Trou = { a: number; b: number; faux?: boolean };
type Pic = { x: number; surprise?: boolean };
const TROUS: Trou[] = [{ a: 850, b: 960 }, { a: 1400, b: 1520 }, { a: 2000, b: 2095, faux: true }, { a: 2600, b: 2720 }, { a: 3150, b: 3265, faux: true }, { a: 3800, b: 3890 }];
const PICS: Pic[] = [{ x: 600 }, { x: 1150 }, { x: 1720, surprise: true }, { x: 2330 }, { x: 2920, surprise: true }, { x: 3500 }, { x: 3560 }];
const FIN = 4300, VITESSE = 210, GRAV = 2300, SAUT = -800, J = 24, PIC = 20;

export default function SolPiege({ onWin, onLose }: JeuProps) {
  const [t, setT] = useState({ w: 0, h: 0 });
  const [, image] = useState(0);
  const s = useRef({ x: 0, y: 0, vy: 0, sol: true, declenches: new Set<number>(), picsVus: new Set<number>() });
  const fini = useRef(false);
  const sol = t.h * 0.72;
  const jx = t.w * 0.25;

  const trouSous = (x: number) => TROUS.findIndex((tr, i) => x + J * 0.3 > tr.a && x + J * 0.7 < tr.b && (!tr.faux || s.current.declenches.has(i)));

  useBoucle((dt) => {
    if (fini.current) return;
    const e = s.current;
    e.x += VITESSE * dt;
    TROUS.forEach((tr, i) => { if (tr.faux && e.x + J > tr.a - 70) e.declenches.add(i); });
    PICS.forEach((p, i) => { if (p.surprise && e.x + J > p.x - 75) e.picsVus.add(i); });
    e.vy += GRAV * dt; e.y += e.vy * dt;
    const auDessusTrou = trouSous(e.x) >= 0;
    if (!auDessusTrou && e.vy >= 0 && e.y >= 0 && e.y < 14) { e.y = 0; e.vy = 0; e.sol = true; } else e.sol = false;
    if (e.y > t.h) { fini.current = true; onLose(L("Tombé dans un trou", "Fell in a hole")); return; }
    for (let i = 0; i < PICS.length; i++) {
      const p = PICS[i];
      if (p.surprise && !e.picsVus.has(i)) continue;
      if (e.x + J - 4 > p.x && e.x + 4 < p.x + PIC && e.y > -PIC + 4) { fini.current = true; onLose(L("Embroché", "Spiked")); return; }
    }
    if (e.x >= FIN) { fini.current = true; onWin(); return; }
    image((n) => n + 1);
  }, t.w > 0);

  function sauter() { const e = s.current; if (e.sol && !fini.current) { e.vy = SAUT; e.sol = false; } }

  const e = s.current, cam = e.x - jx;
  // morceaux de sol visibles entre les trous
  const trous = TROUS.filter((tr, i) => !tr.faux || e.declenches.has(i)).sort((a, b) => a.a - b.a);
  const sols: [number, number][] = []; let debut = -200;
  for (const tr of trous) { sols.push([debut, tr.a]); debut = tr.b; }
  sols.push([debut, FIN + 400]);
  return (
    <View style={{ flex: 1, overflow: "hidden" }} onLayout={(ev) => setT({ w: ev.nativeEvent.layout.width, h: ev.nativeEvent.layout.height })}
      onStartShouldSetResponder={() => true} onResponderGrant={sauter}>
      <View style={{ position: "absolute", top: 6, left: 16, right: 16, height: 6, borderRadius: 3, backgroundColor: C.carte2 }}><View style={{ width: `${Math.min(100, (e.x / FIN) * 100)}%`, height: 6, borderRadius: 3, backgroundColor: C.jaune }} /></View>
      {t.w ? sols.map(([a, b], i) => <View key={"s" + i} pointerEvents="none" style={{ position: "absolute", left: a - cam, width: b - a, top: sol, height: t.h - sol, backgroundColor: C.carte2, borderTopWidth: 4, borderTopColor: C.trait }} />) : null}
      {t.w ? PICS.map((p, i) => (p.surprise && !e.picsVus.has(i) ? null : (
        <View key={"p" + i} pointerEvents="none" style={{ position: "absolute", left: p.x - cam, top: sol - PIC, width: 0, height: 0, borderLeftWidth: PIC / 2, borderRightWidth: PIC / 2, borderBottomWidth: PIC, borderLeftColor: "transparent", borderRightColor: "transparent", borderBottomColor: C.corail }} />
      ))) : null}
      {t.w ? <View pointerEvents="none" style={{ position: "absolute", left: FIN - cam, top: sol - 70, width: 4, height: 70, backgroundColor: C.texte }}><View style={{ position: "absolute", left: 4, top: 0, width: 34, height: 22, backgroundColor: C.vert }} /></View> : null}
      {t.w ? <View pointerEvents="none" style={{ position: "absolute", left: jx, top: sol - J + e.y, width: J, height: J, borderRadius: 6, backgroundColor: C.jaune }} /> : null}
    </View>
  );
}
