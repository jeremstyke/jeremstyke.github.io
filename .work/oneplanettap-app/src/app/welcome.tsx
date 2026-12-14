// Premier lancement : pseudo et pays. Pas d'e-mail, pas de mot de passe.
import React, { useState } from "react";
import { View, Text, TextInput, Pressable, KeyboardAvoidingView, Platform, Linking, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { getLocales } from "expo-localization";
import { router } from "expo-router";
import { Space, Button, Card, Label } from "../components/ui";
import { CountryPicker, PRIVACY } from "../components/CountryPicker";
import { Earth } from "../components/World";
import { NAME, flag } from "../lib/countries";
import { join } from "../lib/api";
import { C, F } from "../lib/theme";

const ERR: Record<string, string> = { nick: "3 to 16 letters, numbers or _ only.", nick_bad: "Please pick another nickname.", nick_taken: "This nickname is taken. Try another one.", rate: "Too many tries. Wait a bit and try again.", network: "No connection. Check your internet and try again." };
export default function Welcome() {
  const ins = useSafeAreaInsets();
  const loc = (getLocales()[0]?.regionCode || "US").toUpperCase();
  const [cc, setCc] = useState(NAME[loc] ? loc : "US");
  const [nick, setNick] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [pick, setPick] = useState(false);
  async function go() {
    setErr(""); const n = nick.trim();
    if (!/^[A-Za-z0-9_]{3,16}$/.test(n)) { setErr(ERR.nick); return; }
    setBusy(true);
    try { await join(n, cc); router.replace("/"); } catch (e) { setErr(ERR[(e as Error).message] || ERR.network); }
    setBusy(false);
  }
  return (
    <Space>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: 22, paddingTop: ins.top + 30, paddingBottom: ins.bottom + 24, flexGrow: 1 }} keyboardShouldPersistTaps="handled">
          <View style={{ alignItems: "center" }}><Earth size={190} p={0.5} /></View>
          <Text accessibilityRole="header" style={{ fontFamily: F.display, fontSize: 40, color: C.text, textAlign: "center", marginTop: 12 }}>One Planet Tap</Text>
          <Text style={{ fontFamily: F.body, fontSize: 17, color: C.soft, textAlign: "center", marginTop: 8, lineHeight: 24 }}>Every tap on the planet scores a point for your country. Climb the world ranking and win country duels.</Text>
          <Card style={{ marginTop: 26, gap: 10 }}>
            <Label>YOUR NICKNAME</Label>
            <TextInput value={nick} onChangeText={(t) => setNick(t.replace(/\s/g, ""))} placeholder="e.g. StarTapper" placeholderTextColor={C.mute} autoCapitalize="none" autoCorrect={false} maxLength={16} accessibilityLabel="Your nickname"
              style={{ backgroundColor: C.deep, color: C.text, borderRadius: 14, padding: 15, fontFamily: F.bodyX, fontSize: 18, borderWidth: 1, borderColor: C.line2 }} />
            <Label>YOUR COUNTRY</Label>
            <Pressable accessibilityRole="button" accessibilityLabel={"Country: " + NAME[cc] + ". Change"} onPress={() => setPick(true)} style={{ flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: C.deep, borderRadius: 14, padding: 13, borderWidth: 1, borderColor: C.line2 }}>
              <Text style={{ fontSize: 28 }}>{flag(cc)}</Text><Text style={{ flex: 1, color: C.text, fontFamily: F.bodyX, fontSize: 18 }}>{NAME[cc]}</Text><Text style={{ color: C.cyan, fontFamily: F.body }}>Change</Text>
            </Pressable>
            {err ? <Text style={{ color: C.red, fontFamily: F.body, fontSize: 15 }}>{err}</Text> : null}
            <View style={{ flexDirection: "row", marginTop: 6 }}><Button title={busy ? "Joining..." : "Start tapping"} onPress={go} disabled={busy} /></View>
          </Card>
          <Text style={{ color: C.mute, fontFamily: F.reg, fontSize: 13, textAlign: "center", marginTop: 18, lineHeight: 19 }}>No email, no password. Your nickname is public in the rankings.{"\n"}<Text style={{ color: C.soft, textDecorationLine: "underline" }} onPress={() => Linking.openURL(PRIVACY)}>Privacy policy</Text></Text>
        </ScrollView>
      </KeyboardAvoidingView>
      <CountryPicker visible={pick} onClose={() => setPick(false)} onPick={setCc} />
    </Space>
  );
}
