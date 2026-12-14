// Écran principal : on tape l'objet de la saison, chaque tap donne 1 point à son pays.
import React, { useRef, useState } from "react";
import { View, Text, Pressable, Animated, Easing, useWindowDimensions, Share } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { Space, Bar, Icon } from "../../components/ui";
import { World } from "../../components/World";
import { useGame } from "../../lib/game";
import { NAME, flag } from "../../lib/countries";
import { C, F, fmt, short } from "../../lib/theme";
import { shareText } from "../../lib/share";

type Pop = { id: number; x: number; y: number; a: Animated.Value };

export default function Play() {
  const { s, pending, tapOnce, error } = useGame();
  const ins = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const size = Math.min(width * 0.78, height * 0.4, 340);
  const scale = useRef(new Animated.Value(1)).current;
  const [pops, setPops] = useState<Pop[]>([]);
  const nid = useRef(0);
  const [local, setLocal] = useState(0);

  const onTap = (e: { nativeEvent: { locationX: number; locationY: number } }) => {
    tapOnce(); setLocal((x) => x + 1);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    scale.setValue(0.94);
    Animated.spring(scale, { toValue: 1, friction: 3, tension: 220, useNativeDriver: true }).start();
    const id = ++nid.current, a = new Animated.Value(0);
    setPops((p) => [...p.slice(-10), { id, x: e.nativeEvent.locationX, y: e.nativeEvent.locationY, a }]);
    Animated.timing(a, { toValue: 1, duration: 750, easing: Easing.out(Easing.quad), useNativeDriver: true }).start(() => setPops((p) => p.filter((x) => x.id !== id)));
  };

  const season = s?.season, cc = s?.country.cc || "";
  const p = season ? Math.min(1, season.total / season.goal) : 0;
  const duel = s?.duel;
  const mineDuel = duel ? (duel.a === cc ? [duel.a_pts, duel.b_pts, duel.b] : [duel.b_pts, duel.a_pts, duel.a]) as [number, number, string] : null;

  return (
    <Space>
      <View style={{ flex: 1, paddingTop: ins.top + 10, paddingHorizontal: 18 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <Pressable accessibilityRole="button" accessibilityLabel={`${NAME[cc] || ""}, rank ${s?.country.rank ?? ""} in the world`} onPress={() => router.navigate("/nations")} style={{ flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: "rgba(20,29,66,0.86)", borderRadius: 999, paddingVertical: 7, paddingHorizontal: 12, borderWidth: 1, borderColor: C.line }}>
            <Text style={{ fontSize: 20 }}>{cc ? flag(cc) : " "}</Text>
            <Text style={{ color: C.text, fontFamily: F.bodyX, fontSize: 15 }}>{NAME[cc] || "..."}</Text>
            {s ? <Text style={{ color: C.gold, fontFamily: F.display, fontSize: 16 }}>#{s.country.rank}</Text> : null}
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Rally your country" onPress={() => s && Share.share({ message: shareText(s) })} style={{ width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(20,29,66,0.86)", borderWidth: 1, borderColor: C.line }}>
            <Icon n="share" c={C.text} s={20} />
          </Pressable>
        </View>

        <View style={{ marginTop: 18 }}>
          <Text style={{ color: C.soft, fontFamily: F.body, fontSize: 13, letterSpacing: 0.4 }}>SEASON {season?.id ?? ""}</Text>
          <Text accessibilityRole="header" style={{ color: C.text, fontFamily: F.display, fontSize: 28, marginTop: 2 }}>{season?.name ?? "Loading..."}</Text>
          <View style={{ marginTop: 10 }}><Bar value={p} color={C.cyan} h={12} /></View>
          <Text style={{ color: C.soft, fontFamily: F.body, fontSize: 13, marginTop: 6 }}>{season ? `${fmt(season.total)} / ${short(season.goal)} taps by the whole world · ${Math.floor(p * 100)}%` : " "}</Text>
        </View>

        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <Pressable accessibilityRole="button" accessibilityLabel={`Tap to score for ${NAME[cc] || "your country"}`} onPressIn={onTap} onPress={() => {}} style={{ width: size, height: size }}>
            <Animated.View pointerEvents="none" style={{ transform: [{ scale }] }}><World object={season?.object || "earth"} size={size} p={p} /></Animated.View>
            {pops.map((x) => (
              <Animated.Text key={x.id} pointerEvents="none" style={{ position: "absolute", left: x.x - 20, top: x.y - 24, width: 40, textAlign: "center", color: C.gold, fontFamily: F.display, fontSize: 26,
                opacity: x.a.interpolate({ inputRange: [0, 0.7, 1], outputRange: [1, 1, 0] }), transform: [{ translateY: x.a.interpolate({ inputRange: [0, 1], outputRange: [0, -70] }) }] }}>+1</Animated.Text>
            ))}
          </Pressable>
          <Text style={{ color: C.text, fontFamily: F.display, fontSize: 30, marginTop: 6 }}>{fmt((s?.me.season_taps ?? 0) + pending)}</Text>
          <Text style={{ color: C.soft, fontFamily: F.body, fontSize: 13 }}>{local ? "your taps this season" : "Tap the planet to score for your country"}</Text>
        </View>

        <View style={{ gap: 10, paddingBottom: 12 }}>
          {mineDuel ? (
            <Pressable accessibilityRole="button" onPress={() => router.navigate("/duel")} style={{ backgroundColor: "rgba(20,29,66,0.9)", borderRadius: 18, borderWidth: 1, borderColor: mineDuel[0] >= mineDuel[1] ? C.green : C.red, padding: 12, flexDirection: "row", alignItems: "center", gap: 10 }}>
              <Icon n="swords" c={mineDuel[0] >= mineDuel[1] ? C.green : C.red} s={22} />
              <Text style={{ flex: 1, color: C.text, fontFamily: F.bodyX, fontSize: 15 }}>Duel vs {flag(mineDuel[2])} {NAME[mineDuel[2]]}: {mineDuel[0] >= mineDuel[1] ? "winning" : "losing"} by {fmt(Math.abs(mineDuel[0] - mineDuel[1]))}</Text>
            </Pressable>
          ) : null}
          {s ? (
            <View style={{ backgroundColor: "rgba(20,29,66,0.86)", borderRadius: 18, borderWidth: 1, borderColor: C.line, padding: 12, gap: 8 }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                <Text style={{ color: C.text, fontFamily: F.bodyX, fontSize: 14 }}>{flag(cc)} Daily challenge</Text>
                <Text style={{ color: s.country.today >= s.country.today_goal ? C.green : C.gold, fontFamily: F.bodyX, fontSize: 14 }}>{fmt(s.country.today)} / {short(s.country.today_goal)}</Text>
              </View>
              <Bar value={s.country.today / s.country.today_goal} color={s.country.today >= s.country.today_goal ? C.green : C.gold} h={8} />
            </View>
          ) : null}
          {error ? <Text style={{ color: C.red, fontFamily: F.body, textAlign: "center" }}>Connection lost. Your taps are saved and will be sent.</Text> : null}
        </View>
      </View>
    </Space>
  );
}
