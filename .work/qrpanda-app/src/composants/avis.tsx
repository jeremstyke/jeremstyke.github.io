// Carte « Soutenez QR Code Panda : laissez un avis » en bas de l'accueil.
import { Linking, Pressable, Text, View } from "react-native";
import * as StoreReview from "expo-store-review";

async function laisserAvis() {
  const url = StoreReview.storeUrl();
  if (url) { Linking.openURL(url + (url.includes("?") ? "&" : "?") + "action=write-review").catch(() => StoreReview.requestReview().catch(() => {})); return; }
  StoreReview.requestReview().catch(() => {});
}

export function Avis() {
  return (
    <View style={{ backgroundColor: "#fff8e6", borderRadius: 20, padding: 18, alignItems: "center", marginTop: 22 }}>
      <Text style={{ fontSize: 26, letterSpacing: 4, color: "#f5a623" }} accessibilityElementsHidden>★★★★★</Text>
      <Text style={{ fontSize: 18, fontWeight: "900", color: "#3d2a00", marginTop: 6, textAlign: "center" }} accessibilityRole="header">Soutenez QR Code Panda</Text>
      <Text style={{ fontSize: 15, color: "#6b5426", marginTop: 4, textAlign: "center", lineHeight: 21 }}>L'appli est gratuite. Un avis sur l'App Store nous aide énormément, ça prend 10 secondes.</Text>
      <Pressable accessibilityRole="button" onPress={laisserAvis} style={({ pressed }) => [{ backgroundColor: "#f5a623", borderRadius: 14, paddingVertical: 13, paddingHorizontal: 24, marginTop: 14, flexDirection: "row", alignItems: "center" }, pressed && { opacity: 0.85 }]}>
        <Text style={{ color: "#fff", fontWeight: "900", fontSize: 16 }}>Laisser un avis</Text>
      </Pressable>
    </View>
  );
}
