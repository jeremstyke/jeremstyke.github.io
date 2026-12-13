// Scanner de QR codes avec historique.
import React, { useEffect, useRef, useState } from "react";
import { View, Text, FlatList, Pressable, Linking, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useIsFocused } from "expo-router";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import { Bouton, s } from "../../composants/ui";
import { t } from "../../lib/i18n";
import { C } from "../../lib/theme";
import { scans, ajouterScan, effacerScans, abonner, Scan } from "../../lib/qr";

const ouvrable = (x: string) => /^(https?:|mailto:|tel:|sms:|smsto:)/i.test(x);
function lisible(x: string) {
  const w = /^WIFI:.*?S:([^;]*)/i.exec(x); if (w) return t("reseauWifi") + " : " + w[1];
  const v = /^BEGIN:VCARD[\s\S]*?FN:([^\n\r]*)/i.exec(x); if (v) return t("contact") + " : " + v[1];
  return x;
}
export default function Scanner() {
  const [perm, demander] = useCameraPermissions();
  const [h, setH] = useState<Scan[]>([]);
  const [dernier, setDernier] = useState<string | null>(null);
  const [copie, setCopie] = useState(false);
  const verrou = useRef(0);
  const focus = useIsFocused();
  useEffect(() => { const f = () => scans().then(setH); f(); return abonner(f); }, []);
  const lu = ({ data }: { data: string }) => {
    if (!data || Date.now() - verrou.current < 1500 || data === dernier) return;
    verrou.current = Date.now(); setDernier(data); setCopie(false); ajouterScan(data);
    try { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); } catch {}
  };
  const camera = Platform.OS === "web" ? null : !perm ? null : !perm.granted ? (
    <View style={[s.carte, { alignItems: "center" }]}><Text style={[s.sous, { marginBottom: 12, textAlign: "center" }]}>{t("autoriserCam")}</Text><View style={{ flexDirection: "row" }}><Bouton titre={t("autoriser")} onPress={demander} /></View></View>
  ) : focus ? (
    <View style={{ height: 320, borderRadius: 24, overflow: "hidden", marginBottom: 14, backgroundColor: "#000" }}>
      <CameraView style={{ flex: 1 }} facing="back" barcodeScannerSettings={{ barcodeTypes: ["qr"] }} onBarcodeScanned={lu} />
      <View pointerEvents="none" style={{ position: "absolute", top: 60, left: "50%", marginLeft: -90, width: 180, height: 180, borderWidth: 3, borderColor: "#fff", borderRadius: 22 }} />
      <Text style={{ position: "absolute", bottom: 12, width: "100%", textAlign: "center", color: "#fff", fontWeight: "700" }}>{t("pointer")}</Text>
    </View>
  ) : <View style={{ height: 300, marginBottom: 14 }} />;
  return (
    <SafeAreaView style={s.ecran} edges={["top"]}>
      <FlatList data={h} keyExtractor={(x) => x.t + x.d} contentContainerStyle={{ padding: 16 }}
        ListHeaderComponent={<>
          <Text style={[s.h1, { marginBottom: 16, marginTop: 4 }]}>{t("scanner")}</Text>
          {camera}
          {dernier ? <View style={s.carte}><Text style={{ fontSize: 16, color: C.encre, marginBottom: 12 }} selectable>{lisible(dernier)}</Text>
            <View style={{ flexDirection: "row", gap: 8 }}>{ouvrable(dernier) ? <Bouton titre={t("ouvrir")} onPress={() => Linking.openURL(dernier.replace(/^smsto:([^:]*):(.*)$/i, "sms:$1&body=$2"))} /> : null}
              <Bouton titre={copie ? t("copie") : t("copier")} type="contour" onPress={() => { Clipboard.setStringAsync(dernier); setCopie(true); }} /></View></View> : null}
          {h.length ? <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}><Text style={s.h2}>{t("historique")}</Text><Text style={{ color: C.rouge, fontWeight: "700" }} onPress={effacerScans}>{t("effacerHisto")}</Text></View> : null}
        </>}
        renderItem={({ item }) => (
          <Pressable onPress={() => { setDernier(item.t); setCopie(false); }} style={[s.carte, { paddingVertical: 12, marginBottom: 8 }]}>
            <Text numberOfLines={2} style={{ color: C.encre }}>{lisible(item.t)}</Text>
            <Text style={{ color: C.doux, fontSize: 12, marginTop: 4 }}>{new Date(item.d).toLocaleString()}</Text>
          </Pressable>
        )} />
    </SafeAreaView>
  );
}
