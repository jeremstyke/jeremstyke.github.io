// Bouton en relief façon jeu : une face colorée posée sur un socle plus foncé, qui s'enfonce quand on appuie.
import type { ReactNode } from "react";
import { Pressable, Text, View, type ViewStyle } from "react-native";
import { C, F } from "./theme";

export function Bouton3D({ titre, onPress, couleur = C.jaune, socle = C.jauneFonce, texte = C.noir, style, taille = 22, enfant }:
  { titre?: string; onPress?: () => void; couleur?: string; socle?: string; texte?: string; style?: ViewStyle; taille?: number; enfant?: ReactNode }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={titre} onPress={onPress} style={[{ borderRadius: 20, backgroundColor: socle, paddingBottom: 6 }, style]}>
      {({ pressed }) => (
        <View style={{ borderRadius: 20, backgroundColor: couleur, minHeight: 58, paddingHorizontal: 28, alignItems: "center", justifyContent: "center", transform: [{ translateY: pressed ? 4 : 0 }] }}>
          {enfant ?? <Text style={{ fontFamily: F.titre, fontSize: taille, color: texte, letterSpacing: 0.5 }}>{titre}</Text>}
        </View>
      )}
    </Pressable>
  );
}
