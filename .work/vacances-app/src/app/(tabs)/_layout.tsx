import { Tabs } from "expo-router";
import Svg, { Path, Rect, Circle } from "react-native-svg";
import { C, F } from "../../lib/theme";
const I = {
  vac: (c: string) => <Svg width={24} height={24} viewBox="0 0 24 24"><Circle cx="12" cy="10" r="4.2" stroke={c} strokeWidth={2.2} fill="none" /><Path d="M12 2.5v1.6M12 16v1.6M4.5 10H3M21 10h-1.5M6.6 4.6l1.1 1.1M16.3 14.3l1.1 1.1M6.6 15.4l1.1-1.1M16.3 5.7l1.1-1.1M3 21h18" stroke={c} strokeWidth={2.2} strokeLinecap="round" /></Svg>,
  fer: (c: string) => <Svg width={24} height={24} viewBox="0 0 24 24"><Rect x="3.5" y="5" width="17" height="15.5" rx="3" stroke={c} strokeWidth={2.2} fill="none" /><Path d="M3.5 10h17M8 3v4M16 3v4" stroke={c} strokeWidth={2.2} strokeLinecap="round" /><Circle cx="12" cy="15" r="1.8" fill={c} /></Svg>,
  set: (c: string) => <Svg width={24} height={24} viewBox="0 0 24 24"><Path d="M5 7h14M5 17h14" stroke={c} strokeWidth={2.2} strokeLinecap="round" /><Circle cx="9" cy="7" r="2.6" fill={C.card} stroke={c} strokeWidth={2.2} /><Circle cx="15" cy="17" r="2.6" fill={C.card} stroke={c} strokeWidth={2.2} /></Svg>,
};
export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: C.blue, tabBarInactiveTintColor: C.mist, tabBarLabelStyle: { fontFamily: F.semi, fontSize: 11.5 }, tabBarStyle: { backgroundColor: C.card, borderTopColor: C.line } }}>
      <Tabs.Screen name="index" options={{ title: "Vacances", tabBarIcon: ({ color }) => I.vac(String(color)) }} />
      <Tabs.Screen name="feries" options={{ title: "Jours fériés", tabBarIcon: ({ color }) => I.fer(String(color)) }} />
      <Tabs.Screen name="reglages" options={{ title: "Réglages", tabBarIcon: ({ color }) => I.set(String(color)) }} />
    </Tabs>
  );
}
