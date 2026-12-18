import { LilitaOne_400Regular } from "@expo-google-fonts/lilita-one";
import { Rubik_500Medium, Rubik_800ExtraBold, Rubik_900Black } from "@expo-google-fonts/rubik";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { C } from "../lib/theme";

export default function Layout() {
  const [ok] = useFonts({ LilitaOne_400Regular, Rubik_500Medium, Rubik_800ExtraBold, Rubik_900Black });
  if (!ok) return <View style={{ flex: 1, backgroundColor: C.fond }} />;
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.fond }, animation: "fade" }} />
    </SafeAreaProvider>
  );
}
