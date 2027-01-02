// Roue à faire défiler, façon iPhone (2 janv. 2027, Jeremy : « un menu déroulant pour faire défiler les millilitres, et pareil de partout »).
// Sans module natif : une liste qui s'aimante sur chaque valeur, avec un petit retour haptique à chaque cran.
import * as Haptics from "expo-haptics";
import { useEffect, useMemo, useRef } from "react";
import { NativeScrollEvent, NativeSyntheticEvent, Platform, ScrollView, View } from "react-native";
import { T } from "./ui";
import { C } from "../lib/theme";

const H = 44, VIS = 5;

export function Roue({ valeurs, valeur, set, format, largeur, unite, accent = C.violet }: {
  valeurs: number[]; valeur: number; set: (v: number) => void; format?: (v: number) => string; largeur?: number; unite?: string; accent?: string;
}) {
  const ref = useRef<any>(null);
  const idx = useMemo(() => { let b = 0; valeurs.forEach((v, i) => { if (Math.abs(v - valeur) < Math.abs(valeurs[b] - valeur)) b = i; }); return b; }, [valeurs, valeur]);
  const courant = useRef(idx);
  useEffect(() => { const t = setTimeout(() => ref.current?.scrollTo({ y: idx * H, animated: false }), 0); return () => clearTimeout(t); }, []);
  const f = format || ((v: number) => String(v).replace(".", ","));
  const auScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const i = Math.max(0, Math.min(valeurs.length - 1, Math.round(e.nativeEvent.contentOffset.y / H)));
    if (i !== courant.current) { courant.current = i; if (Platform.OS !== "web") Haptics.selectionAsync().catch(() => {}); }
  };
  const fin = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const i = Math.max(0, Math.min(valeurs.length - 1, Math.round(e.nativeEvent.contentOffset.y / H)));
    courant.current = i; set(valeurs[i]);
  };
  return (
    <View accessibilityRole="adjustable" accessibilityValue={{ text: f(valeur) + (unite ? " " + unite : "") }}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      onAccessibilityAction={(e) => { const i = Math.max(0, Math.min(valeurs.length - 1, idx + (e.nativeEvent.actionName === "increment" ? 1 : -1))); set(valeurs[i]); ref.current?.scrollTo({ y: i * H }); }}
      style={{ height: H * VIS, width: largeur, backgroundColor: C.blanc, borderRadius: 18, overflow: "hidden", alignSelf: largeur ? "center" : "stretch" }}>
      <View pointerEvents="none" style={{ position: "absolute", left: 8, right: 8, top: H * 2, height: H, borderRadius: 12, backgroundColor: C.violetPale }} />
      <ScrollView ref={ref} showsVerticalScrollIndicator={false} snapToInterval={H} decelerationRate="fast" scrollEventThrottle={16}
        onScroll={auScroll} onMomentumScrollEnd={fin} onScrollEndDrag={(e) => { if (Platform.OS === "web") fin(e); }}
        contentContainerStyle={{ paddingVertical: H * 2 }}>
        {valeurs.map((v, i) => (
          <View key={i} style={{ height: H, alignItems: "center", justifyContent: "center" }}>
            <T f={i === idx ? "titre" : undefined} style={{ fontSize: i === idx ? 24 : 19, color: i === idx ? accent : C.doux }}>{f(v)}{unite ? " " + unite : ""}</T>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

export const pas = (de: number, a: number, p: number) => { const r: number[] = []; for (let v = de; v <= a + 1e-9; v += p) r.push(Math.round(v * 100) / 100); return r; };
