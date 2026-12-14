import React, { useEffect, useState } from "react";
import { Stack, router, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { View } from "react-native";
import { useFonts } from "expo-font";
import { LilitaOne_400Regular } from "@expo-google-fonts/lilita-one/400Regular";
import { Nunito_600SemiBold } from "@expo-google-fonts/nunito/600SemiBold";
import { Nunito_700Bold } from "@expo-google-fonts/nunito/700Bold";
import { Nunito_900Black } from "@expo-google-fonts/nunito/900Black";
import { GameProvider } from "../lib/game";
import { loadMe, Me } from "../lib/api";
import { C } from "../lib/theme";

export default function Root() {
  const [fonts] = useFonts({ LilitaOne_400Regular, Nunito_600SemiBold, Nunito_700Bold, Nunito_900Black });
  const [me, setMe] = useState<Me | null | undefined>(undefined);
  const seg = useSegments();
  useEffect(() => { loadMe().then(setMe); }, [seg.join("/")]);
  useEffect(() => {
    if (me === undefined || !fonts) return;
    const inWelcome = seg[0] === "welcome";
    if (!me && !inWelcome) router.replace("/welcome");
    if (me && inWelcome) router.replace("/");
  }, [me, fonts, seg.join("/")]);
  if (!fonts || me === undefined) return <View style={{ flex: 1, backgroundColor: C.space }} />;
  const stack = (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.space }, animation: "fade" }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="welcome" />
    </Stack>
  );
  return <>
    <StatusBar style="light" />
    {me ? <GameProvider key={me.id}>{stack}</GameProvider> : stack}
  </>;
}
