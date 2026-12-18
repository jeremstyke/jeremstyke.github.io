import { View, ScrollView, Pressable, Linking, Switch, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import * as StoreReview from "expo-store-review";
import Constants from "expo-constants";
import { useApp } from "../../lib/ctx";
import { T, Card } from "../../lib/ui";
import { C } from "../../lib/theme";
import { activer } from "../../lib/notif";
import { MAJ } from "../../lib/vacdata";
function Ligne({ t, sous, onPress, droite }: { t: string; sous?: string; onPress?: () => void; droite?: React.ReactNode }) {
  return (
    <Pressable onPress={onPress} disabled={!onPress} style={({ pressed }) => ({ flexDirection: "row", alignItems: "center", paddingVertical: 13, opacity: pressed ? 0.6 : 1 })}>
      <View style={{ flex: 1, paddingRight: 12 }}><T w="semi" style={{ fontSize: 15.5 }}>{t}</T>{sous ? <T style={{ color: C.soft, fontSize: 13 }}>{sous}</T> : null}</View>
      {droite ?? (onPress ? <T w="bold" style={{ color: C.mist, fontSize: 18 }}>›</T> : null)}
    </Pressable>
  );
}
export default function Reglages() {
  const ins = useSafeAreaInsets(); const r = useRouter(); const { s, dep, maj } = useApp();
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ paddingTop: ins.top + 12, paddingHorizontal: 18, paddingBottom: 40, gap: 14 }}>
      <T w="bold" style={{ fontSize: 28 }}>Réglages</T>
      <Card style={{ paddingVertical: 2 }}>
        <Ligne t="Mon département" sous={dep ? dep.n + " (" + dep.c + "), académie de " + dep.a + ", " + (dep.z.length === 1 ? "zone " + dep.z : dep.z) : ""} onPress={() => r.push("/choisir")} />
        <View style={{ height: 1, backgroundColor: C.line }} />
        <Ligne t="Rappels" sous="Une semaine avant les vacances et la veille de la rentrée" droite={<Switch value={!!s?.rappels} onValueChange={async v => { const on = await activer(v); maj({ rappels: on }); if (v && !on) Alert.alert("Notifications refusées", "Activez-les dans Réglages > Vacances scolaires > Notifications."); }} />} />
      </Card>
      <Card style={{ paddingVertical: 2 }}>
        <Ligne t="Noter l'appli" sous="Un avis aide beaucoup une petite appli gratuite" onPress={() => StoreReview.requestReview().catch(() => { })} />
        <View style={{ height: 1, backgroundColor: C.line }} />
        <Ligne t="Faire un tirage au sort de cadeaux" sous="Qui offre à qui ?, gratuit, pour Noël, les anniversaires..." onPress={() => Linking.openURL("https://apps.apple.com/fr/app/id6846871174")} />
        <View style={{ height: 1, backgroundColor: C.line }} />
        <Ligne t="Créer un CV gratuit" sous="CVLibre, PDF et Word sans payer" onPress={() => Linking.openURL("https://apps.apple.com/fr/app/id6846212912")} />
      </Card>
      <Card style={{ paddingVertical: 2 }}>
        <Ligne t="Confidentialité" sous="Aucun compte, aucune donnée collectée" onPress={() => Linking.openURL("https://jeremstyke.github.io/vacances-scolaires/confidentialite/")} />
        <View style={{ height: 1, backgroundColor: C.line }} />
        <Ligne t="Contact" sous="contact@cvlibre.com" onPress={() => Linking.openURL("mailto:contact@cvlibre.com?subject=Vacances%20scolaires")} />
      </Card>
      <T style={{ color: C.mist, fontSize: 12, textAlign: "center", lineHeight: 17 }}>Source : calendrier scolaire officiel du ministère de l'Éducation nationale (données ouvertes, data.education.gouv.fr). Dates intégrées le {MAJ}, puis mises à jour automatiquement.{"\n"}Version {Constants.expoConfig?.version}</T>
    </ScrollView>
  );
}
