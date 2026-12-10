import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { C } from "../lib/theme";

export default function Layout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: C.fond },
          headerShadowVisible: false,
          headerTintColor: C.menthe,
          headerTitleStyle: { color: C.blanc, fontWeight: "700" },
          contentStyle: { backgroundColor: C.fond },
          headerBackButtonDisplayMode: "minimal",
        }}
      >
        <Stack.Screen name="index" options={{ title: "Mes garanties", headerShown: false }} />
        <Stack.Screen name="ajouter" options={{ title: "Nouvel achat" }} />
        <Stack.Screen name="achat/[id]" options={{ title: "" }} />
        <Stack.Screen name="panne/[id]" options={{ title: "J'ai une panne" }} />
        <Stack.Screen name="reglages" options={{ title: "Réglages" }} />
      </Stack>
    </SafeAreaProvider>
  );
}
