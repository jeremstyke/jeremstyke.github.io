// Duel de l'heure : son pays contre un pays voisin au classement. Sans adversaire, le défi du jour.
import React, { useEffect, useState } from "react";
import { View, Text, ScrollView, Share } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Space, Card, Bar, H1, Button, Label } from "../../components/ui";
import { useGame } from "../../lib/game";
import { NAME, flag } from "../../lib/countries";
import { C, F, fmt, short } from "../../lib/theme";
import { shareText } from "../../lib/share";

function Left({ until }: { until: string }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const ms = Math.max(0, new Date(until).getTime() - now), m = Math.floor(ms / 60000), sec = Math.floor((ms % 60000) / 1000);
  return <Text style={{ color: C.gold, fontFamily: F.display, fontSize: 22 }}>{m}:{String(sec).padStart(2, "0")}</Text>;
}

export default function Duel() {
  const { s } = useGame();
  const ins = useSafeAreaInsets();
  const d = s?.duel, cc = s?.country.cc || "";
  const [me, them, other] = d ? (d.a === cc ? [d.a_pts, d.b_pts, d.b] : [d.b_pts, d.a_pts, d.a]) : [0, 0, ""];
  const tot = me + them || 1;
  return (
    <Space>
      <ScrollView contentContainerStyle={{ padding: 18, paddingTop: ins.top + 14, paddingBottom: 30, gap: 14 }}>
        <H1>Country duel</H1>
        {d ? (
          <Card style={{ gap: 16, alignItems: "stretch" }}>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
              <View style={{ alignItems: "center", flex: 1 }}><Text style={{ fontSize: 54 }}>{flag(cc)}</Text><Text style={{ color: C.text, fontFamily: F.bodyX, fontSize: 16 }} numberOfLines={1}>{NAME[cc]}</Text><Text style={{ color: C.gold, fontFamily: F.display, fontSize: 28 }}>{fmt(me)}</Text></View>
              <Text style={{ color: C.soft, fontFamily: F.display, fontSize: 26 }}>VS</Text>
              <View style={{ alignItems: "center", flex: 1 }}><Text style={{ fontSize: 54 }}>{flag(other)}</Text><Text style={{ color: C.text, fontFamily: F.bodyX, fontSize: 16 }} numberOfLines={1}>{NAME[other]}</Text><Text style={{ color: C.cyan, fontFamily: F.display, fontSize: 28 }}>{fmt(them)}</Text></View>
            </View>
            <View style={{ flexDirection: "row", height: 14, borderRadius: 14, overflow: "hidden" }}>
              <View style={{ flex: me / tot || 0.5, backgroundColor: C.gold }} /><View style={{ flex: them / tot || 0.5, backgroundColor: C.cyan }} />
            </View>
            <View style={{ alignItems: "center", gap: 2 }}><Label>ENDS IN</Label><Left until={d.ends} /></View>
            <Text style={{ color: me >= them ? C.green : C.red, fontFamily: F.bodyX, fontSize: 17, textAlign: "center" }}>{me >= them ? `${NAME[cc]} is winning!` : `${NAME[cc]} needs ${fmt(them - me + 1)} taps to take the lead`}</Text>
            <View style={{ flexDirection: "row", gap: 10 }}><Button title="Tap now" onPress={() => router.navigate("/")} /><Button title="Rally friends" kind="ghost" onPress={() => s && Share.share({ message: shareText(s) })} /></View>
          </Card>
        ) : (
          <Card style={{ gap: 10 }}>
            <Text style={{ color: C.text, fontFamily: F.bodyX, fontSize: 18 }}>No rival this hour</Text>
            <Text style={{ color: C.soft, fontFamily: F.body, fontSize: 15, lineHeight: 21 }}>Every hour, countries close in the ranking face each other for 60 minutes. Duels start as soon as at least two countries have players. Invite friends from other countries to get the war going.</Text>
            {s ? <View style={{ flexDirection: "row" }}><Button title="Invite friends" onPress={() => Share.share({ message: shareText(s) })} /></View> : null}
          </Card>
        )}
        {s ? (
          <Card style={{ gap: 10 }}>
            <Text style={{ color: C.text, fontFamily: F.bodyX, fontSize: 17 }}>{flag(cc)} Daily challenge</Text>
            <Text style={{ color: C.soft, fontFamily: F.body, fontSize: 15 }}>Reach {short(s.country.today_goal)} taps for {NAME[cc]} before midnight (UTC).</Text>
            <Bar value={s.country.today / s.country.today_goal} color={s.country.today >= s.country.today_goal ? C.green : C.gold} h={10} />
            <Text style={{ color: C.text, fontFamily: F.display, fontSize: 18 }}>{fmt(s.country.today)} / {fmt(s.country.today_goal)}</Text>
            <Text style={{ color: C.soft, fontFamily: F.body, fontSize: 14 }}>Duels won by {NAME[cc]}: <Text style={{ color: C.gold, fontFamily: F.bodyX }}>{s.duel_wins}</Text></Text>
          </Card>
        ) : null}
      </ScrollView>
    </Space>
  );
}
