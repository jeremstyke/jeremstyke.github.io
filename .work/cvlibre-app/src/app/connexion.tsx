// Mon compte CVLibre (facultatif) : connexion par code reçu par e-mail, déconnexion, suppression du compte.
import { L, EN, PAYS, PAGE } from "../lib/i18n";
import { router } from "expo-router";
import { useState } from "react";
import { Alert, ScrollView, Switch, Text, View, useColorScheme } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { deconnecter, envoyerCode, supprimerCompte, useUtilisateur, verifierCode } from "../lib/compte";
import { useRappelMail } from "../lib/candidatures";
import { choixPubDisponibles, ouvrirChoixPub } from "../lib/pub";
import { C } from "../lib/theme";
import { Aide, Bouton, Carte, Champ, Contact } from "../lib/ui";

const RAISONS: Record<string, string> = EN ? {
  trop: "Too many requests. Try again in an hour.",
  reseau: "No internet connection. Please try again.",
  code: "This code is not right. Check the email you received.",
  expire: "This code has expired. Ask for a new one.",
  email: "This email address is not valid.",
} : {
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
    if (r) { setErreur(RAISONS[r] || L("L'envoi n'a pas marché. Réessayez.", "Sending did not work. Please try again.")); return; }
    setEtape("code");
  }
  async function valider() {
    setCharge(true); setErreur("");
    const r = await verifierCode(email, code);
    setCharge(false);
    if (r) { setErreur(RAISONS[r] || L("La connexion n'a pas marché. Réessayez.", "Sign-in did not work. Please try again.")); return; }
    setCode(""); setEtape("email");
    if (router.canGoBack()) router.back();
  }
  function supprimer() {
    Alert.alert(L("Supprimer mon compte ?", "Delete my account?"), L("Votre compte et les candidatures gardées en ligne seront effacés. C'est définitif. Ce qui est sur ce téléphone reste sur ce téléphone.", "Your account and the applications saved online will be deleted. This cannot be undone. What is on this phone stays on this phone."), [
      { text: L("Annuler", "Cancel"), style: "cancel" },
      { text: L("Supprimer", "Delete"), style: "destructive", onPress: async () => {
        const e = await supprimerCompte();
        Alert.alert(e ? L("La suppression n'a pas marché", "Deletion did not work") : L("Compte supprimé", "Account deleted"), e ? L("Réessayez ou écrivez à contact@cvlibre.com.", "Try again or write to contact@cvlibre.com.") : L("Votre compte CVLibre a été supprimé.", "Your CVLibre account has been deleted."));
      } },
    ]);
  }

  return (
    <ScrollView style={{ backgroundColor: C.fond }} contentContainerStyle={{ padding: 20, paddingBottom: ins.bottom + 30 }} keyboardShouldPersistTaps="handled">
      {u ? (
        <>
          <Carte>
            <Text style={{ fontSize: 18, fontWeight: "800", color: C.encre }}>{L("✓ Connecté", "✓ Signed in")}</Text>
            <Text style={{ fontSize: 16, color: C.encre2, marginTop: 4 }}>{u.email}</Text>
            <Aide>{L("Vos candidatures sont aussi gardées dans votre compte : vous les retrouvez sur cvlibre.com/candidatures. Votre CV et vos lettres restent sur ce téléphone.", "Your applications are also saved in your account: you will find them on cvlibre.com/en/application-tracker. Your resume and letters stay on this phone.")}</Aide>
          </Carte>
          <Carte>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
              <Text style={{ flex: 1, fontSize: 16, fontWeight: "700", color: C.encre, lineHeight: 22 }}>{L("📧 M'envoyer un e-mail le jour de la relance", "📧 Email me on follow-up day")}</Text>
              <Switch value={rappel} onValueChange={(on) => { setRappel(on).then((ok) => { if (!ok) Alert.alert(L("Pas enregistré", "Not saved"), L("Vérifiez votre connexion Internet et réessayez.", "Check your internet connection and try again.")); }); }} trackColor={{ true: C.bleu }} accessibilityLabel={L("M'envoyer un e-mail le jour de la relance", "Email me on follow-up day")} />
            </View>
            <Aide>{L("Arrêt en un clic depuis l'e-mail.", "Stop in one click from the email.")}</Aide>
          </Carte>
          <Bouton titre={L("Me déconnecter", "Sign out")} type="contour" onPress={() => deconnecter()} style={{ marginBottom: 12 }} />
          <Bouton titre={L("Supprimer mon compte", "Delete my account")} type="danger" onPress={supprimer} />
        </>
      ) : (
        <Carte>
          <Text style={{ fontSize: 18, fontWeight: "800", color: C.encre }}>{L("Se connecter à CVLibre", "Sign in to CVLibre")}</Text>
          <Aide style={{ marginBottom: 14 }}>{L("Facultatif et gratuit, sans mot de passe. Le même compte que sur cvlibre.com : vos candidatures vous suivent sur le site, et vous pouvez recevoir le rappel de relance par e-mail.", "Optional and free, no password. The same account as on cvlibre.com: your applications follow you on the website, and you can get the follow-up reminder by email.")}</Aide>
          {etape === "email" ? (
            <>
              <Champ label={L("Votre adresse e-mail", "Your email address")} value={email} onChangeText={setEmail} placeholder={L("prenom.nom@exemple.fr", "name@example.com")} autoCapitalize="none" autoComplete="email" keyboardType="email-address" textContentType="emailAddress" />
              <Bouton titre={L("Recevoir mon code", "Get my code")} onPress={demander} charge={charge} />
            </>
          ) : (
            <>
              <Aide style={{ marginBottom: 10 }}>{L(`Un code à 6 chiffres vient d'être envoyé à ${email.trim()}. Pensez aux courriers indésirables.`, `A 6-digit code was just sent to ${email.trim()}. Check your spam folder too.`)}</Aide>
              <Champ label={L("Code reçu par e-mail", "Code from the email")} value={code} onChangeText={(t) => setCode(t.replace(/\D/g, "").slice(0, 6))} placeholder="123456" keyboardType="number-pad" textContentType="oneTimeCode" autoComplete="one-time-code" />
              <Bouton titre={L("Me connecter", "Sign in")} onPress={valider} charge={charge} desactive={code.length !== 6} />
              <Bouton titre={L("Changer d'adresse ou renvoyer le code", "Change email or resend the code")} type="lien" onPress={() => { setEtape("email"); setErreur(""); }} />
            </>
          )}
          {erreur ? <Text style={{ color: C.rouge, fontSize: 15, marginTop: 10, fontWeight: "600" }}>{erreur}</Text> : null}
        </Carte>
      )}
      {choixPubDisponibles() ? <Bouton titre={L("Mes choix sur la publicité", "My ad choices")} type="lien" onPress={ouvrirChoixPub} /> : null}
      <Contact style={{ marginTop: 8 }} />
    </ScrollView>
  );
}
