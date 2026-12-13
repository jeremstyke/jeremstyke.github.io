// Écran d'abonnement QR Code Panda Pro (QR codes modifiables).
import React, { useState } from "react";
import { ScrollView, View, Text, Pressable, Linking, Alert } from "react-native";
import { router, Stack } from "expo-router";
import { Bouton, s, I, Icone } from "../composants/ui";
import { C } from "../lib/theme";
import { PRO_ANNUEL, PRO_MENSUEL, usePro } from "../lib/pro";

const AVANTAGES = [
  "QR codes modifiables : changez le lien même après l'impression",
  "Le nombre de scans de chaque QR code",
  "Vos anciens QR codes modifiables restent gratuits",
];

export default function Pro() {
  const { pro, offres, acheter, restaurer, occupe } = usePro();
  const [choix, setChoix] = useState(PRO_ANNUEL), [err, setErr] = useState("");
  const prixA = offres[PRO_ANNUEL]?.prix || "19,99 €", prixM = offres[PRO_MENSUEL]?.prix || "2,99 €";

  async function go() {
    setErr("");
    const m = await acheter(choix);
    if (m) setErr(m); else if (router.canGoBack()) router.back();
  }

  return (
    <ScrollView style={s.ecran} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <Stack.Screen options={{ title: "QR Code Panda Pro" }} />
      <View style={{ backgroundColor: C.bleu, borderRadius: 22, padding: 20, marginBottom: 16 }}>
        <Text style={{ color: "#bcc6ff", fontSize: 13, fontWeight: "800", textTransform: "uppercase", letterSpacing: 0.6 }}>7 jours gratuits</Text>
        <Text style={{ color: "#fff", fontSize: 23, fontWeight: "900", marginTop: 4, lineHeight: 28 }}>Des QR codes que vous pouvez changer à tout moment</Text>
      </View>

      {pro ? (
        <View style={s.carte}><Text style={[s.h2, { marginBottom: 4 }]}>Vous êtes abonné à Pro</Text><Text style={{ color: C.doux, lineHeight: 20 }}>Merci ! Vous pouvez créer autant de QR codes modifiables que vous voulez.</Text><Text onPress={() => Linking.openURL("https://apps.apple.com/account/subscriptions")} style={{ color: C.bleu, fontWeight: "700", marginTop: 10 }}>Gérer ou annuler mon abonnement</Text></View>
      ) : null}

      <View style={s.carte}>
        {AVANTAGES.map((a) => (
          <View key={a} style={{ flexDirection: "row", gap: 10, alignItems: "flex-start", marginBottom: 10 }}>
            <Icone d="M5 12l5 5 9-11" c={C.ok} t={22} /><Text style={{ flex: 1, color: C.encre, fontSize: 16, lineHeight: 22 }}>{a}</Text>
          </View>
        ))}
      </View>

      {!pro ? (<>
        {[{ id: PRO_ANNUEL, t: "Annuel", p: prixA + " par an", b: "Le plus avantageux" }, { id: PRO_MENSUEL, t: "Mensuel", p: prixM + " par mois", b: "" }].map((o) => (
          <Pressable key={o.id} accessibilityRole="radio" accessibilityState={{ checked: choix === o.id }} onPress={() => setChoix(o.id)} style={[s.carte, { borderWidth: 2, borderColor: choix === o.id ? C.bleu : C.ligne, flexDirection: "row", alignItems: "center", gap: 12 }]}>
            <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: choix === o.id ? C.bleu : C.ligne, alignItems: "center", justifyContent: "center" }}>{choix === o.id ? <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: C.bleu }} /> : null}</View>
            <View style={{ flex: 1 }}><Text style={{ fontSize: 17, fontWeight: "800", color: C.encre }}>{o.t}</Text><Text style={{ color: C.doux, marginTop: 2 }}>7 jours gratuits, puis {o.p}</Text></View>
            {o.b ? <Text style={{ color: C.ok, fontWeight: "800", fontSize: 12 }}>{o.b}</Text> : null}
          </Pressable>
        ))}
        <View style={{ flexDirection: "row", marginTop: 4 }}><Bouton titre={occupe ? "Un instant…" : "Essayer 7 jours gratuitement"} onPress={go} desactive={occupe} /></View>
        {err ? <Text style={{ color: C.rouge, marginTop: 10, textAlign: "center" }}>{err}</Text> : null}
      </>) : null}

      <Text onPress={async () => { const ok = await restaurer(); Alert.alert(ok ? "Abonnement retrouvé" : "Aucun abonnement trouvé", ok ? "QR Code Panda Pro est activé." : "Aucun abonnement Pro actif sur ce compte Apple."); }} style={{ color: C.bleu, fontWeight: "700", textAlign: "center", marginTop: 16 }}>Restaurer mes achats</Text>

      <Text style={{ color: C.doux, fontSize: 12, lineHeight: 17, marginTop: 16, textAlign: "center" }}>
        L'abonnement se renouvelle automatiquement à la fin de chaque période, sauf si vous l'annulez au moins 24 heures avant. Le paiement est débité sur votre compte Apple à la fin de l'essai gratuit. Vous pouvez gérer ou annuler l'abonnement dans les réglages de votre compte Apple.
      </Text>
      <View style={{ flexDirection: "row", justifyContent: "center", gap: 18, marginTop: 10 }}>
        <Text style={{ color: C.doux, fontSize: 12, textDecorationLine: "underline" }} onPress={() => Linking.openURL("https://www.apple.com/legal/internet-services/itunes/dev/stdeula/")}>Conditions d'utilisation</Text>
        <Text style={{ color: C.doux, fontSize: 12, textDecorationLine: "underline" }} onPress={() => Linking.openURL("https://qrcodegratuit.org/confidentialite/?src=app")}>Confidentialité</Text>
      </View>
    </ScrollView>
  );
}
