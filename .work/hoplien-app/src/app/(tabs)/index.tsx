// Onglet Raccourcir : coller un lien, le raccourcir, le copier ou le partager ; les 3 derniers liens en dessous.
import { useState } from "react";
import { ActivityIndicator, FlatList, Image, KeyboardAvoidingView, Platform, Pressable, RefreshControl, Share, StyleSheet, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import { creer } from "../../lib/api";
import { useLiens } from "../../lib/useLiens";
import { errText, t } from "../../lib/i18n";
import { C, DEG } from "../../lib/theme";
import { BoutonG, CarteG, LienItem } from "../../lib/ui";
import { court } from "../../lib/util";

export default function Accueil() {
  const ins = useSafeAreaInsets();
  const [url, setUrl] = useState("");
  const [alias, setAlias] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [res, setRes] = useState<{ code: string; court: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const { email, liens, load, charger } = useLiens();
  const [focus, setFocus] = useState(false);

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

  const tete = (
    <View>
      <LinearGradient colors={["rgba(74,60,255,0.13)", "rgba(245,246,251,0)"]} style={[s.halo, { height: 320 + ins.top }]} pointerEvents="none" />
      <View style={[s.top, { paddingTop: ins.top + 10 }]}>
        <View style={s.brand}>
          <Image source={require("../../../assets/logo.png")} style={s.logo} />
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

        {!!email && liens && liens.length > 0 && (
          <View style={s.bar}>
            <Text style={s.h2}>{t.recent}</Text>
            <Pressable accessibilityRole="button" hitSlop={8} onPress={() => router.push("/liens")}><Text style={s.all}>{t.seeAll}</Text></Pressable>
          </View>
        )}
        {load && !liens && <ActivityIndicator color={C.doux} style={{ marginTop: 30 }} />}
        {!email && (
          <LinearGradient colors={DEG} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[s.promo, { marginTop: 28 }]}>
            <Text style={s.promoT}>{t.loginTitle}</Text>
            <Text style={s.promoS}>{t.loginSub}</Text>
            <Pressable accessibilityRole="button" onPress={() => router.push("/connexion")} style={({ pressed }) => [s.promoB, pressed && { opacity: 0.9 }]}><Text style={s.promoBT}>{t.login}</Text></Pressable>
          </LinearGradient>
        )}
      </View>
    </View>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.fond }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <FlatList
        data={email ? (liens || []).slice(0, 3) : []}
        keyExtractor={(l) => l.code}
        ListHeaderComponent={tete}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 40 + ins.bottom }}
        refreshControl={<RefreshControl refreshing={false} onRefresh={charger} tintColor={C.doux} />}
        renderItem={({ item }) => <LienItem item={item} />}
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
  pill: { minHeight: 38, minWidth: 38, borderRadius: 19, paddingHorizontal: 14, backgroundColor: "rgba(14,17,48,0.06)", borderWidth: 1, borderColor: C.ligne, alignItems: "center", justifyContent: "center" },
  pillT: { color: C.texte, fontSize: 14, fontWeight: "700" },
  avatar: { color: C.texte, fontSize: 15, fontWeight: "800" },
  pad: { paddingHorizontal: 20 },
  h1: { color: C.texte, fontSize: 34, fontWeight: "800", letterSpacing: -1, marginTop: 18, marginBottom: 18 },
  field: { flexDirection: "row", alignItems: "center", backgroundColor: C.surface, borderRadius: 18, borderWidth: 1, borderColor: C.ligne, paddingHorizontal: 16, minHeight: 58, shadowColor: "#1B1F5C", shadowOpacity: 0.07, shadowRadius: 14, shadowOffset: { width: 0, height: 6 } },
  in: { flex: 1, minWidth: 0, fontSize: 17, color: C.texte, paddingVertical: 14 },
  pre: { color: C.faible, fontSize: 17, fontWeight: "700" },
  paste: { backgroundColor: "rgba(14,17,48,0.06)", borderRadius: 12, paddingHorizontal: 12, paddingVertical: 7, marginLeft: 8 },
  pasteT: { color: C.texte, fontSize: 13, fontWeight: "700" },
  err: { color: C.rouge, fontSize: 14, marginTop: 10, fontWeight: "600" },
  k: { color: C.doux, fontSize: 13, fontWeight: "600", marginBottom: 6 },
  resL: { color: C.texte, fontSize: 26, fontWeight: "800", letterSpacing: -0.5 },
  row: { flexDirection: "row", gap: 10, marginTop: 16 },
  act: { flex: 1, minHeight: 48, borderRadius: 14, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(14,17,48,0.06)" },
  actMain: { backgroundColor: C.texte },
  actT: { fontSize: 16, fontWeight: "800", color: C.texte },
  bar: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", paddingTop: 34, paddingBottom: 14 },
  h2: { fontSize: 20, fontWeight: "800", color: C.texte, letterSpacing: -0.5 }, all: { color: "#3D4BFF", fontSize: 15, fontWeight: "700" },
  promo: { borderRadius: 24, padding: 20 },
  promoT: { color: "#fff", fontSize: 21, fontWeight: "800", letterSpacing: -0.4 },
  promoS: { color: "rgba(255,255,255,0.85)", fontSize: 15, lineHeight: 21, marginTop: 6 },
  promoB: { marginTop: 16, alignSelf: "flex-start", backgroundColor: "#fff", borderRadius: 14, paddingHorizontal: 20, minHeight: 46, justifyContent: "center" },
  promoBT: { color: "#2A1D9E", fontSize: 16, fontWeight: "800" },
});
