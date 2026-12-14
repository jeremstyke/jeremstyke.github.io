// Liste des pays avec recherche.
import React, { useMemo, useState } from "react";
import { View, Text, TextInput, Pressable, FlatList, Modal } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { COUNTRIES, flag } from "../lib/countries";
import { C, F } from "../lib/theme";

export const PRIVACY = "https://jeremstyke.github.io/oneplanettap/privacy/";

export function CountryPicker({ visible, onClose, onPick }: { visible: boolean; onClose: () => void; onPick: (cc: string) => void }) {
  const [q, setQ] = useState("");
  const ins = useSafeAreaInsets();
  const list = useMemo(() => COUNTRIES.filter(([, n]) => n.toLowerCase().includes(q.trim().toLowerCase())), [q]);
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose} presentationStyle="pageSheet">
      <View style={{ flex: 1, backgroundColor: C.deep, paddingTop: 18 }}>
        <View style={{ flexDirection: "row", alignItems: "center", paddingHorizontal: 18, gap: 12 }}>
          <TextInput value={q} onChangeText={setQ} placeholder="Search your country" placeholderTextColor={C.mute} autoFocus style={{ flex: 1, backgroundColor: C.panel, color: C.text, borderRadius: 14, padding: 14, fontFamily: F.body, fontSize: 16 }} />
          <Text onPress={onClose} style={{ color: C.cyan, fontFamily: F.bodyX, fontSize: 16 }}>Close</Text>
        </View>
        <FlatList data={list} keyExtractor={(x) => x[0]} keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 18, paddingBottom: ins.bottom + 20 }}
          renderItem={({ item: [cc, n] }) => (
            <Pressable onPress={() => { onPick(cc); onClose(); }} style={({ pressed }) => ({ flexDirection: "row", alignItems: "center", gap: 14, paddingVertical: 12, opacity: pressed ? 0.6 : 1 })}>
              <Text style={{ fontSize: 26 }}>{flag(cc)}</Text><Text style={{ color: C.text, fontFamily: F.body, fontSize: 17 }}>{n}</Text>
            </Pressable>
          )} />
      </View>
    </Modal>
  );
}

