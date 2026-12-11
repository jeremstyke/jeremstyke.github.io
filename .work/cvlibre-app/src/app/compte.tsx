// Compte facultatif : connexion par code e-mail, enregistrer ou retrouver son CV, se déconnecter, supprimer le compte
import { useEffect, useState } from "react";
import { Alert, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { chargerCV, deconnecter, enregistrerCV, envoyerCode, mesCV, supprimerCompte, utilisateur, verifierCode, type CvEnLigne } from "../lib/compte";
import { cvStore, emptyCV } from "../lib/store";
import { C } from "../lib/theme";
import { Aide, Bouton, Carte, Champ } from "../lib/ui";

export default function Compte() {
  const ins = useSafeAreaInsets();
  const [email, setEmail] = useState(""), [code, setCode] = useState(""), [etape, setEtape] = useState<"mail" | "code" | "ok">("mail");
  const [moi, setMoi] = useState<string>(""), [liste, setListe] = useState<CvEnLigne[]>([]), [msg, setMsg] = useState(""), [charge, setCharge] = useState(false);

  async function rafraichir() { const u = await utilisateur(); if (u) { setMoi(u.email || ""); setEtape("ok"); setListe(await mesCV()); } }
  useEffect(() => { rafraichir(); }, []);

  async function envoyer() { if (!/.+@.+\..+/.test(email)) { setMsg("Indiquez une adresse e-mail valide."); return; } setCharge(true); const e = await envoyerCode(email); setCharge(false); if (e) { setMsg("L'envoi n'a pas marché. Réessayez dans un instant."); return; } setEtape("code"); setMsg("Un e-mail vient de partir. Saisissez le code qu'il contient."); }
  async function verifier() { setCharge(true); const e = await verifierCode(email, code); setCharge(false); if (e) { setMsg("Code incorrect ou expiré."); return; } setMsg(""); await rafraichir(); }
  async function enregistrer(id?: string) { setCharge(true); const r = await enregistrerCV(cvStore.get(), id); setCharge(false); setMsg(r.error || "Votre CV est enregistré dans votre compte."); setListe(await mesCV()); }
  async function charger(id: string) { const d = await chargerCV(id); if (d) { cvStore.remplacer({ ...emptyCV(), ...d, photo: cvStore.get().photo }); setMsg("Ce CV est maintenant sur votre téléphone."); } }

  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: ins.bottom + 30 }} keyboardShouldPersistTaps="handled">
      {etape !== "ok" ? (
        <Carte>
          <Text style={{ fontSize: 19, fontWeight: "800", color: C.encre }}>Garder mon CV en ligne</Text>
          <Aide style={{ marginBottom: 14 }}>Facultatif et gratuit. Le compte garde votre CV en ligne : vous le retrouvez sur cvlibre.com ou sur un autre téléphone. Pas de mot de passe : un code vous est envoyé par e-mail.</Aide>
          {etape === "mail" ? (<>
            <Champ label="Votre e-mail" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" textContentType="emailAddress" placeholder="Ex. camille.martin@gmail.com" />
            <Bouton titre="Recevoir mon code" onPress={envoyer} charge={charge} />
          </>) : (<>
            <Champ label="Code reçu par e-mail" value={code} onChangeText={setCode} keyboardType="number-pad" textContentType="oneTimeCode" placeholder="123456" />
            <Bouton titre="Me connecter" onPress={verifier} charge={charge} />
            <Bouton titre="Changer d'adresse e-mail" type="lien" onPress={() => { setEtape("mail"); setCode(""); }} />
          </>)}
          {msg ? <Aide>{msg}</Aide> : null}
        </Carte>
      ) : (<>
        <Carte>
          <Text style={{ fontSize: 17, color: C.encre }}>Connecté avec <Text style={{ fontWeight: "800" }}>{moi}</Text></Text>
          <Bouton titre={liste.length ? "Mettre à jour mon CV en ligne" : "Enregistrer mon CV en ligne"} onPress={() => enregistrer(liste[0]?.id)} charge={charge} style={{ marginTop: 14 }} />
          {msg ? <Aide>{msg}</Aide> : null}
        </Carte>
        {liste.length ? <Carte>
          <Text style={{ fontSize: 17, fontWeight: "800", color: C.encre, marginBottom: 8 }}>Mes CV en ligne</Text>
          {liste.map((c) => <View key={c.id} style={{ marginBottom: 10 }}><Text style={{ fontSize: 16, color: C.encre }}>{c.title}</Text><Bouton titre="Reprendre ce CV sur le téléphone" type="lien" onPress={() => Alert.alert("Reprendre ce CV ?", "Il remplacera le CV en cours sur ce téléphone.", [{ text: "Annuler", style: "cancel" }, { text: "Reprendre", onPress: () => charger(c.id) }])} /></View>)}
        </Carte> : null}
        <Bouton titre="Me déconnecter" type="contour" onPress={async () => { await deconnecter(); setEtape("mail"); setMoi(""); setListe([]); setMsg(""); }} />
        <Bouton titre="Supprimer mon compte" type="danger" style={{ marginTop: 12 }} onPress={() => Alert.alert("Supprimer votre compte ?", "Votre compte et vos CV enregistrés en ligne seront effacés. Le CV sur ce téléphone reste.", [{ text: "Annuler", style: "cancel" }, { text: "Supprimer", style: "destructive", onPress: async () => { const e = await supprimerCompte(); if (e) setMsg("La suppression n'a pas marché. Réessayez."); else { setEtape("mail"); setMoi(""); setListe([]); setMsg("Votre compte est supprimé."); } } }])} />
      </>)}
    </ScrollView>
  );
}
