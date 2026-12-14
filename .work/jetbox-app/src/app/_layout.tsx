import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { C } from "../lib/theme";

export default function Root() {
  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerTintColor: C.white, headerStyle: { backgroundColor: C.navy }, headerTitleStyle: { color: C.white, fontWeight: "800" }, contentStyle: { backgroundColor: C.bg }, headerBackTitle: "Inbox" }}>
        <Stack.Screen name="index" options={{ title: "Jetbox Mail" }} />
        <Stack.Screen name="message/[id]" options={{ title: "" }} />
        <Stack.Screen name="addresses" options={{ title: "My addresses", headerBackTitle: "Back" }} />
        <Stack.Screen name="about" options={{ title: "About", headerBackTitle: "Back" }} />
      </Stack>
    </>
  );
}
