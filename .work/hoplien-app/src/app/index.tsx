// Accueil : raccourcir un lien, puis la liste de mes liens avec leurs clics (compte par e-mail). Thème sombre premium.
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Image, KeyboardAvoidingView, Platform, Pressable, RefreshControl, Share, StyleSheet, Text, TextInput, View } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import { creer, Lien, memo, moi, onSession, session } from "../lib/api";
import { errText, t } from "../lib/i18n";
import { C, DEG } from "../lib/theme";
import { BoutonG, Carte, CarteG } from "../lib/ui";
import { court, hote, jours } from "../lib/util";

function Barres({ j, h = 22 }: { j: Record<string, number>; h?: number }) {
  const d = jours(j, 14), max = Math.max(1, ...d.map((x) => x.n));
  return (
    <View style={{ flexDirection: "row", alignItems: "flex-end", height: h, gap: 2 }}>
      {d.map((x) => <View key={x.d} style={{ width: 3, height: Math.max(2, (x.n / max) * h), borderRadius: 2, backgroundColor: x.n ? C.cyan : "rgba(255,255,255,0.12)" }} />)}
    </View>
  );
}

export default function Accueil() {
  const ins = useSafeAreaInsets();
  const [url, setUrl] = useState("");
  const [alias, setAlias] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [res, setRes] = useState<{ code: string; court: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [email, setEmail] = useState("");
  const [liens, setLiens] = useState<Lien[] | null>(null);
  const [load, setLoad] = useState(false);
  const [focus, setFocus] = useState(false);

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
  const coller = async () => { const v = await Clipboard.getStringAsync().catch(() => ""); if (v) { setUrl(v.trim()); setErr(""); Haptics.selectionAsync().catch(() => {}); } };
  const copier = async (s: string) => { await Clipboard.setStringAsync(s); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 1500); };
  const total = (liens || []).reduce((a, l) => a + (l.clicks || 0), 0);

  const tete = (
    <View>
      <LinearGradient colors={["rgba(74,60,255,0.35)", "rgba(7,9,25,0)"]} style={[s.halo, { height: 320 + ins.top }]} pointerEvents="none" />
      <View style={[s.top, { paddingTop: ins.top + 10 }]}>
        <View style={s.brand}>
          <Image source={require("../../assets/logo.png")} style={s.logo} />
          <Text style={s.brandT}>Hopl</Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel={email ? t.account : t.login} hitSlop={10} onPress={() => router.push(email ? "/compte" : "/connexion")} style={({ pressed }) => [s.pill, pressed && { opacity: 0.8 }]}>
          {email ? <Text style={s.avatar}>{email[0].toUpperCase()}</Text> : <Text style={s.pillT}>{t.login}</Text>}
        </Pressable>
      </View>

      <View style={s.pad}>
        <Text style={s.h1}>{t.title}</Text>
        <View style={[s.field, focus && { borderColor: "rgba(61,107,255,0.7)" }]}>
          <TextInput value={url} onChangeText={(v) => { setUrl(v); setErr(""); }} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)} placeholder={t.paste} placeholderTextColor={C.faible}
            autoCapitalize="none" autoCorrect={false} keyboardType="url" returnKeyType="go" onSubmitEditing={go} style={s.in} selectionColor={C.cyan} />
          {!url && <Pressable accessibilityRole="button" onPress={coller} hitSlop={8} style={({ pressed }) => [s.paste, pressed && { opacity: 0.7 }]}><Text style={s.pasteT}>{t.pasteBtn}</Text></Pressable>}
        </View>
        {!!email && (
          <View style={[s.field, { marginTop: 10 }]}>
            <Text style={s.pre}>/</Text>
            <TextInput value={alias} onChangeText={setAlias} placeholder={t.alias} placeholderTextColor={C.faible} autoCapitalize="none" autoCorrect={false} style={[s.in, { paddingLeft: 4 }]} selectionColor={C.cyan} />
          </View>
        )}
        {!!err && <Text style={s.err}>{err}</Text>}
        <BoutonG titre={t.shorten} onPress={go} busy={busy} style={{ marginTop: 14 }} />

        {res && (
          <CarteG style={{ marginTop: 20 }}>
            <Text style={s.k}>{t.yourLink}</Text>
            <Pressable accessibilityRole="button" onPress={() => copier(res.court)}><Text style={s.resL} selectable>{court(res.code)}</Text></Pressable>
            <View style={s.row}>
              <Pressable accessibilityRole="button" onPress={() => copier(res.court)} style={({ pressed }) => [s.act, s.actMain, pressed && { opacity: 0.85 }]}><Text style={[s.actT, { color: C.fond }]}>{copied ? t.copied : t.copy}</Text></Pressable>
              <Pressable accessibilityRole="button" onPress={() => Share.share({ message: res.court }).catch(() => {})} style={({ pressed }) => [s.act, pressed && { opacity: 0.85 }]}><Text style={s.actT}>{t.share}</Text></Pressable>
            </View>
          </CarteG>
        )}

        <View style={s.bar}>
          <Text style={s.h2}>{t.myLinks}</Text>
          {load ? <ActivityIndicator color={C.doux} /> : liens ? <Text style={s.cnt}>{t.myLinksN(liens.length)} · {t.clicks(total)}</Text> : null}
        </View>

        {!email && (
          <LinearGradient colors={DEG} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.promo}>
            <Text style={s.promoT}>{t.loginTitle}</Text>
            <Text style={s.promoS}>{t.loginSub}</Text>
            <Pressable accessibilityRole="button" onPress={() => router.push("/connexion")} style={({ pressed }) => [s.promoB, pressed && { opacity: 0.9 }]}><Text style={s.promoBT}>{t.login}</Text></Pressable>
          </LinearGradient>
        )}
        {!!email && liens && !liens.length && <Carte><Text style={s.cT}>{t.none}</Text><Text style={s.cS}>{t.noneSub}</Text></Carte>}
      </View>
    </View>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.fond }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <FlatList
        data={email ? liens || [] : []}
        keyExtractor={(l) => l.code}
        ListHeaderComponent={tete}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 40 + ins.bottom }}
        refreshControl={<RefreshControl refreshing={false} onRefresh={charger} tintColor={C.doux} />}
        renderItem={({ item }) => (
          <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: "/lien/[code]", params: { code: item.code } })} style={({ pressed }) => [s.item, pressed && { backgroundColor: C.surface2 }]}>
            <View style={s.ic}><Text style={s.icT}>{(hote(item.url)[0] || "?").toUpperCase()}</Text></View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={s.iL} numberOfLines={1}>{court(item.code)}</Text>
              <Text style={s.iU} numberOfLines={1}>{item.statut !== "ok" ? t.blocked + " · " : ""}{hote(item.url)}</Text>
            </View>
            <View style={{ alignItems: "flex-end", marginLeft: 12 }}>
              <Text style={s.iN}>{(item.clicks || 0).toLocaleString()}</Text>
              <Barres j={item.jours} h={16} />
            </View>
          </Pressable>
        )}
      />
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  halo: { position: "absolute", left: 0, right: 0, top: 0 },
  top: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingBottom: 8 },
  brand: { flexDirection: "row", alignItems: "center", gap: 10 },
  logo: { width: 34, height: 34, borderRadius: 9 },
  brandT: { color: C.texte, fontSize: 22, fontWeight: "800", letterSpacing: -0.5 },
  pill: { minHeight: 38, minWidth: 38, borderRadius: 19, paddingHorizontal: 14, backgroundColor: "rgba(255,255,255,0.08)", borderWidth: 1, borderColor: C.ligne, alignItems: "center", justifyContent: "center" },
  pillT: { color: C.texte, fontSize: 14, fontWeight: "700" },
  avatar: { color: C.texte, fontSize: 15, fontWeight: "800" },
  pad: { paddingHorizontal: 20 },
  h1: { color: C.texte, fontSize: 34, fontWeight: "800", letterSpacing: -1, marginTop: 18, marginBottom: 18 },
  field: { flexDirection: "row", alignItems: "center", backgroundColor: C.surface, borderRadius: 18, borderWidth: 1, borderColor: C.ligne, paddingHorizontal: 16, minHeight: 58 },
  in: { flex: 1, minWidth: 0, fontSize: 17, color: C.texte, paddingVertical: 14 },
  pre: { color: C.faible, fontSize: 17, fontWeight: "700" },
  paste: { backgroundColor: "rgba(255,255,255,0.08)", borderRadius: 12, paddingHorizontal: 12, paddingVertical: 7, marginLeft: 8 },
  pasteT: { color: C.texte, fontSize: 13, fontWeight: "700" },
  err: { color: C.rouge, fontSize: 14, marginTop: 10, fontWeight: "600" },
  k: { color: C.doux, fontSize: 13, fontWeight: "600", marginBottom: 6 },
  resL: { color: C.texte, fontSize: 26, fontWeight: "800", letterSpacing: -0.5 },
  row: { flexDirection: "row", gap: 10, marginTop: 16 },
  act: { flex: 1, minHeight: 48, borderRadius: 14, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(255,255,255,0.08)" },
  actMain: { backgroundColor: C.texte },
  actT: { fontSize: 16, fontWeight: "800", color: C.texte },
  bar: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", paddingTop: 34, paddingBottom: 14 },
  h2: { fontSize: 22, fontWeight: "800", color: C.texte, letterSpacing: -0.5 }, cnt: { color: C.doux, fontSize: 13, fontWeight: "600" },
  promo: { borderRadius: 24, padding: 20 },
  promoT: { color: "#fff", fontSize: 21, fontWeight: "800", letterSpacing: -0.4 },
  promoS: { color: "rgba(255,255,255,0.85)", fontSize: 15, lineHeight: 21, marginTop: 6 },
  promoB: { marginTop: 16, alignSelf: "flex-start", backgroundColor: "#fff", borderRadius: 14, paddingHorizontal: 20, minHeight: 46, justifyContent: "center" },
  promoBT: { color: "#2A1D9E", fontSize: 16, fontWeight: "800" },
  cT: { fontSize: 18, fontWeight: "800", color: C.texte }, cS: { fontSize: 15, color: C.doux, lineHeight: 21, marginTop: 6 },
  item: { flexDirection: "row", alignItems: "center", backgroundColor: C.surface, marginHorizontal: 20, marginBottom: 10, padding: 14, borderRadius: 20, borderWidth: 1, borderColor: C.ligne, gap: 12 },
  ic: { width: 40, height: 40, borderRadius: 12, backgroundColor: "rgba(61,107,255,0.16)", alignItems: "center", justifyContent: "center" },
  icT: { color: "#8FA8FF", fontSize: 17, fontWeight: "800" },
  iL: { fontSize: 16, fontWeight: "700", color: C.texte }, iU: { fontSize: 13, color: C.doux, marginTop: 3 },
  iN: { fontSize: 17, fontWeight: "800", color: C.texte, marginBottom: 4 },
});
