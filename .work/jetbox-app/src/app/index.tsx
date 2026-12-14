// Inbox: the current address on top, its messages below, refreshed every 5 seconds.
import { useCallback, useEffect, useRef, useState } from "react";
import { AppState, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
import { Stack, router, useFocusEffect } from "expo-router";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import { C, DOMAIN } from "../lib/theme";
import { inbox, Msg } from "../lib/api";
import { load, randomName, subscribe, use } from "../lib/store";
import { findCode, sender, when } from "../lib/code";
import { ask, status } from "../lib/push";

export default function Inbox() {
  const [local, setLocal] = useState("");
  const [seen, setSeen] = useState<number[]>([]);
  const [msgs, setMsgs] = useState<Msg[] | null>(null);
  const [state, setState] = useState<"ok" | "busy" | "off">("ok");
  const [copied, setCopied] = useState("");
  const [notif, setNotif] = useState<"granted" | "denied" | "ask">("denied");
  const focused = useRef(true);
  useEffect(() => { status().then(setNotif).catch(() => {}); }, []);
  const addr = local ? `${local}@${DOMAIN}` : "";

  // First launch: create a random address.
  useEffect(() => {
    const sync = async () => {
      const s = await load();
      if (!s.current) { const n = randomName(); await use(n); return; }
      setLocal(s.current); setSeen(s.seen[s.current] || []);
    };
    sync();
    return subscribe(sync);
  }, []);

  const refresh = useCallback(async () => {
    if (!local) return;
    setState("busy");
    try { const m = await inbox(local); setMsgs(m); setState("ok"); }
    catch (_) { setState("off"); }
  }, [local]);

  useEffect(() => { setMsgs(null); refresh(); }, [local]);
  useFocusEffect(useCallback(() => { focused.current = true; refresh(); return () => { focused.current = false; }; }, [refresh]));
  useEffect(() => {
    const t = setInterval(() => { if (focused.current && AppState.currentState === "active") refresh(); }, 5000);
    const a = AppState.addEventListener("change", (st) => { if (st === "active") refresh(); });
    return () => { clearInterval(t); a.remove(); };
  }, [refresh]);

  const copy = async (text: string, what: string) => {
    await Clipboard.setStringAsync(text);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setCopied(what); setTimeout(() => setCopied(""), 1500);
  };
  const fresh = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    const n = randomName(); await use(n);
  };

  const head = (
    <View>
      <View style={s.hero}>
        <Text style={s.small}>Your temporary address</Text>
        <Pressable accessibilityRole="button" accessibilityLabel={"Copy " + addr} onPress={() => copy(addr, "addr")}>
          <Text style={s.addr} adjustsFontSizeToFit numberOfLines={1} minimumFontScale={0.6}>
            {local}<Text style={{ color: C.mist }}>@{DOMAIN}</Text>
          </Text>
        </Pressable>
        <View style={s.row}>
          <Pressable accessibilityRole="button" onPress={() => copy(addr, "addr")} style={({ pressed }) => [s.btn, s.sun, pressed && { opacity: 0.7 }]}>
            <Text style={[s.btnT, { color: C.navy }]}>{copied === "addr" ? "Copied ✓" : "Copy"}</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={fresh} style={({ pressed }) => [s.btn, s.dark, pressed && { opacity: 0.7 }]}>
            <Text style={[s.btnT, { color: C.white }]}>New address</Text>
          </Pressable>
        </View>
        <Pressable accessibilityRole="button" onPress={() => router.push("/addresses")} hitSlop={8}>
          <Text style={s.link}>My addresses · choose a name</Text>
        </Pressable>
      </View>
      {notif === "ask" && (
        <View style={s.notif}>
          <Text style={s.notifT}>Get notified when an email arrives</Text>
          <Text style={s.notifS}>See codes and links right away, even when the app is closed.</Text>
          <View style={s.row}>
            <Pressable accessibilityRole="button" onPress={async () => { await ask(); setNotif(await status()); }} style={({ pressed }) => [s.btn, s.sun, pressed && { opacity: 0.7 }]}>
              <Text style={[s.btnT, { color: C.navy }]}>Turn on</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={async () => { const AS = (await import("@react-native-async-storage/async-storage")).default; await AS.setItem("jetbox:asked", "1"); setNotif("denied"); }} style={({ pressed }) => [s.btn, { backgroundColor: C.panel }, pressed && { opacity: 0.7 }]}>
              <Text style={[s.btnT, { color: C.navy }]}>Not now</Text>
            </Pressable>
          </View>
        </View>
      )}
      <View style={s.bar}>
        <Text style={s.barT}>Inbox</Text>
        <Text style={s.barS}>{state === "off" ? "offline" : state === "busy" ? "checking..." : "live"}</Text>
      </View>
    </View>
  );

  return (
    <View style={{ flex: 1 }}>
      <Stack.Screen options={{ headerRight: () => (
        <Pressable accessibilityRole="button" accessibilityLabel="About" onPress={() => router.push("/about")} hitSlop={10}>
          <Text style={{ color: C.white, fontSize: 20, fontWeight: "800" }}>ⓘ</Text>
        </Pressable>
      ) }} />
      <FlatList
        data={msgs || []}
        keyExtractor={(m) => String(m.id)}
        ListHeaderComponent={head}
        contentContainerStyle={{ paddingBottom: 40 }}
        refreshControl={<RefreshControl refreshing={false} onRefresh={refresh} tintColor={C.navy} />}
        ListEmptyComponent={
          <View style={s.empty}>
            <Text style={s.emptyT}>{msgs === null ? "Loading..." : "No emails yet"}</Text>
            {msgs !== null && <Text style={s.emptyS}>Use the address above on any site. Codes and links show up here within seconds. Emails are kept 10 days.</Text>}
          </View>
        }
        renderItem={({ item }) => {
          const code = findCode(item.subject, item.preview);
          const who = sender(item.from);
          const unread = !seen.includes(item.id);
          return (
            <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: "/message/[id]", params: { id: String(item.id) } })}
              style={({ pressed }) => [s.item, pressed && { backgroundColor: C.panel }]}>
              <View style={s.itemTop}>
                {unread && <View style={s.dot} />}
                <Text style={[s.from, unread && { fontWeight: "800" }]} numberOfLines={1}>{who.name || who.mail}</Text>
                <Text style={s.time}>{when(item.at)}</Text>
              </View>
              <Text style={[s.subj, unread && { fontWeight: "700" }]} numberOfLines={1}>{item.subject || "(no subject)"}</Text>
              <Text style={s.prev} numberOfLines={2}>{item.preview}</Text>
              {code && (
                <Pressable accessibilityRole="button" onPress={() => copy(code, "c" + item.id)} style={({ pressed }) => [s.code, pressed && { opacity: 0.7 }]}>
                  <Text style={s.codeT}>{copied === "c" + item.id ? "Code copied ✓" : `Copy code ${code}`}</Text>
                </Pressable>
              )}
            </Pressable>
          );
        }}
      />
    </View>
  );
}

