// Carte « Soutenez CVLibre : laissez un avis » en bas de l'accueil.
import { Linking, Pressable, Text, View } from "react-native";
import * as StoreReview from "expo-store-review";

// Lien direct vers la page « Écrire un avis » de CVLibre sur l'App Store (identifiant Apple 6846212912).
const URL_AVIS = "https://apps.apple.com/app/id6846212912?action=write-review";

async function laisserAvis() {
  Linking.openURL(URL_AVIS).catch(() => StoreReview.requestReview().catch(() => {}));
}

export function Avis() {
  return (
    <View style={{ backgroundColor: "#fff8e6", borderRadius: 20, padding: 18, alignItems: "center", marginTop: 22 }}>
      <Text style={{ fontSize: 26, letterSpacing: 4, color: "#f5a623" }} accessibilityElementsHidden>★★★★★</Text>
      <Text style={{ fontSize: 18, fontWeight: "900", color: "#3d2a00", marginTop: 6, textAlign: "center" }} accessibilityRole="header">Soutenez CVLibre</Text>
      <Text style={{ fontSize: 15, color: "#6b5426", marginTop: 4, textAlign: "center", lineHeight: 21 }}>Merci d'utiliser CVLibre+ ! Un avis sur l'App Store nous aide énormément, ça prend 10 secondes.</Text>
      <Pressable accessibilityRole="button" onPress={laisserAvis} style={({ pressed }) => [{ backgroundColor: "#f5a623", borderRadius: 14, paddingVertical: 13, paddingHorizontal: 24, marginTop: 14, flexDirection: "row", alignItems: "center" }, pressed && { opacity: 0.85 }]}>
        <Text style={{ color: "#fff", fontWeight: "900", fontSize: 16 }}>Laisser un avis</Text>
      </Pressable>
    </View>
  );
}
