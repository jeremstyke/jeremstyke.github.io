// One email: sender, subject, verification code, the email itself, attachments.
import { useEffect, useState } from "react";
import { createElement } from "react";
import { ActivityIndicator, Alert, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Stack, router, useLocalSearchParams } from "expo-router";
import { WebView } from "react-native-webview";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import * as Sharing from "expo-sharing";
import { File, Paths } from "expo-file-system";
import { C, F } from "../../lib/theme";
import { attUrl, authHeaders, Full, message, remove } from "../../lib/api";
import { load, markSeen } from "../../lib/store";
import { findCode, sender } from "../../lib/code";

const esc = (x: string) => String(x || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" } as Record<string, string>)[c]);
const linkify = (t: string) => esc(t).replace(/https?:\/\/[^\s<]+/g, (u) => `<a href="${u}">${u}</a>`).replace(/\n/g, "<br>");

function page(m: Full) {
  const body = m.html || `<div style="white-space:normal">${linkify(m.text || "")}</div>`;
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src * data:; style-src 'unsafe-inline' *; font-src *">
<style>body{margin:0;padding:16px;font:16px -apple-system,system-ui,sans-serif;color:#16213b;word-wrap:break-word;overflow-wrap:anywhere}img{max-width:100%;height:auto}table{max-width:100%!important}a{color:#2852b8}</style>
</head><body>${body}</body></html>`;
}
const size = (n: number) => n < 1024 ? n + " B" : n < 1048576 ? Math.round(n / 1024) + " KB" : (n / 1048576).toFixed(1) + " MB";

export default function Message() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [local, setLocal] = useState("");
  const [m, setM] = useState<Full | null>(null);
  const [err, setErr] = useState(false);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState<number | null>(null);

  useEffect(() => {
    (async () => {
      const s = await load(); setLocal(s.current);
      try { const r = await message(s.current, Number(id)); setM(r); markSeen(s.current, r.id); }
      catch (_) { setErr(true); }
    })();
  }, [id]);

  const del = () => Alert.alert("Delete this email?", "", [
    { text: "Cancel", style: "cancel" },
    { text: "Delete", style: "destructive", onPress: async () => { await remove(local, Number(id)).catch(() => {}); router.back(); } },
  ]);

  const open = async (a: { id: number; name: string }) => {
    setBusy(a.id);
    try {
      const name = a.name.replace(/[\\/:*?"<>|]/g, "_") || "attachment";
      const dest = new File(Paths.cache, `${a.id}-${name}`);
      if (dest.exists) dest.delete();
      const f = await File.downloadFileAsync(attUrl(local, a.id), dest, { headers: await authHeaders() });
      if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(f.uri, { dialogTitle: a.name });
    } catch (_) { Alert.alert("Could not open the attachment", "Check your connection and try again."); }
    setBusy(null);
  };

  if (err) return <View style={s.center}><Text style={s.soft}>This email is no longer available.</Text></View>;
  if (!m) return <View style={s.center}><ActivityIndicator color={C.navy} /></View>;
  const who = sender(m.from);
  const code = findCode(m.subject, m.text);

  return (
    <View style={{ flex: 1, backgroundColor: C.white }}>
      <Stack.Screen options={{ headerRight: () => (
        <Pressable accessibilityRole="button" onPress={del} hitSlop={10}><Text style={{ color: C.white, fontWeight: "700", fontSize: 16 }}>Delete</Text></Pressable>
      ) }} />
      <View style={s.head}>
        <Text style={s.subj} selectable>{m.subject || "(no subject)"}</Text>
        <Text style={s.from} selectable numberOfLines={1}>{who.name}{who.mail && who.mail !== who.name ? <Text style={s.soft}>  {who.mail}</Text> : null}</Text>
        <Text style={s.date}>{new Date(m.at).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}</Text>
        {code && (
          <Pressable accessibilityRole="button" onPress={async () => { await Clipboard.setStringAsync(code); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 1500); }}
            style={({ pressed }) => [s.code, pressed && { opacity: 0.7 }]}>
            <Text style={s.codeT}>{copied ? "Copied ✓" : code}</Text>{!copied && <Text style={s.codeS}>Tap to copy</Text>}
          </Pressable>
        )}
        {m.atts.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 10 }}>
            {m.atts.map((a) => (
              <Pressable key={a.id} accessibilityRole="button" onPress={() => open(a)} style={({ pressed }) => [s.att, pressed && { opacity: 0.7 }]}>
                <Text style={s.attT} numberOfLines={1}>📎 {a.name}</Text>
                <Text style={s.attS}>{busy === a.id ? "opening..." : size(a.size)}</Text>
              </Pressable>
            ))}
          </ScrollView>
        )}
      </View>
      {Platform.OS === "web" ? createElement("iframe", { srcDoc: page(m), style: { flex: 1, border: 0, width: "100%", height: "100%", background: "#fff" } }) : <WebView
        originWhitelist={["*"]}
        source={{ html: page(m) }}
        style={{ flex: 1, backgroundColor: C.white }}
        javaScriptEnabled={false}
        setSupportMultipleWindows={false}
        onShouldStartLoadWithRequest={(r) => {
          if (r.url === "about:blank" || r.url.startsWith("data:") || r.navigationType === "other") return true;
          if (/^(https?|mailto|tel):/i.test(r.url)) Linking.openURL(r.url).catch(() => {});
          return false;
        }}
      />}
    </View>
  );
}

const s = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24 },
  head: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: C.line, backgroundColor: C.white },
  subj: { fontFamily: F.title, fontSize: 22, color: C.text, marginBottom: 6, letterSpacing: -0.3 },
  from: { fontSize: 15, fontWeight: "700", color: C.text },
  soft: { color: C.soft, fontWeight: "400", fontSize: 14 },
  date: { fontSize: 13, color: C.soft, marginTop: 2 },
  code: { alignSelf: "flex-start", flexDirection: "row", alignItems: "center", marginTop: 12, backgroundColor: C.sun, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10 },
  codeT: { fontFamily: "Menlo", fontSize: 20, fontWeight: "800", letterSpacing: 2, color: C.navy },
  codeS: { fontSize: 12, fontWeight: "700", color: C.navy, opacity: 0.7, marginLeft: 10 },
  att: { backgroundColor: C.panel, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, marginRight: 8, maxWidth: 220 },
  attT: { fontSize: 14, fontWeight: "700", color: C.text },
  attS: { fontSize: 12, color: C.soft, marginTop: 2 },
});
