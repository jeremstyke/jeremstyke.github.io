// Rejoindre le suivi d'un bébé : lien d'invitation (monsuivibebe://rejoindre?f=...&r=parent|garde) ou lien collé à la main.
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ScrollView, View } from "react-native";
import { Bouton, Champ, T } from "../composants/ui";
import { lire, rejoindre } from "../lib/store";
import { C } from "../lib/theme";

const RE = /([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i;

export default function Rejoindre() {
  const q = useLocalSearchParams<{ f?: string; r?: string }>();
  const [lien, setLien] = useState(q.f ? "monsuivibebe://rejoindre?f=" + q.f + "&r=" + (q.r || "parent") : "");
  const [prenom, setPrenom] = useState("");
  const [err, setErr] = useState("");
  const [encours, setEncours] = useState(false);
  const f = (lien.match(RE) || [])[1];
  const role = /r=garde/.test(lien) ? "garde" : "parent";
  const deja = lire().profil;
  return (
    <ScrollView contentContainerStyle={{ padding: 22 }} keyboardShouldPersistTaps="handled">
      <T f="titre" style={{ fontSize: 24, marginBottom: 8 }}>Rejoindre le suivi</T>
      <T style={{ color: C.doux, marginBottom: 18 }}>Colle le lien reçu par message. Tu verras et noteras tout en direct avec la famille.</T>
      {deja && <View style={{ backgroundColor: C.relais, borderRadius: 16, padding: 12, marginBottom: 14 }}><T style={{ color: C.relaisEncre }}>Tu suis déjà {deja.bebe || "un bébé"} sur ce téléphone. En rejoignant un autre suivi, tu quittes celui-ci.</T></View>}
      <T f="gras" style={{ marginBottom: 6 }}>Lien d'invitation</T>
      <Champ valeur={lien} onChange={(s) => { setLien(s); setErr(""); }} placeholder="monsuivibebe://rejoindre?..." />
      {!!f && <T style={{ marginTop: 6, color: C.mentheEncre }}>{role === "garde" ? "Invitation pour garder l'enfant (nounou, famille)" : "Invitation en tant que parent"}</T>}
      <T f="gras" style={{ marginTop: 16, marginBottom: 6 }}>Ton prénom</T>
      <Champ valeur={prenom} onChange={setPrenom} placeholder={role === "garde" ? "Mamie, Nounou Sophie..." : "Ton prénom"} />
      {!!err && <T style={{ color: C.rouge, marginTop: 10 }}>{err}</T>}
      <Bouton titre={encours ? "Un instant..." : "Rejoindre"} desactive={!f || encours} style={{ marginTop: 22 }} onPress={async () => {
        setEncours(true);
        try { await rejoindre(f!, prenom, role); router.replace("/"); }
        catch { setErr("Ce lien ne marche pas, ou il n'y a pas de connexion. Demande un nouveau lien au parent."); }
        setEncours(false);
      }} />
    </ScrollView>
  );
}
