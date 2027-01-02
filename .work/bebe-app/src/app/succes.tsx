// Page des succès (depuis Stats)
import { useEffect } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { BannierePub, interstitiel } from "../lib/pub";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { partagerSucces, useSucces } from "../composants/succes";
import { T } from "../composants/ui";
import { Succes } from "../lib/succes";
import { useStore } from "../lib/store";
import { C } from "../lib/theme";

function Ligne({ s }: { s: Succes }) {
  return (
    <Pressable disabled={!s.ok} onPress={() => partagerSucces(s)} accessibilityLabel={s.titre + (s.ok ? ", débloqué, toucher pour partager" : ", pas encore")}
      style={{ flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: C.blanc, borderRadius: 18, padding: 12, opacity: s.ok ? 1 : 0.55 }}>
      <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: s.ok ? C.violetPale : C.ligne, alignItems: "center", justifyContent: "center" }}><T style={{ fontSize: 26, lineHeight: 34, opacity: s.ok ? 1 : 0.4 }}>{s.ok ? s.emoji : "🔒"}</T></View>
      <View style={{ flex: 1 }}>
        <T f="gras">{s.titre}</T>
        <T style={{ fontSize: 13, color: C.doux }}>{s.texte}</T>
        {!s.ok && s.progres && <View style={{ height: 6, borderRadius: 3, backgroundColor: C.ligne, marginTop: 6 }}><View style={{ height: 6, borderRadius: 3, backgroundColor: C.violet, width: `${Math.round((s.progres[0] / s.progres[1]) * 100)}%` }} /></View>}
      </View>
      {s.ok && <T style={{ fontSize: 12, color: C.violet }} f="gras">Partager</T>}
    </Pressable>
  );
}

export default function PageSucces() {
  const ins = useSafeAreaInsets();
  const tous = useSucces();
  useEffect(() => { interstitiel(); }, []);
  const bebes = useStore((e) => e.bebes);
  const nb = tous.filter((s) => s.ok).length;
  const groupes: [string, Succes[]][] = [...bebes.map((b) => [b.prenom || "Bébé", tous.filter((s) => s.bebe === b.id)] as [string, Succes[]]), ["Vous, les parents", tous.filter((s) => !s.bebe)]];
  return (
    <ScrollView style={{ backgroundColor: C.fond }} contentContainerStyle={{ padding: 20, paddingBottom: ins.bottom + 40, gap: 10 }}>
      <T style={{ color: C.doux }}>{nb} sur {tous.length} débloqués</T>
      {groupes.map(([titre, liste]) => (
        <View key={titre} style={{ gap: 8, marginTop: 8 }}>
          <T f="titre" style={{ fontSize: 19 }}>{titre}</T>
          {[...liste].sort((a, b) => Number(b.ok) - Number(a.ok)).map((s) => <Ligne key={s.id} s={s} />)}
        </View>
      ))}
      <BannierePub />
    </ScrollView>
  );
}
