import { router, Stack } from "expo-router";
import * as Notifications from "expo-notifications";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useEffect } from "react";
import { Platform, View } from "react-native";
import { BannierePub } from "../lib/pub";
import { C } from "../lib/theme";
import { ProProvider } from "../lib/pro";


export default function Layout() {
  // Toucher la notification de relance ouvre « Mes candidatures ».
  const derniere = Platform.OS === "web" ? null : Notifications.useLastNotificationResponse();
  useEffect(() => {
    const url = derniere?.notification.request.content.data?.url;
    if (typeof url === "string" && url === "/candidatures") router.push("/candidatures");
  }, [derniere]);
  return (
    <SafeAreaProvider>
      <ProProvider>
      <StatusBar style="dark" />
      <View style={{ flex: 1, backgroundColor: C.fond }}>
      <Stack screenOptions={{ headerStyle: { backgroundColor: C.fond }, headerShadowVisible: false, headerTintColor: C.bleu, headerTitleStyle: { color: C.encre, fontWeight: "800" }, contentStyle: { backgroundColor: C.fond }, headerBackButtonDisplayMode: "minimal" }}>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="cv" options={{ title: "Mon CV" }} />
        <Stack.Screen name="apercu" options={{ title: "Aperçu" }} />
        <Stack.Screen name="lettre" options={{ title: "Lettre de motivation" }} />
        <Stack.Screen name="candidatures" options={{ title: "Mes candidatures" }} />
        <Stack.Screen name="connexion" options={{ title: "Mon compte" }} />
        <Stack.Screen name="compte" options={{ title: "Mes CV et lettres" }} />
      </Stack>
      <BannierePub />
      </View>
      </ProProvider>
    </SafeAreaProvider>
  );
}
