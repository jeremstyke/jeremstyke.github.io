import { useEffect } from "react";
import { useFonts } from "expo-font";
import { BricolageGrotesque_800ExtraBold } from "@expo-google-fonts/bricolage-grotesque/800ExtraBold";
import { BricolageGrotesque_600SemiBold } from "@expo-google-fonts/bricolage-grotesque/600SemiBold";
import { Platform } from "react-native";
import { Stack, router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as Notifications from "expo-notifications";
import { C, F } from "../lib/theme";
import { subscribe, use } from "../lib/store";
import { sync } from "../lib/push";
import { BannierePub } from "../lib/pub";

export default function Root() {
  const [fonts] = useFonts({ BricolageGrotesque_800ExtraBold, BricolageGrotesque_600SemiBold });
  useEffect(() => {
    if (Platform.OS === "web") return;
    sync();
    const off = subscribe(() => { sync(); });
    // Toucher une notification ouvre le mail.
    const open = async (r: Notifications.NotificationResponse | null) => {
      const d = r?.notification?.request?.content?.data as { addr?: string; id?: number } | undefined;
      if (!d?.addr || !d?.id) return;
      await use(d.addr);
      router.push({ pathname: "/message/[id]", params: { id: String(d.id) } });
    };
    Notifications.getLastNotificationResponseAsync().then(open).catch(() => {});
    const sub = Notifications.addNotificationResponseReceivedListener(open);
    return () => { off(); sub.remove(); };
  }, []);
  if (!fonts) return null;
  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerTintColor: C.white, headerStyle: { backgroundColor: C.ink }, headerShadowVisible: false, headerTitleStyle: { color: C.white, fontFamily: F.title, fontSize: 19 }, contentStyle: { backgroundColor: C.bg }, headerBackTitle: "Inbox" }}>
        <Stack.Screen name="index" options={{ title: "Jetbox Mail" }} />
        <Stack.Screen name="message/[id]" options={{ title: "" }} />
        <Stack.Screen name="addresses" options={{ title: "My addresses", headerBackTitle: "Back" }} />
        <Stack.Screen name="about" options={{ title: "About", headerBackTitle: "Back" }} />
      </Stack>
      <BannierePub />
    </>
  );
}
