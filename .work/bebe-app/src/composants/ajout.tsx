// Petit bouton + flottant (2 janv. 2027, Jeremy : « discret mais utile ») : ajouter n'importe quoi depuis n'importe quel onglet.
import { router } from "expo-router";
import { useState } from "react";
import { Modal, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { IconeGenre } from "./icones";
import { T, vibrer } from "./ui";
import { C, GENRES, Kind } from "../lib/theme";

const SECTIONS: [string, [Kind, string][]][] = [["Au quotidien", [["bib", "Repas"], ["couche", "Couche"], ["dodo", "Dodo"], ["soin", "Soins"]]], ["Santé", [["med", "Médicament"], ["mesure", "Poids, taille"], ["vaccin", "Vaccin"], ["note", "Note"]]], ["Souvenirs", [["souvenir", "Photo du jour"]]]];

export function BoutonAjout({ bas }: { bas: number }) {
  const [ouvert, setOuvert] = useState(false);
  const ins = useSafeAreaInsets();
  const aller = (k: Kind) => { vibrer(); setOuvert(false); router.push(k === "souvenir" ? "/souvenir" : { pathname: "/noter", params: { k } }); };
  return (<>
    <Pressable accessibilityRole="button" accessibilityLabel="Ajouter" onPress={() => { vibrer(); setOuvert(true); }}
      style={({ pressed }) => ({ position: "absolute", right: 18, bottom: bas, width: 52, height: 52, borderRadius: 26, backgroundColor: C.violet, alignItems: "center", justifyContent: "center", opacity: pressed ? 0.85 : 0.94,
        shadowColor: "#26244A", shadowOpacity: 0.22, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 6 })}>
      <IconeGenre k="plus" c="#fff" t={26} />
    </Pressable>
    <Modal visible={ouvert} transparent animationType="fade" onRequestClose={() => setOuvert(false)}>
      <Pressable accessibilityLabel="Fermer" onPress={() => setOuvert(false)} style={{ flex: 1, backgroundColor: "rgba(20,18,40,0.35)", justifyContent: "flex-end" }}>
        <Pressable onPress={() => {}} style={{ backgroundColor: C.fond, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingTop: 10, paddingHorizontal: 16, paddingBottom: ins.bottom + 18 }}>
          <View style={{ alignSelf: "center", width: 40, height: 5, borderRadius: 3, backgroundColor: C.ligne, marginBottom: 14 }} />
          <T f="titre" style={{ fontSize: 20, marginBottom: 14, marginLeft: 4 }}>Ajouter</T>
          {SECTIONS.map(([titre, items]) => (
            <View key={titre} style={{ marginBottom: 6 }}>
              <T f="gras" style={{ fontSize: 13, color: C.doux, marginLeft: 4, marginBottom: 2 }}>{titre}</T>
              <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
                {items.map(([k, nom]) => (
                  <Pressable key={k} accessibilityRole="button" accessibilityLabel={nom} onPress={() => aller(k)} style={({ pressed }) => ({ width: "25%", alignItems: "center", paddingVertical: 10, opacity: pressed ? 0.6 : 1 })}>
                    <View style={{ width: 56, height: 56, borderRadius: 18, backgroundColor: GENRES[k].fond, alignItems: "center", justifyContent: "center", marginBottom: 6 }}><IconeGenre k={k} c={GENRES[k].encre} t={28} /></View>
                    <T style={{ fontSize: 13, textAlign: "center" }} numberOfLines={1}>{nom}</T>
                  </Pressable>
                ))}
              </View>
            </View>
          ))}
        </Pressable>
      </Pressable>
    </Modal>
  </>);
}
