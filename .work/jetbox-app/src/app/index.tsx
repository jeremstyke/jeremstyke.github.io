// Inbox: the current address on top, its messages below, refreshed every 5 seconds.
import { useCallback, useEffect, useRef, useState } from "react";
import { AppState, FlatList, Image, KeyboardAvoidingView, Modal, Platform, Pressable, RefreshControl, StyleSheet, Text, TextInput, View } from "react-native";
import { Stack, router, useFocusEffect } from "expo-router";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import { C, DOMAIN, F } from "../lib/theme";
import { inbox, Msg, report } from "../lib/api";
import { load, randomName, subscribe, use } from "../lib/store";
import { findCode, sender, when } from "../lib/code";
import { ask, status } from "../lib/push";
import AsyncStorage from "@react-native-async-storage/async-storage";

const LOGO = require("../../assets/icon.png");
const TINTS = ["#2852b8", "#1d7a4b", "#b4472c", "#6b46c1", "#0e7490", "#a16207"];
const tint = (t: string) => TINTS[[...t].reduce((a, c) => a + c.charCodeAt(0), 0) % TINTS.length];

export default function Inbox() {
  const [local, setLocal] = useState("");
  const [seen, setSeen] = useState<number[]>([]);
  const [msgs, setMsgs] = useState<Msg[] | null>(null);
  const [state, setState] = useState<"ok" | "busy" | "off">("ok");
  const [copied, setCopied] = useState("");
  const [notif, setNotif] = useState<"granted" | "denied" | "ask">("denied");
  const [rep, setRep] = useState<"" | "open" | "busy" | "sent">("");
  const [site, setSite] = useState("");
  const [repErr, setRepErr] = useState("");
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

  const sendReport = async () => {
    if (!site.trim()) { setRepErr("Type the site, for example netflix.com"); return; }
    setRep("busy"); setRepErr("");
    try { await report(site.trim(), local); setRep("sent"); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); }
    catch (e: any) { setRep("open"); setRepErr(e?.message === "site" ? "Type the site address, for example netflix.com" : "No connection, try again"); }
  };
  const closeReport = () => { setRep(""); setSite(""); setRepErr(""); };

  const head = (
    <View>
      <View style={s.hero}>
        <View style={s.glow} />
        <Text style={s.kicker}>Your temp address</Text>
        <Pressable accessibilityRole="button" accessibilityLabel={"Copy " + addr} onPress={() => copy(addr, "addr")} style={({ pressed }) => [s.addrBox, pressed && { opacity: 0.85 }]}>
          <Text style={s.addr} adjustsFontSizeToFit numberOfLines={1} minimumFontScale={0.55}>{local}</Text>
          <Text style={s.dom}>@{DOMAIN}</Text>
        </Pressable>
        <View style={s.row}>
          <Pressable accessibilityRole="button" onPress={() => copy(addr, "addr")} style={({ pressed }) => [s.btn, s.sun, pressed && { opacity: 0.75 }]}>
            <Text style={[s.btnT, { color: C.navy }]}>{copied === "addr" ? "Copied ✓" : "Copy address"}</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="New address" onPress={fresh} style={({ pressed }) => [s.btn, s.ghost, pressed && { opacity: 0.75 }]}>
            <Text style={[s.btnT, { color: C.white }]}>New</Text>
          </Pressable>
        </View>
        <Pressable accessibilityRole="button" onPress={() => router.push("/addresses")} hitSlop={8} style={s.linkRow}>
          <Text style={s.link}>My addresses</Text><Text style={s.linkSep}>·</Text><Text style={s.link}>Choose a name</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => setRep("open")} hitSlop={8} style={s.repRow}>
          <Text style={s.repLink}>Address refused by a site? Tell us</Text>
        </Pressable>
      </View>
      {notif === "ask" && (
        <View style={s.notif}>
          <Text style={s.notifK}>New</Text>
          <Text style={s.notifT}>Get notified when an email arrives</Text>
          <Text style={s.notifS}>Codes and links on your lock screen, even when the app is closed.</Text>
          <View style={s.row}>
            <Pressable accessibilityRole="button" onPress={async () => { await ask(); setNotif(await status()); }} style={({ pressed }) => [s.btn, s.sun, pressed && { opacity: 0.75 }]}>
              <Text style={[s.btnT, { color: C.navy }]}>Turn on</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={async () => { await AsyncStorage.setItem("jetbox:asked", "1"); setNotif("denied"); }} style={({ pressed }) => [s.btn, s.ghost, pressed && { opacity: 0.75 }]}>
              <Text style={[s.btnT, { color: C.sky }]}>Not now</Text>
            </Pressable>
          </View>
        </View>
      )}
      <View style={s.bar}>
        <Text style={s.barT}>Inbox</Text>
        <View style={[s.pill, state === "off" && { borderColor: C.red }]}>
          <View style={[s.liveDot, { backgroundColor: state === "off" ? C.red : state === "busy" ? C.sun : C.live }]} />
          <Text style={s.pillT}>{state === "off" ? "Offline" : "Live"}</Text>
        </View>
      </View>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: C.ink }}>
      <Stack.Screen options={{
        headerTitle: () => (
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Image source={LOGO} style={{ width: 28, height: 28, borderRadius: 8, marginRight: 9 }} />
            <Text style={{ color: C.white, fontFamily: F.title, fontSize: 19 }}>Jetbox Mail</Text>
          </View>
        ),
        headerRight: () => (
          <Pressable accessibilityRole="button" accessibilityLabel="About" onPress={() => router.push("/about")} hitSlop={10} style={s.info}>
            <Text style={{ color: C.sky, fontSize: 15, fontWeight: "800" }}>i</Text>
          </Pressable>
        ),
      }} />
      <FlatList
        data={msgs || []}
        keyExtractor={(m) => String(m.id)}
        ListHeaderComponent={head}
        contentContainerStyle={{ paddingBottom: 48 }}
        refreshControl={<RefreshControl refreshing={false} onRefresh={refresh} tintColor={C.sky} />}
        ListEmptyComponent={
          <View style={s.empty}>
            <Image source={LOGO} style={s.emptyLogo} />
            <Text style={s.emptyT}>{msgs === null ? "Loading..." : "Waiting for emails"}</Text>
            {msgs !== null && <Text style={s.emptyS}>Use your address on any site. Codes and links land here within seconds. Emails are kept 10 days.</Text>}
          </View>
        }
        renderItem={({ item }) => {
          const code = findCode(item.subject, item.preview);
          const who = sender(item.from);
          const nm = who.name || who.mail || "?";
          const unread = !seen.includes(item.id);
          return (
            <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: "/message/[id]", params: { id: String(item.id) } })}
              style={({ pressed }) => [s.item, pressed && { transform: [{ scale: 0.99 }], opacity: 0.92 }]}>
              <View style={[s.av, { backgroundColor: tint(nm) }]}><Text style={s.avT}>{nm.trim().charAt(0).toUpperCase()}</Text></View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <View style={s.itemTop}>
                  <Text style={[s.from, unread && { fontWeight: "800" }]} numberOfLines={1}>{nm}</Text>
                  {unread && <View style={s.dot} />}
                  <Text style={s.time}>{when(item.at)}</Text>
                </View>
                <Text style={[s.subj, unread && { fontWeight: "700" }]} numberOfLines={1}>{item.subject || "(no subject)"}</Text>
                <Text style={s.prev} numberOfLines={2}>{item.preview}</Text>
                {code && (
                  <Pressable accessibilityRole="button" accessibilityLabel={"Copy code " + code} onPress={() => copy(code, "c" + item.id)} style={({ pressed }) => [s.code, pressed && { opacity: 0.75 }]}>
                    <Text style={s.codeT}>{copied === "c" + item.id ? "Copied ✓" : code}</Text>
                    {copied !== "c" + item.id && <Text style={s.codeS}>Tap to copy</Text>}
                  </Pressable>
                )}
              </View>
            </Pressable>
          );
        }}
      />
      <Modal visible={!!rep} transparent animationType="fade" onRequestClose={closeReport}>
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={s.mBack}>
          <View style={s.mCard}>
            {rep === "sent" ? (
              <>
                <Text style={s.mT}>Thanks, we got it</Text>
                <Text style={s.mS}>We check refused sites to keep Jetbox Mail working. In the meantime, a new address sometimes goes through.</Text>
                <View style={s.row}>
                  <Pressable accessibilityRole="button" onPress={async () => { closeReport(); await fresh(); }} style={({ pressed }) => [s.btn, s.sun, { flex: 1 }, pressed && { opacity: 0.75 }]}>
                    <Text style={[s.btnT, { color: C.navy }]}>New address</Text>
                  </Pressable>
                  <Pressable accessibilityRole="button" onPress={closeReport} style={({ pressed }) => [s.btn, s.ghost, pressed && { opacity: 0.75 }]}>
                    <Text style={[s.btnT, { color: C.white }]}>Close</Text>
                  </Pressable>
                </View>
              </>
            ) : (
              <>
                <Text style={s.mT}>Which site refused your address?</Text>
                <Text style={s.mS}>Some sites block temporary email addresses. Tell us which one, we will look into it.</Text>
                <TextInput value={site} onChangeText={(t) => { setSite(t); setRepErr(""); }} placeholder="example.com" placeholderTextColor={C.mist} autoCapitalize="none" autoCorrect={false} keyboardType="url" returnKeyType="send" onSubmitEditing={sendReport} autoFocus style={s.mIn} />
                {!!repErr && <Text style={s.mErr}>{repErr}</Text>}
                <View style={s.row}>
                  <Pressable accessibilityRole="button" disabled={rep === "busy"} onPress={sendReport} style={({ pressed }) => [s.btn, s.sun, { flex: 1 }, (pressed || rep === "busy") && { opacity: 0.75 }]}>
                    <Text style={[s.btnT, { color: C.navy }]}>{rep === "busy" ? "Sending..." : "Send"}</Text>
                  </Pressable>
                  <Pressable accessibilityRole="button" onPress={closeReport} style={({ pressed }) => [s.btn, s.ghost, pressed && { opacity: 0.75 }]}>
                    <Text style={[s.btnT, { color: C.white }]}>Cancel</Text>
                  </Pressable>
                </View>
              </>
            )}
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  hero: { marginHorizontal: 16, marginTop: 6, padding: 20, borderRadius: 24, backgroundColor: C.deep, borderWidth: 1, borderColor: C.line2, overflow: "hidden" },
  glow: { position: "absolute", width: 220, height: 220, borderRadius: 110, backgroundColor: C.sun, opacity: 0.07, top: -90, right: -70 },
  kicker: { color: C.sun, fontSize: 13, fontWeight: "800", letterSpacing: 0.3, marginBottom: 10 },
  addrBox: { backgroundColor: C.ink, borderRadius: 16, paddingHorizontal: 16, paddingVertical: 14, borderWidth: 1, borderColor: C.line2 },
  addr: { color: C.white, fontFamily: F.title, fontSize: 30, letterSpacing: -0.5 },
  dom: { color: C.mist, fontFamily: F.semi, fontSize: 17, marginTop: 2 },
  row: { flexDirection: "row", gap: 10, marginTop: 14 },
  btn: { minHeight: 50, borderRadius: 14, alignItems: "center", justifyContent: "center", paddingHorizontal: 18 },
  sun: { backgroundColor: C.sun, flex: 1 },
  ghost: { borderWidth: 1, borderColor: C.dash },
  btnT: { fontSize: 16, fontWeight: "800" },
  linkRow: { flexDirection: "row", alignItems: "center", marginTop: 14, alignSelf: "flex-start" },
  repRow: { marginTop: 10, alignSelf: "flex-start" },
  repLink: { color: C.mist, fontSize: 13.5, fontWeight: "600", textDecorationLine: "underline" },
  mBack: { flex: 1, backgroundColor: "rgba(5,10,25,0.72)", justifyContent: "center", padding: 20 },
  mCard: { backgroundColor: C.deep, borderRadius: 22, padding: 22, borderWidth: 1, borderColor: C.dash },
  mT: { color: C.white, fontFamily: F.title, fontSize: 21 },
  mS: { color: C.sky, fontSize: 14.5, lineHeight: 20, marginTop: 6 },
  mIn: { marginTop: 16, minHeight: 50, borderRadius: 14, borderWidth: 1, borderColor: C.dash, backgroundColor: C.ink, color: C.white, fontSize: 17, paddingHorizontal: 14 },
  mErr: { color: "#ff9b8a", fontSize: 13.5, marginTop: 8 },
  link: { color: C.sky, fontSize: 14, fontWeight: "700", textDecorationLine: "underline" },
  linkSep: { color: C.mist, marginHorizontal: 8 },
  notif: { marginHorizontal: 16, marginTop: 14, padding: 18, borderRadius: 18, backgroundColor: C.deep, borderWidth: 1, borderStyle: "dashed", borderColor: C.dash },
  notifK: { color: C.sun, fontSize: 12.5, fontWeight: "800", marginBottom: 4 },
  notifT: { color: C.white, fontFamily: F.title, fontSize: 19 },
  notifS: { color: C.sky, fontSize: 14, marginTop: 4, lineHeight: 19 },
  bar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingTop: 22, paddingBottom: 10 },
  barT: { fontFamily: F.title, fontSize: 24, color: C.white, letterSpacing: -0.3 },
  pill: { flexDirection: "row", alignItems: "center", borderRadius: 999, borderWidth: 1, borderColor: C.line2, paddingHorizontal: 10, paddingVertical: 5 },
  liveDot: { width: 8, height: 8, borderRadius: 4, marginRight: 6 },
  pillT: { color: C.sky, fontSize: 12.5, fontWeight: "700" },
  info: { width: 28, height: 28, borderRadius: 14, borderWidth: 1.5, borderColor: C.dash, alignItems: "center", justifyContent: "center" },
  empty: { marginHorizontal: 16, marginTop: 4, paddingVertical: 34, paddingHorizontal: 24, alignItems: "center", borderRadius: 20, borderWidth: 1, borderStyle: "dashed", borderColor: C.dash },
  emptyLogo: { width: 64, height: 64, borderRadius: 16, marginBottom: 14 },
  emptyT: { fontFamily: F.title, fontSize: 20, color: C.white, marginBottom: 6 },
  emptyS: { fontSize: 15, color: C.sky, textAlign: "center", lineHeight: 21 },
  item: { flexDirection: "row", gap: 12, backgroundColor: C.white, marginHorizontal: 16, marginBottom: 10, padding: 14, borderRadius: 18 },
  av: { width: 42, height: 42, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  avT: { color: C.white, fontFamily: F.title, fontSize: 19 },
  itemTop: { flexDirection: "row", alignItems: "center", marginBottom: 2 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: C.blue, marginLeft: 6 },
  from: { flexShrink: 1, fontSize: 16, color: C.text, fontWeight: "600" },
  time: { fontSize: 13, color: C.soft, marginLeft: "auto", paddingLeft: 8 },
  subj: { fontSize: 15, color: C.text, marginBottom: 2 },
  prev: { fontSize: 14, color: C.soft, lineHeight: 19 },
  code: { alignSelf: "flex-start", flexDirection: "row", alignItems: "center", marginTop: 10, backgroundColor: C.sun, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 6 },
  codeT: { fontFamily: "Menlo", fontSize: 20, fontWeight: "800", letterSpacing: 3, color: C.navy },
  codeS: { fontSize: 12, fontWeight: "700", color: C.navy, opacity: 0.7, marginLeft: 10 },
});
