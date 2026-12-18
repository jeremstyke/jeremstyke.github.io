// 8. La bille : pencher le téléphone pour garder la bille dans le cercle 20 secondes, malgré des coups de vent.
// Sans capteur (navigateur), on penche en posant le doigt : plus il est loin du centre, plus ça penche.
import { Accelerometer } from "expo-sensors";
import { useEffect, useRef, useState } from "react";
import { Platform, Text, View } from "react-native";
import { useBoucle, hasard } from "../lib/boucle";
import { L } from "../lib/i18n";
import { C, F } from "../lib/theme";
import type { JeuProps } from "./liste";

const DUREE = 20, RAYON = 95, BILLE = 14;
export default function Bille({ onWin, onLose }: JeuProps) {
  const [t, setT] = useState({ w: 0, h: 0 });
  const [b, setB] = useState({ x: 0, y: 0 });
  const [temps, setTemps] = useState(0);
  const [capteur, setCapteur] = useState(Platform.OS !== "web");
  const inc = useRef({ x: 0, y: 0 }), v = useRef({ x: 0, y: 0 }), p = useRef({ x: 0, y: 0 });
  const vent = useRef({ x: 0, y: 0, reste: 2 }), fini = useRef(false);

  useEffect(() => {
    if (Platform.OS === "web") return;
    let sub: { remove: () => void } | null = null;
    Accelerometer.isAvailableAsync().then((ok) => {
      if (!ok) { setCapteur(false); return; }
      Accelerometer.setUpdateInterval(16);
      sub = Accelerometer.addListener((a) => { inc.current = { x: a.x, y: Platform.OS === "ios" ? -a.y : a.y }; });
    }).catch(() => setCapteur(false));
    return () => { sub && sub.remove(); };
  }, []);

  useBoucle((dt, tt) => {
    if (fini.current) return;
    vent.current.reste -= dt;
    if (vent.current.reste <= 0) {
      const force = 120 + tt * 9;
      vent.current = { x: hasard(-force, force), y: hasard(-force, force), reste: hasard(0.8, 1.8) };
    }
    v.current.x = (v.current.x + (inc.current.x * 700 + vent.current.x) * dt) * 0.985;
    v.current.y = (v.current.y + (inc.current.y * 700 + vent.current.y) * dt) * 0.985;
    p.current = { x: p.current.x + v.current.x * dt, y: p.current.y + v.current.y * dt };
    setB(p.current); setTemps(tt);
    if (Math.hypot(p.current.x, p.current.y) > RAYON - BILLE / 2) { fini.current = true; onLose(L(`Sortie après ${tt.toFixed(1).replace(".", ",")} s`, `Out after ${tt.toFixed(1)} s`)); return; }
    if (tt >= DUREE) { fini.current = true; onWin(); }
  }, t.w > 0);

  const cx = t.w / 2, cy = t.h / 2;
  const doigt = (x: number, y: number) => { inc.current = { x: (x - cx) / 160, y: (y - cy) / 160 }; };
  return (
    <View style={{ flex: 1 }} onLayout={(e) => setT({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
      onStartShouldSetResponder={() => !capteur} onMoveShouldSetResponder={() => !capteur}
      onResponderGrant={(e) => doigt(e.nativeEvent.locationX, e.nativeEvent.locationY)}
      onResponderMove={(e) => doigt(e.nativeEvent.locationX, e.nativeEvent.locationY)}
      onResponderRelease={() => { inc.current = { x: 0, y: 0 }; }}>
      <Text style={{ position: "absolute", top: 4, left: 0, right: 0, textAlign: "center", color: C.texte2, fontSize: 22, fontFamily: F.titre }}>{Math.max(0, DUREE - temps).toFixed(1)} s</Text>
      {t.w ? <View pointerEvents="none" style={{ position: "absolute", left: cx - RAYON, top: cy - RAYON, width: RAYON * 2, height: RAYON * 2, borderRadius: RAYON, borderWidth: 3, borderColor: C.jaune }} /> : null}
      {t.w ? <View pointerEvents="none" style={{ position: "absolute", left: cx + b.x - BILLE, top: cy + b.y - BILLE, width: BILLE * 2, height: BILLE * 2, borderRadius: BILLE, backgroundColor: C.jaune }} /> : null}
      {!capteur ? <Text pointerEvents="none" style={{ position: "absolute", bottom: 4, left: 0, right: 0, textAlign: "center", color: C.texte2, fontSize: 14, fontFamily: F.texte }}>{L("Posez le doigt pour pencher", "Hold your finger to tilt")}</Text> : null}
    </View>
  );
}
