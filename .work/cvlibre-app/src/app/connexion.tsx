// Mon compte CVLibre (facultatif) : connexion par code reçu par e-mail, déconnexion, suppression du compte.
import { router } from "expo-router";
import { useState } from "react";
import { Alert, ScrollView, Switch, Text, View, useColorScheme } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { deconnecter, envoyerCode, supprimerCompte, useUtilisateur, verifierCode } from "../lib/compte";
import { useRappelMail } from "../lib/candidatures";
import { choixPubDisponibles, ouvrirChoixPub } from "../lib/pub";
import { C } from "../lib/theme";
import { Aide, Bouton, Carte, Champ, Contact } from "../lib/ui";

const RAISONS: Record<string, string> = {
  trop: "Trop de demandes. Réessayez dans une heure.",
  reseau: "Pas de connexion Internet. Réessayez.",
  code: "Ce code n'est pas le bon. Vérifiez l'e-mail reçu.",
  expire: "Ce code a expiré. Demandez-en un nouveau.",
  email: "Cette adresse e-mail n'est pas valable.",
};

export default function Connexion() {
  useColorScheme(); // redessine l'écran quand le mode sombre change
  const ins = useSafeAreaInsets();
  const u = useUtilisateur();
  const [rappel, setRappel] = useRappelMail();
  const [email, setEmail] = useState(""), [code, setCode] = useState(""), [etape, setEtape] = useState<"email" | "code">("email"), [charge, setCharge] = useState(false), [erreur, setErreur] = useState("");

  async function demander() {
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email.trim())) { setErreur(RAISONS.email); return; }
    setCharge(true); setErreur("");
    const r = await envoyerCode(email);
    setCharge(false);
    if (r) { setErreur(RAISONS[r] || "L'envoi n'a pas marché. Réessayez."); return; }
    setEtape("code");
  }
  async function valider() {
    setCharge(true); setErreur("");
    const r = await verifierCode(email, code);
    setCharge(false);
    if (r) { setErreur(RAISONS[r] || "La connexion n'a pas marché. Réessayez."); return; }
    setCode(""); setEtape("email");
    if (router.canGoBack()) router.back();
  }
  function supprimer() {
    Alert.alert("Supprimer mon compte ?", "Votre compte et les candidatures gardées en ligne seront effacés. C'est définitif. Ce qui est sur ce téléphone reste sur ce téléphone.", [
      { text: "Annuler", style: "cancel" },
      { text: "Supprimer", style: "destructive", onPress: async () => {
        const e = await supprimerCompte();
        Alert.alert(e ? "La suppression n'a pas marché" : "Compte supprimé", e ? "Réessayez ou écrivez à contact@cvlibre.com." : "Votre compte CVLibre a été supprimé.");
      } },
    ]);
  }

  return (
    <ScrollView style={{ backgroundColor: C.fond }} contentContainerStyle={{ padding: 20, paddingBottom: ins.bottom + 30 }} keyboardShouldPersistTaps="handled">
      {u ? (
        <>
          <Carte>
            <Text style={{ fontSize: 18, fontWeight: "800", color: C.encre }}>✓ Connecté</Text>
            <Text style={{ fontSize: 16, color: C.encre2, marginTop: 4 }}>{u.email}</Text>
            <Aide>Vos candidatures sont aussi gardées dans votre compte : vous les retrouvez sur cvlibre.com/candidatures. Votre CV et vos lettres restent sur ce téléphone.</Aide>
          </Carte>
          <Carte>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
              <Text style={{ flex: 1, fontSize: 16, fontWeight: "700", color: C.encre, lineHeight: 22 }}>📧 M'envoyer un e-mail le jour de la relance</Text>
              <Switch value={rappel} onValueChange={(on) => { setRappel(on).then((ok) => { if (!ok) Alert.alert("Pas enregistré", "Vérifiez votre connexion Internet et réessayez."); }); }} trackColor={{ true: C.bleu }} accessibilityLabel="M'envoyer un e-mail le jour de la relance" />
            </View>
            <Aide>Arrêt en un clic depuis l'e-mail.</Aide>
          </Carte>
          <Bouton titre="Me déconnecter" type="contour" onPress={() => deconnecter()} style={{ marginBottom: 12 }} />
          <Bouton titre="Supprimer mon compte" type="danger" onPress={supprimer} />
        </>
      ) : (
        <Carte>
          <Text style={{ fontSize: 18, fontWeight: "800", color: C.encre }}>Se connecter à CVLibre</Text>
          <Aide style={{ marginBottom: 14 }}>Facultatif et gratuit, sans mot de passe. Le même compte que sur cvlibre.com : vos candidatures vous suivent sur le site, et vous pouvez recevoir le rappel de relance par e-mail.</Aide>
          {etape === "email" ? (
            <>
              <Champ label="Votre adresse e-mail" value={email} onChangeText={setEmail} placeholder="prenom.nom@exemple.fr" autoCapitalize="none" autoComplete="email" keyboardType="email-address" textContentType="emailAddress" />
              <Bouton titre="Recevoir mon code" onPress={demander} charge={charge} />
            </>
          ) : (
            <>
              <Aide style={{ marginBottom: 10 }}>Un code à 6 chiffres vient d'être envoyé à {email.trim()}. Pensez aux courriers indésirables.</Aide>
              <Champ label="Code reçu par e-mail" value={code} onChangeText={(t) => setCode(t.replace(/\D/g, "").slice(0, 6))} placeholder="123456" keyboardType="number-pad" textContentType="oneTimeCode" autoComplete="one-time-code" />
              <Bouton titre="Me connecter" onPress={valider} charge={charge} desactive={code.length !== 6} />
              <Bouton titre="Changer d'adresse ou renvoyer le code" type="lien" onPress={() => { setEtape("email"); setErreur(""); }} />
            </>
          )}
          {erreur ? <Text style={{ color: C.rouge, fontSize: 15, marginTop: 10, fontWeight: "600" }}>{erreur}</Text> : null}
        </Carte>
      )}
      {choixPubDisponibles() ? <Bouton titre="Mes choix sur la publicité" type="lien" onPress={ouvrirChoixPub} /> : null}
      <Contact style={{ marginTop: 8 }} />
    </ScrollView>
  );
}
