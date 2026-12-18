// 1. Le bouton qui fuit : 3 touches en 10 secondes. Il saute ailleurs toutes les 0,8 s, et dès qu'on le rate de peu.
import { useRef, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useBoucle, hasard } from "../lib/boucle";
import { L } from "../lib/i18n";
import { C, F } from "../lib/theme";
import type { JeuProps } from "./liste";

export default function Fuite({ onWin, onLose }: JeuProps) {
  const [taille, setTaille] = useState({ w: 0, h: 0 });
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [touches, setTouches] = useState(0);
  const [reste, setReste] = useState(10);
  const prochain = useRef(0.8), fini = useRef(false);
  const cote = Math.max(48, 84 - touches * 14);

  function sauter(w = taille.w, h = taille.h) {
    if (!w) return;
    setPos({ x: hasard(8, w - cote - 8), y: hasard(8, h - cote - 8) });
  }
  useBoucle((dt, t) => {
    if (fini.current || !taille.w) return;
    setReste(Math.max(0, 10 - t));
    if (t >= 10) { fini.current = true; onLose(L("Temps écoulé", "Time's up")); return; }
    prochain.current -= dt;
    if (prochain.current <= 0) { prochain.current = Math.max(0.45, 0.8 - touches * 0.12); sauter(); }
  }, taille.w > 0);

  return (
    <View style={{ flex: 1 }} onLayout={(e) => { const { width, height } = e.nativeEvent.layout; setTaille({ w: width, h: height }); setPos({ x: width / 2 - 42, y: height / 2 - 42 }); }}
      onStartShouldSetResponder={() => true}
      onResponderGrant={(e) => {
        // un raté de peu : le bouton s'enfuit tout de suite
        const { locationX, locationY } = e.nativeEvent;
        const dx = locationX - (pos.x + cote / 2), dy = locationY - (pos.y + cote / 2);
        if (Math.hypot(dx, dy) < cote * 1.6) { sauter(); prochain.current = 0.8; }
      }}>
      <Text style={{ position: "absolute", top: 8, left: 0, right: 0, textAlign: "center", color: C.texte2, fontSize: 22, fontFamily: F.titre }}>{touches} / 3 · {reste.toFixed(1)} s</Text>
      {taille.w ? (
        <Pressable accessibilityRole="button" accessibilityLabel={L("Le bouton", "The button")}
          onPress={() => {
            if (fini.current) return;
            const n = touches + 1; setTouches(n);
            if (n >= 3) { fini.current = true; onWin(); return; }
            sauter(); prochain.current = 0.7;
          }}
          style={{ position: "absolute", left: pos.x, top: pos.y, width: cote, height: cote, borderRadius: cote / 2, backgroundColor: C.jaune, alignItems: "center", justifyContent: "center" }}>
          <Text style={{ fontSize: cote * 0.32, fontFamily: F.titre, color: C.noir }}>{L("ICI", "HERE")}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
