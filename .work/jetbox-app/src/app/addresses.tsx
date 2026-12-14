// The addresses used on this phone, and choosing a name.
import { useEffect, useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { C, DOMAIN } from "../lib/theme";
import { Button, Card } from "../lib/ui";
import { isFree } from "../lib/api";
import { Box, forget, load, okName, randomName, subscribe, use } from "../lib/store";

export default function Addresses() {
  const [boxes, setBoxes] = useState<Box[]>([]);
  const [current, setCurrent] = useState("");
  const [name, setName] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const sync = async () => { const s = await load(); setBoxes(s.boxes); setCurrent(s.current); };
    sync();
    return subscribe(sync);
  }, []);

  const pick = async (l: string) => { await use(l); router.back(); };
  const fresh = async () => { const n = randomName(); await use(n); router.back(); };
  const choose = async () => {
    const n = name.trim().toLowerCase().replace(/@.*$/, "");
    if (!okName(n)) { setMsg("Use 3 to 40 characters: letters, numbers, dots, dashes or underscores."); return; }
    setBusy(true); setMsg("");
    const free = await isFree(n);
    setBusy(false);
    if (!free) { setMsg("This name is taken. Try another one."); return; }
    await use(n); setName(""); router.back();
  };
  const drop = (l: string) => Alert.alert("Remove this address?", `${l}@${DOMAIN} will be removed from this list. You can add it back later by choosing the same name.`, [
    { text: "Cancel", style: "cancel" },
    { text: "Remove", style: "destructive", onPress: () => forget(l) },
  ]);

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <Button title="New random address" onPress={fresh} style={{ marginBottom: 14 }} />

        <Card>
          <Text style={s.h}>Choose a name</Text>
          <View style={s.field}>
            <TextInput value={name} onChangeText={(t) => { setName(t); setMsg(""); }} placeholder="yourname" placeholderTextColor={C.mist}
              autoCapitalize="none" autoCorrect={false} keyboardType="email-address" returnKeyType="done" onSubmitEditing={choose} style={s.input} />
            <Text style={s.dom}>@{DOMAIN}</Text>
          </View>
          {!!msg && <Text style={s.err}>{msg}</Text>}
          <Button title={busy ? "Checking..." : "Use this address"} kind="sun" onPress={choose} disabled={busy || !name.trim()} />
          <Text style={s.note}>Anyone who types the same name can read its inbox. For sign ups, a random address is more private.</Text>
        </Card>

        {boxes.length > 0 && <Text style={s.h2}>On this iPhone</Text>}
        {boxes.map((b) => (
          <Pressable key={b.local} accessibilityRole="button" onPress={() => pick(b.local)} onLongPress={() => drop(b.local)}
            style={({ pressed }) => [s.row, b.local === current && s.on, pressed && { opacity: 0.7 }]}>
            <Text style={s.addr} numberOfLines={1}>{b.local}<Text style={{ color: C.soft }}>@{DOMAIN}</Text></Text>
            {b.local === current ? <Text style={s.badge}>In use</Text> : (
              <Pressable accessibilityRole="button" accessibilityLabel="Remove" onPress={() => drop(b.local)} hitSlop={10}><Text style={s.x}>✕</Text></Pressable>
            )}
          </Pressable>
        ))}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  h: { fontSize: 18, fontWeight: "800", color: C.text, marginBottom: 10 },
  h2: { fontSize: 15, fontWeight: "800", color: C.soft, marginTop: 6, marginBottom: 8 },
  field: { flexDirection: "row", alignItems: "center", backgroundColor: C.panel, borderRadius: 12, paddingHorizontal: 14, minHeight: 50, marginBottom: 10 },
  input: { flex: 1, minWidth: 0, fontSize: 17, color: C.text, paddingVertical: 10 },
  dom: { fontSize: 16, color: C.soft, fontWeight: "600" },
  err: { color: C.red, fontSize: 14, marginBottom: 10 },
  note: { color: C.soft, fontSize: 13, lineHeight: 18, marginTop: 10 },
  row: { flexDirection: "row", alignItems: "center", backgroundColor: C.white, borderRadius: 14, borderWidth: 1, borderColor: C.line, paddingHorizontal: 14, minHeight: 54, marginBottom: 8 },
  on: { borderColor: C.navy, borderWidth: 2 },
  addr: { flex: 1, fontSize: 16, fontWeight: "700", color: C.text },
  badge: { fontSize: 12, fontWeight: "800", color: C.navy, backgroundColor: C.sun, borderRadius: 8, overflow: "hidden", paddingHorizontal: 8, paddingVertical: 3 },
  x: { fontSize: 16, color: C.soft, paddingLeft: 10 },
});
