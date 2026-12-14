import { Tabs } from "expo-router";
import Svg, { Path, Circle, Rect } from "react-native-svg";
import { C, F } from "../../lib/theme";

const I = {
  today: (c: string) => <Svg width={24} height={24} viewBox="0 0 24 24"><Circle cx="12" cy="12" r="8.5" stroke={c} strokeWidth={2.2} fill="none" /><Path d="M12 7.5V12l3 2" stroke={c} strokeWidth={2.2} strokeLinecap="round" fill="none" /></Svg>,
  stats: (c: string) => <Svg width={24} height={24} viewBox="0 0 24 24"><Rect x="4" y="12" width="3.6" height="8" rx="1.5" fill={c} /><Rect x="10.2" y="7" width="3.6" height="13" rx="1.5" fill={c} /><Rect x="16.4" y="3.5" width="3.6" height="16.5" rx="1.5" fill={c} /></Svg>,
  set: (c: string) => <Svg width={24} height={24} viewBox="0 0 24 24"><Path d="M5 7h14M5 17h14" stroke={c} strokeWidth={2.2} strokeLinecap="round" /><Circle cx="9" cy="7" r="2.6" fill={C.card} stroke={c} strokeWidth={2.2} /><Circle cx="15" cy="17" r="2.6" fill={C.card} stroke={c} strokeWidth={2.2} /></Svg>,
};
export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: C.ink, tabBarInactiveTintColor: C.mist, tabBarLabelStyle: { fontFamily: F.semi, fontSize: 11.5 }, tabBarStyle: { backgroundColor: C.card, borderTopColor: C.line } }}>
      <Tabs.Screen name="index" options={{ title: "Aujourd'hui", tabBarIcon: ({ color }) => I.today(String(color)) }} />
      <Tabs.Screen name="progres" options={{ title: "Progrès", tabBarIcon: ({ color }) => I.stats(String(color)) }} />
      <Tabs.Screen name="reglages" options={{ title: "Réglages", tabBarIcon: ({ color }) => I.set(String(color)) }} />
    </Tabs>
  );
}
