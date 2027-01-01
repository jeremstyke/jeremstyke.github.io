// Plusieurs bébés dans la même famille (jumeaux, frères et sœurs, jusqu'à 6) : choix du bébé affiché
import { Pressable, ScrollView, View } from "react-native";
import { Bebe, choisirBebe, useStore } from "../lib/store";
import { C } from "../lib/theme";
import { T, vibrer } from "./ui";

const TEINTES = [C.peche, C.menthe, C.violetPale, C.ciel, C.rose, C.jaune];
export const teinteBebe = (i: number) => TEINTES[i % TEINTES.length];

export function useBebe(): Bebe & { index: number; nb: number } {
  const bebes = useStore((e) => e.bebes);
  const actif = useStore((e) => e.bebeActif);
  const p = useStore((e) => e.profil);
  const i = Math.max(0, bebes.findIndex((b) => b.id === actif));
  const b = bebes[i] || { id: p?.famille || "", prenom: p?.bebe || "", naissance: p?.naissance || null };
  return { ...b, prenom: b.prenom || "Bébé", index: i, nb: bebes.length };
}

export function ChoixBebe({ sombre = false }: { sombre?: boolean }) {
  const bebes = useStore((e) => e.bebes);
  const actif = useStore((e) => e.bebeActif);
  if (bebes.length < 2) return null;
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }} style={{ flexGrow: 0 }}>
      {bebes.map((b, i) => {
        const on = b.id === actif;
        return (
          <Pressable key={b.id} accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={"Voir " + (b.prenom || "bébé")}
            onPress={() => { vibrer(); choisirBebe(b.id); }}
            style={{ flexDirection: "row", alignItems: "center", gap: 8, minHeight: 44, paddingLeft: 6, paddingRight: 14, borderRadius: 22,
              backgroundColor: sombre ? (on ? "#342C66" : "#1C1938") : on ? C.blanc : "transparent", borderWidth: on || sombre ? 0 : 1.5, borderColor: C.violetPale }}>
            <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: sombre ? "#262046" : teinteBebe(i), alignItems: "center", justifyContent: "center" }}>
              <T f="titre" style={{ fontSize: 15, color: sombre ? "#F4C38E" : C.encre }}>{(b.prenom || "B").slice(0, 1).toUpperCase()}</T>
            </View>
            <T f="gras" style={{ color: sombre ? (on ? "#EDE6FF" : "#9A93C4") : on ? C.encre : C.doux }}>{b.prenom || "Bébé"}</T>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
