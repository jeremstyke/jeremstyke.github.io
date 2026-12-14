// Classement des pays de la saison, et les meilleurs joueurs de son pays.
import React from "react";
import { View, Text, ScrollView, Pressable, Alert, Share } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Space, Card, Bar, H1, Label, Button } from "../../components/ui";
import { useGame } from "../../lib/game";
import { NAME, flag } from "../../lib/countries";
import { report } from "../../lib/api";
import { C, F, fmt } from "../../lib/theme";
import { shareText } from "../../lib/share";

export default function Nations() {
  const { s } = useGame();
  const ins = useSafeAreaInsets();
  const list = s?.nations || [];
  const top = list[0]?.pts || 1;
  const cc = s?.country.cc;
  const signaler = (id: string, nick: string) => Alert.alert("Report this nickname?", `"${nick}" will be reviewed. Nicknames reported by several players are hidden.`, [
    { text: "Cancel", style: "cancel" }, { text: "Report", style: "destructive", onPress: () => report(id).then(() => Alert.alert("Thanks", "The nickname has been reported.")).catch(() => {}) }]);
  return (
    <Space>
      <ScrollView contentContainerStyle={{ padding: 18, paddingTop: ins.top + 14, paddingBottom: 30, gap: 14 }}>
        <H1>Nations</H1>
        <Text style={{ color: C.soft, fontFamily: F.body, fontSize: 15, marginTop: -8 }}>{s ? `Season ${s.season.id} · ${s.season.name}` : " "}</Text>
        <Card style={{ gap: 4, paddingVertical: 8 }}>
          {list.map((n, i) => {
            const mine = n.cc === cc;
            return (
              <View key={n.cc} accessible accessibilityLabel={`Rank ${i + 1}, ${NAME[n.cc]}, ${fmt(n.pts)} points`} style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 10, paddingHorizontal: 6, borderRadius: 14, backgroundColor: mine ? "rgba(255,200,61,0.10)" : "transparent" }}>
                <Text style={{ width: 30, textAlign: "center", color: i < 3 ? C.gold : C.soft, fontFamily: F.display, fontSize: 20 }}>{i + 1}</Text>
                <Text style={{ fontSize: 26 }}>{flag(n.cc)}</Text>
                <View style={{ flex: 1, gap: 6 }}>
                  <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                    <Text style={{ color: C.text, fontFamily: F.bodyX, fontSize: 16 }} numberOfLines={1}>{NAME[n.cc]}</Text>
                    <Text style={{ color: mine ? C.gold : C.text, fontFamily: F.display, fontSize: 16 }}>{fmt(n.pts)}</Text>
                  </View>
                  <Bar value={n.pts / top} color={mine ? C.gold : C.cyan} h={6} />
                </View>
              </View>
            );
          })}
          {!list.length ? <Text style={{ color: C.soft, fontFamily: F.body, padding: 8 }}>No points yet this season. Be the first to tap!</Text> : null}
        </Card>
        {s && list.length < 3 ? (
          <Card style={{ gap: 10 }}>
            <Text style={{ color: C.text, fontFamily: F.bodyX, fontSize: 17 }}>The ranking is just starting</Text>
            <Text style={{ color: C.soft, fontFamily: F.body, fontSize: 15, lineHeight: 21 }}>Only countries with real players show up here. Invite friends abroad and the country duels begin as soon as a second country plays.</Text>
            <View style={{ flexDirection: "row" }}><Button title="Invite friends" onPress={() => Share.share({ message: shareText(s) })} /></View>
          </Card>
        ) : null}
        {s ? (
          <Card style={{ gap: 6 }}>
            <Label>TOP TAPPERS OF {(NAME[cc || ""] || "").toUpperCase()}</Label>
            {s.top_players.map((x, i) => (
              <Pressable key={x.id} onLongPress={() => signaler(x.id, x.nick)} accessibilityHint="Long press to report this nickname" style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 8 }}>
                <Text style={{ width: 26, color: i < 3 ? C.gold : C.soft, fontFamily: F.display, fontSize: 17 }}>{i + 1}</Text>
                <Text style={{ flex: 1, color: x.nick === s.me.nick ? C.gold : C.text, fontFamily: F.bodyX, fontSize: 16 }} numberOfLines={1}>{x.nick}</Text>
                <Text style={{ color: C.text, fontFamily: F.display, fontSize: 16 }}>{fmt(x.taps)}</Text>
              </Pressable>
            ))}
            <Text style={{ color: C.mute, fontFamily: F.reg, fontSize: 12, marginTop: 4 }}>Long press a nickname to report it.</Text>
          </Card>
        ) : null}
      </ScrollView>
    </Space>
  );
}
