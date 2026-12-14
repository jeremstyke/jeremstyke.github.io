import { useEffect } from "react";
import { useFonts } from "expo-font";
import { Fraunces_700Bold } from "@expo-google-fonts/fraunces/700Bold";
import { Fraunces_700Bold_Italic } from "@expo-google-fonts/fraunces/700Bold_Italic";
import { Manrope_500Medium } from "@expo-google-fonts/manrope/500Medium";
import { Manrope_700Bold } from "@expo-google-fonts/manrope/700Bold";
import { Manrope_800ExtraBold } from "@expo-google-fonts/manrope/800ExtraBold";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { C } from "../lib/theme";
import { plan } from "../lib/notif";

export default function Root() {
  const [ok] = useFonts({ Fraunces_700Bold, Fraunces_700Bold_Italic, Manrope_500Medium, Manrope_700Bold, Manrope_800ExtraBold });
  useEffect(() => { plan(); }, []);
  if (!ok) return null;
  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="jeu/[k]" options={{ gestureEnabled: false, animation: "slide_from_bottom" }} />
      </Stack>
    </>
  );
}
