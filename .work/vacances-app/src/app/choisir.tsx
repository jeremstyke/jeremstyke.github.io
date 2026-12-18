// Choix du département (au premier lancement et depuis les réglages).
import { useMemo, useState } from "react";
import { View, TextInput, FlatList, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import { DEPTS } from "../lib/vacdata";
import { useApp } from "../lib/ctx";
import { T } from "../lib/ui";
import { C, F } from "../lib/theme";
const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export default function Choisir() {
  const ins = useSafeAreaInsets(); const r = useRouter(); const { s, choisir } = useApp();
  const [q, setQ] = useState("");
  const l = useMemo(() => { const n = norm(q.trim()); return n ? DEPTS.filter(d => norm(d.n).includes(n) || d.c.toLowerCase().startsWith(n) || norm(d.a).includes(n)) : DEPTS; }, [q]);
  return (
    <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: s?.dep ? 18 : ins.top + 18 }}>
      <View style={{ paddingHorizontal: 20 }}>
        <T w="bold" style={{ fontSize: 27, lineHeight: 33 }}>{s?.dep ? "Changer de département" : "Où habitez-vous ?"}</T>
        <T style={{ color: C.soft, marginTop: 6, fontSize: 15, lineHeight: 21 }}>Choisissez votre département : l'appli trouve votre académie et votre zone de vacances.</T>
        <TextInput value={q} onChangeText={setQ} placeholder="Ex. : 69, Rhône, Lyon..." placeholderTextColor={C.mist} autoCorrect={false}
          style={{ marginTop: 16, backgroundColor: C.card, borderRadius: 14, borderWidth: 1, borderColor: C.line, paddingHorizontal: 14, paddingVertical: 13, fontFamily: F.semi, fontSize: 16, color: C.ink }} />
      </View>
      <FlatList data={l} keyExtractor={d => d.c} keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 20, paddingBottom: ins.bottom + 30, gap: 8 }}
        renderItem={({ item: d }) => (
          <Pressable onPress={async () => { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => { }); await choisir(d.c); if (r.canGoBack()) r.back(); else r.replace("/"); }}
            style={({ pressed }) => ({ flexDirection: "row", alignItems: "center", backgroundColor: s?.dep === d.c ? C.sky : C.card, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: C.line, opacity: pressed ? 0.7 : 1 })}>
            <View style={{ width: 46 }}><T w="bold" style={{ color: C.blue, fontSize: 16 }}>{d.c}</T></View>
            <View style={{ flex: 1 }}><T w="semi" style={{ fontSize: 16 }}>{d.n}</T><T style={{ color: C.soft, fontSize: 13 }}>Académie de {d.a}</T></View>
            <View style={{ backgroundColor: C.sky, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 }}><T w="bold" style={{ color: C.blue, fontSize: 12 }}>{d.z.length === 1 ? "Zone " + d.z : d.z}</T></View>
          </Pressable>
        )}
        ListEmptyComponent={<T style={{ color: C.soft, textAlign: "center", marginTop: 30 }}>Aucun département trouvé.</T>} />
    </View>
  );
}
