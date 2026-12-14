// Profil : pseudo, pays, statistiques, collection des saisons, confidentialité et suppression du compte.
import React, { useState } from "react";
import { View, Text, ScrollView, TextInput, Alert, Linking, Share } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import * as StoreReview from "expo-store-review";
import { Space, Card, H1, Label, Button } from "../../components/ui";
import { World } from "../../components/World";
import { CountryPicker, PRIVACY } from "../../components/CountryPicker";
import { useGame } from "../../lib/game";
import { NAME, flag } from "../../lib/countries";
import { rename, moveCountry, deleteAccount } from "../../lib/api";
import { C, F, fmt } from "../../lib/theme";
import { shareText } from "../../lib/share";

const ERR: Record<string, string> = { nick: "3 to 16 letters, numbers or _ only.", nick_bad: "Please pick another nickname.", nick_taken: "This nickname is taken.", wait: "You can change country once every 7 days." };

export default function MeScreen() {
  const { s, refresh } = useGame();
  const ins = useSafeAreaInsets();
  const [nick, setNick] = useState("");
  const [edit, setEdit] = useState(false);
  const [pick, setPick] = useState(false);
  const saveNick = async () => { try { await rename(nick.trim()); setEdit(false); refresh(); } catch (e) { Alert.alert("Nickname", ERR[(e as Error).message] || "Try again later."); } };
  const changeCc = (cc: string) => Alert.alert(`Play for ${NAME[cc]}?`, "You can change country once every 7 days. Points already given stay with your old country.", [
    { text: "Cancel", style: "cancel" }, { text: "Change", onPress: async () => { try { await moveCountry(cc); refresh(); } catch (e) { Alert.alert("Country", ERR[(e as Error).message] || "Try again later."); } } }]);
  const del = () => Alert.alert("Delete your account?", "Your nickname and stats are deleted for good. Points already given to your country stay, anonymous.", [
    { text: "Cancel", style: "cancel" }, { text: "Delete", style: "destructive", onPress: async () => { try { await deleteAccount(); router.replace("/welcome"); } catch { Alert.alert("Error", "Try again later."); } } }]);
  const cc = s?.country.cc || "";
  return (
    <Space>
      <ScrollView contentContainerStyle={{ padding: 18, paddingTop: ins.top + 14, paddingBottom: 30, gap: 14 }} keyboardShouldPersistTaps="handled">
        <H1>Me</H1>
        <Card style={{ gap: 12 }}>
          <Label>NICKNAME</Label>
          {edit ? (
            <View style={{ gap: 10 }}>
              <TextInput value={nick} onChangeText={(t) => setNick(t.replace(/\s/g, ""))} autoFocus maxLength={16} autoCapitalize="none" autoCorrect={false} accessibilityLabel="New nickname" style={{ backgroundColor: C.deep, color: C.text, borderRadius: 14, padding: 14, fontFamily: F.bodyX, fontSize: 18, borderWidth: 1, borderColor: C.line2 }} />
              <View style={{ flexDirection: "row", gap: 10 }}><Button title="Save" onPress={saveNick} /><Button title="Cancel" kind="ghost" onPress={() => setEdit(false)} /></View>
            </View>
          ) : (
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
              <Text style={{ color: C.text, fontFamily: F.display, fontSize: 24 }}>{s?.me.nick ?? "..."}</Text>
              <Text accessibilityRole="button" onPress={() => { setNick(s?.me.nick || ""); setEdit(true); }} style={{ color: C.cyan, fontFamily: F.bodyX, fontSize: 15, padding: 8 }}>Edit</Text>
            </View>
          )}
          <Label>COUNTRY</Label>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <Text style={{ color: C.text, fontFamily: F.bodyX, fontSize: 18 }}>{cc ? `${flag(cc)}  ${NAME[cc]}` : "..."}</Text>
            <Text accessibilityRole="button" onPress={() => setPick(true)} style={{ color: C.cyan, fontFamily: F.bodyX, fontSize: 15, padding: 8 }}>Change</Text>
          </View>
        </Card>
        {s ? (
          <Card style={{ flexDirection: "row", justifyContent: "space-between" }}>
            {[["All taps", fmt(s.me.taps)], ["This season", fmt(s.me.season_taps)], [`In ${cc}`, `#${s.me.rank_in_country}`]].map(([k, v]) => (
              <View key={k} style={{ alignItems: "center", flex: 1 }}><Text style={{ color: C.gold, fontFamily: F.display, fontSize: 22 }}>{v}</Text><Text style={{ color: C.soft, fontFamily: F.body, fontSize: 12 }}>{k}</Text></View>
            ))}
          </Card>
        ) : null}
        {s ? (
          <Card style={{ gap: 12 }}>
            <Label>SEASON COLLECTION</Label>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
              {s.seasons.map((x) => (
                <View key={x.id} style={{ width: "47%", alignItems: "center", backgroundColor: C.deep, borderRadius: 16, padding: 10, opacity: x.mine ? 1 : 0.45 }}>
                  <World object={x.object} size={84} p={x.done ? 1 : Math.min(1, s.season.total / s.season.goal)} />
                  <Text style={{ color: C.text, fontFamily: F.bodyX, fontSize: 13, textAlign: "center", marginTop: 4 }} numberOfLines={2}>{x.name}</Text>
                  <Text style={{ color: x.mine ? C.gold : C.mute, fontFamily: F.body, fontSize: 12 }}>{x.mine ? `${fmt(x.mine)} taps` : "Not joined"}{x.done && x.winner ? `  ·  won by ${flag(x.winner)}` : ""}</Text>
                </View>
              ))}
              {s.next ? (
                <View style={{ width: "47%", alignItems: "center", justifyContent: "center", borderRadius: 16, padding: 10, borderWidth: 1.5, borderStyle: "dashed", borderColor: C.line2, minHeight: 140 }}>
                  <Text style={{ color: C.soft, fontFamily: F.body, fontSize: 12 }}>NEXT SEASON</Text>
                  <Text style={{ color: C.text, fontFamily: F.bodyX, fontSize: 14, textAlign: "center", marginTop: 4 }}>{s.next.name}</Text>
                  <Text style={{ color: C.mute, fontFamily: F.body, fontSize: 12, textAlign: "center", marginTop: 4 }}>Unlocks when the world finishes this season</Text>
                </View>
              ) : null}
            </View>
          </Card>
        ) : null}
        <View style={{ gap: 10 }}>
          {s ? <View style={{ flexDirection: "row" }}><Button title="Invite friends" onPress={() => Share.share({ message: shareText(s) })} /></View> : null}
          <View style={{ flexDirection: "row" }}><Button title="Rate One Planet Tap" kind="ghost" onPress={() => StoreReview.requestReview().catch(() => {})} /></View>
        </View>
        <Text accessibilityRole="link" onPress={() => Linking.openURL(PRIVACY)} style={{ color: C.soft, fontFamily: F.body, fontSize: 14, textAlign: "center", textDecorationLine: "underline", marginTop: 6 }}>Privacy policy</Text>
        <Text accessibilityRole="button" onPress={del} style={{ color: C.red, fontFamily: F.bodyX, fontSize: 14, textAlign: "center", padding: 8 }}>Delete my account</Text>
      </ScrollView>
      <CountryPicker visible={pick} onClose={() => setPick(false)} onPick={changeCc} />
    </Space>
  );
}
