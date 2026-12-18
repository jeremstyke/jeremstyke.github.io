import { useEffect } from "react";
import { useFonts } from "expo-font";
import { Manrope_500Medium } from "@expo-google-fonts/manrope/500Medium";
import { Manrope_700Bold } from "@expo-google-fonts/manrope/700Bold";
import { Manrope_800ExtraBold } from "@expo-google-fonts/manrope/800ExtraBold";
import { Stack, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { C } from "../lib/theme";
import { Prov, useApp } from "../lib/ctx";

function Garde() {
  const { s } = useApp(); const r = useRouter(); const seg = useSegments();
  useEffect(() => { if (s && !s.dep && seg[0] !== "choisir") r.replace("/choisir"); }, [s, seg]);
  return null;
}
export default function Root() {
  const [ok] = useFonts({ Manrope_500Medium, Manrope_700Bold, Manrope_800ExtraBold });
  if (!ok) return null;
  return (
    <Prov>
      <StatusBar style="dark" />
      <Garde />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="choisir" options={{ presentation: "modal" }} />
      </Stack>
    </Prov>
  );
}
