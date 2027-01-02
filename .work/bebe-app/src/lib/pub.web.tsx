// Version web (aperçus et captures) : pas de pub, un emplacement gris à la place de la bannière.
import { View, Text } from "react-native";
export const choixPubDisponibles = () => false;
export function demarrerPub() { return Promise.resolve(); }
export async function ouvrirChoixPub() {}
export function BannierePub() {
  return <View style={{ marginTop: 8, height: 50, borderRadius: 14, backgroundColor: "#E2E8F6", alignItems: "center", justifyContent: "center" }}><Text style={{ color: "#5B5880", fontSize: 12 }}>Publicité</Text></View>;
}
export async function interstitielGuide(): Promise<void> {}
export async function interstitiel(): Promise<void> {}
export function PubNative() {
  return <View style={{ height: 120, borderRadius: 22, backgroundColor: "#E2E8F6", alignItems: "center", justifyContent: "center" }}><Text style={{ color: "#5B5880", fontSize: 12 }}>Annonce</Text></View>;
}
