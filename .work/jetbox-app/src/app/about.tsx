import { Linking, ScrollView, StyleSheet, Text } from "react-native";
import { choixPubDisponibles, ouvrirChoixPub } from "../lib/pub";
import * as StoreReview from "expo-store-review";
import Constants from "expo-constants";
import { C, F } from "../lib/theme";
import { Button, Card } from "../lib/ui";

const LEGAL = "https://jetboxmail.com";  // 1 Jan 2027 (Jeremy): legal pages on the Jetbox Mail site, not jeremstyke.github.io
const Q = ({ q, a }: { q: string; a: string }) => (<><Text style={s.q}>{q}</Text><Text style={s.a}>{a}</Text></>);

export default function About() {
  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <Card>
        <Text style={s.h}>How it works</Text>
        <Q q="What is a temporary address?" a="An email address you can give to any site instead of your real one. Verification codes and links arrive here, and your real inbox stays free of spam." />
        <Q q="How long are emails kept?" a="10 days. Then they are deleted for good." />
        <Q q="Is it private?" a="No account, no personal data. Your addresses are only stored on this iPhone. A random address can be opened by anyone who knows it. Your chosen name is private: only this iPhone can read its inbox. Do not use these addresses for banking or important accounts." />
        <Q q="Can I get notified?" a="Yes. Turn on notifications and you get an alert as soon as an email reaches one of your addresses, with the code when there is one. You can turn them off anytime in your iPhone settings." />
        <Q q="Can I send emails?" a="No, Jetbox Mail only receives emails." />
      </Card>
      <Button title="Rate Jetbox Mail" kind="soft" onPress={() => StoreReview.requestReview().catch(() => {})} style={{ marginBottom: 10 }} />
      <Button title="Privacy policy" kind="soft" onPress={() => Linking.openURL(LEGAL + "/privacy/")} style={{ marginBottom: 10 }} />
      <Button title="Terms of use" kind="soft" onPress={() => Linking.openURL(LEGAL + "/terms/")} style={{ marginBottom: 10 }} />
      {choixPubDisponibles() ? <Button title="Ad choices" kind="soft" onPress={ouvrirChoixPub} style={{ marginBottom: 10 }} /> : null}
      <Button title="Help and contact" kind="soft" onPress={() => Linking.openURL(LEGAL + "/support/")} />
      <Text style={s.v}>Jetbox Mail {Constants.expoConfig?.version || ""}</Text>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  h: { fontFamily: F.title, fontSize: 21, color: C.text, marginBottom: 8 },
  q: { fontSize: 15, fontWeight: "800", color: C.text, marginTop: 8 },
  a: { fontSize: 15, color: C.soft, lineHeight: 21, marginTop: 2, marginBottom: 6 },
  v: { textAlign: "center", color: C.mist, fontSize: 13, marginTop: 18 },
});
