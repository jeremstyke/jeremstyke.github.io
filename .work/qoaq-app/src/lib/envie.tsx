// Une envie avec son lien : produit d'une boutique partenaire s'il y en a un qui correspond, sinon Amazon.
import { Image, Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { amazon, Produit } from "./api";
import { C } from "./theme";

export function CarteEnvie({ envie, produit }: { envie: string; produit: Produit | null }) {
  return (
    <View style={s.ligne}>
      <Text style={s.envie}>{envie}</Text>
      {produit ? (
        <Pressable accessibilityRole="link" onPress={() => Linking.openURL(produit.u)} style={s.prod}>
          {produit.i ? <Image source={{ uri: produit.i }} style={s.img} /> : null}
          <View style={{ flex: 1 }}>
            <Text numberOfLines={2} style={{ fontSize: 14, color: C.encre, fontWeight: "700" }}>{produit.t}</Text>
            <Text style={{ fontSize: 13, color: C.doux }}>{produit.m} · {String(produit.p).replace(".", ",")} €</Text>
          </View>
          <Text style={s.voir}>Voir</Text>
        </Pressable>
      ) : (
        <Pressable accessibilityRole="link" onPress={() => Linking.openURL(amazon(envie))} style={s.btn}>
          <Text style={{ color: C.blanc, fontWeight: "800", fontSize: 14 }}>Voir sur Amazon</Text>
        </Pressable>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  ligne: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.ligne },
  envie: { fontSize: 17, fontWeight: "800", color: C.encre, marginBottom: 8 },
  btn: { alignSelf: "flex-start", backgroundColor: C.vert, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 9 },
  prod: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: C.panneau, borderRadius: 12, padding: 8 },
  img: { width: 52, height: 52, borderRadius: 8, backgroundColor: C.blanc },
  voir: { color: C.vert, fontWeight: "800", fontSize: 15, paddingHorizontal: 6 },
});