const s = StyleSheet.create({
  hero: { backgroundColor: C.navy, paddingHorizontal: 20, paddingTop: 18, paddingBottom: 20 },
  small: { color: C.sky, fontSize: 14, fontWeight: "600", marginBottom: 6 },
  addr: { color: C.white, fontSize: 26, fontWeight: "800", letterSpacing: -0.3 },
  row: { flexDirection: "row", gap: 10, marginTop: 16 },
  btn: { flex: 1, minHeight: 50, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  sun: { backgroundColor: C.sun },
  dark: { backgroundColor: C.line2 },
  btnT: { fontSize: 16, fontWeight: "800" },
  link: { color: C.sky, fontSize: 14, fontWeight: "600", marginTop: 14, textDecorationLine: "underline" },
  notif: { backgroundColor: C.white, margin: 16, marginBottom: 0, padding: 16, borderRadius: 16, borderWidth: 1, borderColor: C.line },
  notifT: { fontSize: 17, fontWeight: "800", color: C.text },
  notifS: { fontSize: 14, color: C.soft, marginTop: 4, lineHeight: 19 },
  bar: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", paddingHorizontal: 20, paddingTop: 18, paddingBottom: 8 },
  barT: { fontSize: 20, fontWeight: "800", color: C.text },
  barS: { fontSize: 13, color: C.soft, fontWeight: "600" },
  empty: { paddingHorizontal: 28, paddingTop: 40, alignItems: "center" },
  emptyT: { fontSize: 18, fontWeight: "800", color: C.text, marginBottom: 8 },
  emptyS: { fontSize: 15, color: C.soft, textAlign: "center", lineHeight: 22 },
  item: { backgroundColor: C.white, paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.line },
  itemTop: { flexDirection: "row", alignItems: "center", marginBottom: 2 },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: C.blue, marginRight: 8 },
  from: { flex: 1, fontSize: 16, color: C.text, fontWeight: "600" },
  time: { fontSize: 13, color: C.soft, marginLeft: 8 },
  subj: { fontSize: 15, color: C.text, marginBottom: 2 },
  prev: { fontSize: 14, color: C.soft, lineHeight: 19 },
  code: { alignSelf: "flex-start", marginTop: 10, backgroundColor: C.sun, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8 },
  codeT: { fontSize: 15, fontWeight: "800", color: C.navy },
});
