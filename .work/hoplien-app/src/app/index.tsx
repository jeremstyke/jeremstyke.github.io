// Accueil : raccourcir un lien, puis la liste de mes liens avec leurs clics (compte par e-mail).
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, FlatList, KeyboardAvoidingView, Platform, Pressable, RefreshControl, Share, StyleSheet, Text, TextInput, View } from "react-native";
import { Stack, router, useFocusEffect } from "expo-router";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import { creer, Lien, memo, moi, onSession, session } from "../lib/api";
import { errText, t } from "../lib/i18n";
import { C } from "../lib/theme";
import { court, hote, jours } from "../lib/util";

function Barres({ j, h = 26 }: { j: Record<string, number>; h?: number }) {
  const d = jours(j, 14), max = Math.max(1, ...d.map((x) => x.n));
  return <View style={{ flexDirection: "row", alignItems: "flex-end", height: h, gap: 2 }}>{d.map((x) => <View key={x.d} style={{ width: 4, height: Math.max(2, (x.n / max) * h), borderRadius: 2, backgroundColor: x.n ? C.bleu : C.trait }} />)}</View>;
}

export default function Accueil() {
  const [url, setUrl] = useState("");
  const [alias, setAlias] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [res, setRes] = useState<{ code: string; court: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [email, setEmail] = useState("");
  const [liens, setLiens] = useState<Lien[] | null>(null);
  const [load, setLoad] = useState(false);

  const charger = useCallback(async () => {
    const s = await session(); setEmail(s.email);
    if (!s.t) { setLiens(null); return; }
    setLoad(true);
    try { const m = await moi(); if (m) { memo.liens = m.liens; setLiens(m.liens); } else setLiens(null); } catch { /* garde la liste */ }
    setLoad(false);
  }, []);
  useFocusEffect(useCallback(() => { charger(); }, [charger]));
  useEffect(() => onSession(() => { charger(); }), [charger]);

  const go = async () => {
    if (busy) return;
    setErr(""); setBusy(true);
    try {
      const r = await creer(url.trim(), email ? alias.trim() : "");
      setRes(r); setUrl(""); setAlias(""); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      charger();
    } catch (e) { setErr(errText((e as Error).message)); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {}); }
    setBusy(false);
  };
  const copier = async (s: string) => { await Clipboard.setStringAsync(s); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 1500); };

  const tete = (
    <View>
      <View style={s.hero}>
        <Text style={s.h1}>{t.title}</Text>
        <TextInput value={url} onChangeText={(v) => { setUrl(v); setErr(""); }} placeholder={t.paste} placeholderTextColor={C.gris} autoCapitalize="none" autoCorrect={false} keyboardType="url" returnKeyType="go" onSubmitEditing={go} style={s.in} />
        {!!email && <TextInput value={alias} onChangeText={setAlias} placeholder={t.alias + " · " + t.aliasHint} placeholderTextColor={C.gris} autoCapitalize="none" autoCorrect={false} style={[s.in, { marginTop: 8 }]} />}
        {!!err && <Text style={s.err}>{err}</Text>}
        <Pressable accessibilityRole="button" onPress={go} disabled={busy} style={({ pressed }) => [s.btn, (pressed || busy) && { opacity: 0.8 }]}>
          {busy ? <ActivityIndicator color={C.encre} /> : <Text style={s.btnT}>{t.shorten}</Text>}
        </Pressable>
      </View>
      {res && (
        <View style={s.res}>
          <Text style={s.resK}>{t.yourLink}</Text>
          <Pressable accessibilityRole="button" onPress={() => copier(res.court)}><Text style={s.resL} selectable>{court(res.code)}</Text></Pressable>
          <View style={s.row}>
            <Pressable accessibilityRole="button" onPress={() => copier(res.court)} style={({ pressed }) => [s.b2, s.bBleu, pressed && { opacity: 0.8 }]}><Text style={[s.b2T, { color: C.blanc }]}>{copied ? t.copied : t.copy}</Text></Pressable>
            <Pressable accessibilityRole="button" onPress={() => Share.share({ message: res.court }).catch(() => {})} style={({ pressed }) => [s.b2, s.bGhost, pressed && { opacity: 0.8 }]}><Text style={s.b2T}>{t.share}</Text></Pressable>
          </View>
        </View>
      )}
      <View style={s.bar}>
        <Text style={s.h2}>{t.myLinks}</Text>
        {load && <ActivityIndicator color={C.bleu} />}
        {liens && !load && <Text style={s.cnt}>{t.myLinksN(liens.length)}</Text>}
      </View>
      {!email && (
        <View style={s.card}>
          <Text style={s.cT}>{t.loginTitle}</Text>
          <Text style={s.cS}>{t.loginSub}</Text>
          <Pressable accessibilityRole="button" onPress={() => router.push("/connexion")} style={({ pressed }) => [s.b2, s.bBleu, { marginTop: 14 }, pressed && { opacity: 0.8 }]}><Text style={[s.b2T, { color: C.blanc }]}>{t.login}</Text></Pressable>
        </View>
      )}
      {!!email && liens && !liens.length && <View style={s.card}><Text style={s.cT}>{t.none}</Text><Text style={s.cS}>{t.noneSub}</Text></View>}
    </View>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <Stack.Screen options={{ headerRight: () => (
        <Pressable accessibilityRole="button" accessibilityLabel={t.account} hitSlop={10} onPress={() => email ? router.push("/compte") : router.push("/connexion")}>
          <Text style={{ color: C.blanc, fontWeight: "700", fontSize: 16 }}>{email ? t.account : t.login}</Text>
        </Pressable>
      ) }} />
      <FlatList
        data={email ? liens || [] : []}
        keyExtractor={(l) => l.code}
        ListHeaderComponent={tete}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 40 }}
        refreshControl={<RefreshControl refreshing={false} onRefresh={charger} tintColor={C.bleu} />}
        renderItem={({ item }) => (
          <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: "/lien/[code]", params: { code: item.code } })} style={({ pressed }) => [s.item, pressed && { opacity: 0.85 }]}>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={s.iL} numberOfLines={1}>{court(item.code)}</Text>
              <Text style={s.iU} numberOfLines={1}>{item.statut !== "ok" ? "⛔ " + t.blocked + " · " : ""}{hote(item.url)}</Text>
            </View>
            <View style={{ alignItems: "flex-end", marginLeft: 12 }}>
              <Text style={s.iN}>{t.clicks(item.clicks || 0)}</Text>
              <Barres j={item.jours} h={18} />
            </View>
          </Pressable>
        )}
      />
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  hero: { backgroundColor: C.bleu, paddingHorizontal: 18, paddingTop: 8, paddingBottom: 22, borderBottomLeftRadius: 26, borderBottomRightRadius: 26 },
  h1: { color: C.blanc, fontSize: 28, fontWeight: "800", letterSpacing: -0.5, marginBottom: 14 },
  in: { backgroundColor: C.blanc, borderRadius: 14, minHeight: 52, paddingHorizontal: 14, fontSize: 17, color: C.encre },
  err: { color: C.blanc, backgroundColor: "rgba(210,58,68,.9)", borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, marginTop: 10, fontSize: 14, overflow: "hidden" },
  btn: { marginTop: 12, minHeight: 52, borderRadius: 14, backgroundColor: C.soleil, alignItems: "center", justifyContent: "center" },
  btnT: { fontSize: 17, fontWeight: "800", color: C.encre },
  res: { marginHorizontal: 16, marginTop: 16, backgroundColor: C.blanc, borderRadius: 20, padding: 18, borderWidth: 2, borderColor: C.soleil },
  resK: { color: C.gris, fontSize: 13, fontWeight: "700", marginBottom: 4 },
  resL: { color: C.encre, fontSize: 24, fontWeight: "800", letterSpacing: -0.3 },
  row: { flexDirection: "row", gap: 10, marginTop: 14 },
  b2: { flex: 1, minHeight: 48, borderRadius: 14, alignItems: "center", justifyContent: "center", paddingHorizontal: 14 },
  bBleu: { backgroundColor: C.bleu }, bGhost: { borderWidth: 1.5, borderColor: C.trait, backgroundColor: C.blanc },
  b2T: { fontSize: 16, fontWeight: "800", color: C.encre },
  bar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingTop: 24, paddingBottom: 10 },
  h2: { fontSize: 22, fontWeight: "800", color: C.encre, letterSpacing: -0.3 }, cnt: { color: C.gris, fontSize: 14, fontWeight: "600" },
  card: { marginHorizontal: 16, backgroundColor: C.blanc, borderRadius: 20, padding: 18 },
  cT: { fontSize: 19, fontWeight: "800", color: C.encre }, cS: { fontSize: 15, color: C.gris, lineHeight: 21, marginTop: 6 },
  item: { flexDirection: "row", alignItems: "center", backgroundColor: C.blanc, marginHorizontal: 16, marginBottom: 10, padding: 14, borderRadius: 18 },
  iL: { fontSize: 16, fontWeight: "800", color: C.encre }, iU: { fontSize: 14, color: C.gris, marginTop: 2 },
  iN: { fontSize: 14, fontWeight: "800", color: C.bleu, marginBottom: 4 },
});
