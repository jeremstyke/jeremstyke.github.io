import React from "react";
import { Tabs } from "expo-router";
import { Icon } from "../../components/ui";
import { C, F } from "../../lib/theme";

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: C.gold, tabBarInactiveTintColor: C.mute, sceneStyle: { backgroundColor: C.space },
      tabBarStyle: { backgroundColor: "#0A0F2B", borderTopColor: C.line, borderTopWidth: 1 }, tabBarLabelStyle: { fontFamily: F.body, fontSize: 11 } }}>
      <Tabs.Screen name="index" options={{ title: "Planet", tabBarIcon: ({ color }) => <Icon n="planet" c={String(color)} /> }} />
      <Tabs.Screen name="nations" options={{ title: "Nations", tabBarIcon: ({ color }) => <Icon n="trophy" c={String(color)} /> }} />
      <Tabs.Screen name="duel" options={{ title: "Duel", tabBarIcon: ({ color }) => <Icon n="swords" c={String(color)} /> }} />
      <Tabs.Screen name="me" options={{ title: "Me", tabBarIcon: ({ color }) => <Icon n="user" c={String(color)} /> }} />
    </Tabs>
  );
}
