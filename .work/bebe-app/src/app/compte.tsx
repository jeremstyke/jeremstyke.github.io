// Créer son compte (sauvegarde, changement de téléphone, photos gardées) ou retrouver son suivi sur un nouveau téléphone (2 janv. 2027).
// Une adresse e-mail et un code à 6 chiffres reçu par e-mail : pas de mot de passe, pas de lien magique.
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Bouton, Champ, T, vibrer } from "../composants/ui";
import { creerCompte, emailValide, envoyerCode, message, plusTard, retrouverCompte } from "../lib/compte";
import { useStore } from "../lib/store";
import { C } from "../lib/theme";

const TITRES: Record<string, string> = {
  photo: "Garde ses photos pour toujours",
  livre: "Garde ses photos pour toujours",
  famille: "Ne perds jamais le suivi",
  accueil: "Ne perds jamais le suivi",
};

export default function Compte() {
  const ins = useSafeAreaInsets();
  const { mode, raison } = useLocalSearchParams<{ mode?: string; raison?: string }>();
  const retrouver = mode === "retrouver";
  const bebe = useStore((e) => e.bebes.find((b) => b.id === e.bebeActif)?.prenom || e.profil?.bebe || "bébé");
  const [etape, setEtape] = useState<"email" | "code" | "fini">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [encours, setEncours] = useState(false);
  const [erreur, setErreur] = useState("");
  const [renvoi, setRenvoi] = useState(0);
  const refCode = useRef<any>(null);
  useEffect(() => { if (renvoi <= 0) return; const t = setTimeout(() => setRenvoi(renvoi - 1), 1000); return () => clearTimeout(t); }, [renvoi]);

  const demander = async () => {
    if (!emailValide(email)) { setErreur(message("email")); return; }
    setEncours(true); setErreur("");
    const r = await envoyerCode(email, retrouver ? "retrouver" : "creer");
    setEncours(false);
    if (!r.ok) { setErreur(message(r.raison)); return; }
    setEtape("code"); setCode(""); setRenvoi(45);
    setTimeout(() => refCode.current?.focus(), 300);
  };
  const valider = async (c = code) => {
    if (c.length !== 6 || encours) return;
    setEncours(true); setErreur("");
    const r = retrouver ? await retrouverCompte(email, c) : await creerCompte(email, c);
    setEncours(false);
    if (!r.ok) { setErreur(message(r.raison)); if (r.raison === "expire" || r.raison === "essais") setCode(""); return; }
    vibrer(); setEtape("fini");
  };
  const fermer = () => { if (retrouver && etape === "fini") router.replace("/"); else router.back(); };

  const avantages = [
    ["☁️", "Tout est sauvegardé", "Biberons, dodos, santé et notes, en sécurité."],
    ["📱", "Change de téléphone sans rien perdre", "Tu retrouves tout en une minute, avec ton e-mail."],
    ["📸", "Ses photos gardées pour toujours", "Le livre de " + bebe + " ne se perdra jamais."],
  ];

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1, backgroundColor: C.fond }}>
      <ScrollView contentContainerStyle={{ padding: 22, paddingTop: 18, paddingBottom: ins.bottom + 30 }} keyboardShouldPersistTaps="handled">
        {etape === "fini" ? (
          <View style={{ alignItems: "center", paddingTop: 30, gap: 10 }}>
            <T style={{ fontSize: 56 }}>{retrouver ? "🎉" : "✅"}</T>
            <T f="titre" style={{ fontSize: 26, textAlign: "center" }}>{retrouver ? "Te revoilà !" : "Ton compte est prêt"}</T>
            <T style={{ color: C.doux, fontSize: 16, textAlign: "center" }}>{retrouver ? "Tout le suivi de " + bebe + " revient sur ce téléphone, photos comprises." : "Le suivi de " + bebe + " est sauvegardé. Sur un nouveau téléphone, touche « J'ai déjà un compte » et saisis " + email.trim().toLowerCase() + "."}</T>
            <Bouton titre="Continuer" style={{ marginTop: 18, alignSelf: "stretch" }} onPress={fermer} />
          </View>
        ) : (<>
          <T f="titre" style={{ fontSize: 26 }}>{retrouver ? "Retrouver mon suivi" : TITRES[raison || ""] || "Crée ton compte gratuit"}</T>
          <T style={{ color: C.doux, fontSize: 15, marginTop: 6 }}>{retrouver ? "Saisis l'adresse e-mail de ton compte : on t'envoie un code." : "Juste ton e-mail : pas de mot de passe, un code arrive par e-mail."}</T>

          {!retrouver && etape === "email" && (
            <View style={{ marginTop: 18, gap: 12 }}>
              {avantages.map(([e, t, d]) => (
                <View key={t} style={{ flexDirection: "row", gap: 12, alignItems: "center", backgroundColor: C.blanc, borderRadius: 18, padding: 14 }}>
                  <T style={{ fontSize: 26 }}>{e}</T>
                  <View style={{ flex: 1 }}><T f="gras" style={{ fontSize: 16 }}>{t}</T><T style={{ color: C.doux, fontSize: 14 }}>{d}</T></View>
                </View>
              ))}
            </View>
          )}

          {etape === "email" ? (<>
            <T f="gras" style={{ marginTop: 22, marginBottom: 6 }}>Adresse e-mail</T>
            <Champ valeur={email} onChange={(v) => { setEmail(v); setErreur(""); }} placeholder="prenom@exemple.fr" clavier="email-address" />
            {erreur ? <T style={{ color: C.rouge, marginTop: 8 }}>{erreur}</T> : null}
            <Bouton titre={encours ? "Envoi..." : "Recevoir mon code"} desactive={encours || !email.trim()} style={{ marginTop: 18 }} onPress={demander} />
          </>) : (<>
            <T style={{ marginTop: 22 }}>Code envoyé à <T f="gras">{email.trim().toLowerCase()}</T>. Regarde aussi dans les spams.</T>
            <TextInput ref={refCode} value={code} onChangeText={(v) => { const c = v.replace(/\D/g, "").slice(0, 6); setCode(c); setErreur(""); if (c.length === 6) valider(c); }}
              keyboardType="number-pad" textContentType="oneTimeCode" autoComplete="one-time-code" maxLength={6} placeholder="000000" placeholderTextColor="#B9B6D0" accessibilityLabel="Code à 6 chiffres"
              style={{ marginTop: 14, backgroundColor: C.blanc, borderRadius: 18, borderWidth: 2, borderColor: erreur ? C.rouge : C.ligne, textAlign: "center", fontSize: 34, letterSpacing: 10, paddingVertical: 14, color: C.encre, fontWeight: "700" }} />
            {erreur ? <T style={{ color: C.rouge, marginTop: 8 }}>{erreur}</T> : null}
            {encours ? <ActivityIndicator color={C.violet} style={{ marginTop: 18 }} /> : <Bouton titre="Valider" desactive={code.length !== 6} style={{ marginTop: 18 }} onPress={() => valider()} />}
            <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 10 }}>
              <Pressable accessibilityRole="button" onPress={() => { setEtape("email"); setErreur(""); }} style={{ minHeight: 44, justifyContent: "center" }}><T f="gras" style={{ color: C.violet }}>Changer d'adresse</T></Pressable>
              <Pressable accessibilityRole="button" disabled={renvoi > 0 || encours} onPress={demander} style={{ minHeight: 44, justifyContent: "center" }}><T f="gras" style={{ color: renvoi > 0 ? C.doux : C.violet }}>{renvoi > 0 ? "Renvoyer (" + renvoi + " s)" : "Renvoyer le code"}</T></Pressable>
            </View>
          </>)}

          {!retrouver && etape === "email" && (
            <Pressable accessibilityRole="button" onPress={() => { plusTard(); router.back(); }} style={{ marginTop: 10, minHeight: 48, alignItems: "center", justifyContent: "center" }}>
              <T f="gras" style={{ color: C.doux }}>Plus tard</T>
            </Pressable>
          )}
          <T style={{ color: C.doux, fontSize: 12, marginTop: 16, textAlign: "center" }}>Ton e-mail sert seulement à ton compte. Jamais de pub par e-mail, jamais revendu.</T>
        </>)}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
