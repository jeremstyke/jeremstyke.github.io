// Connexion pour les QR codes dynamiques (31 déc 2026) : code reçu par e-mail, comme sur le site. Suppression du compte possible ici.
import React, { useEffect, useState } from "react";
import { ScrollView, View, Text, Alert, Platform, KeyboardAvoidingView, Pressable } from "react-native";
import { router, Stack } from "expo-router";
import { Bouton, Champ, s } from "../composants/ui";
import { C } from "../lib/theme";
import { L, connecte, envoyerCode, verifierCode, deconnecter, supprimerCompte, erreur, moi } from "../lib/dyn";

export default function Dynamique() {
  const [ok, setOk] = useState<boolean | null>(null);
  const [email, setEmail] = useState(""), [code, setCode] = useState(""), [etape, setEtape] = useState(1);
  const [msg, setMsg] = useState(""), [charge, setCharge] = useState(false), [qui, setQui] = useState("");
  const [codes, setCodes] = useState<any[]>([]), [mois, setMois] = useState(0);
  useEffect(() => { connecte().then((c) => { setOk(c); if (c) moi().then((j) => { if (j && j.ok) { setQui(j.email || ""); setCodes(j.codes || []); setMois(j.mois || 0); } else setOk(false); }); }); }, []);
  async function envoyer() {
    setCharge(true); setMsg("");
    const j = await envoyerCode(email.trim()); setCharge(false);
    if (!j.ok) { setMsg(erreur(j)); return; }
    setEtape(2);
  }
  async function valider() {
    setCharge(true); setMsg("");
    const j = await verifierCode(email.trim(), code.trim()); setCharge(false);
    if (!j.ok) { setMsg(erreur(j)); return; }
    setOk(true); setQui(email.trim());
    moi().then((m) => { if (m && m.ok) { setCodes(m.codes || []); setMois(m.mois || 0); } });
    if (router.canGoBack()) router.back();
  }
  function supprimer() {
    const go = async () => { const j = await supprimerCompte(); if (j.ok) { setOk(false); setQui(""); setEtape(1); } else setMsg(erreur(j)); };
    const txt = L("Supprimer votre compte et tous vos QR codes dynamiques ? Les codes déjà imprimés ne marcheront plus. C'est définitif.", "Delete your account and all your dynamic QR codes? Printed codes will stop working. This cannot be undone.");
    if (Platform.OS === "web") { if (confirm(txt)) go(); return; }
    Alert.alert(L("Supprimer le compte", "Delete account"), txt, [{ text: L("Annuler", "Cancel"), style: "cancel" }, { text: L("Supprimer", "Delete"), style: "destructive", onPress: go }]);
  }
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <Stack.Screen options={{ title: L("Mon compte", "My account") }} />
      <ScrollView style={s.ecran} contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
        <View style={s.carte}>
          <Text style={s.h2}>{ok ? L("Mon compte", "My account") : L("Connexion", "Sign in")}</Text>
          <Text style={{ color: C.doux, lineHeight: 21, marginBottom: 14 }}>{L("Un QR code dynamique mène vers un lien que vous pouvez changer à tout moment, même après l'avoir imprimé. Vous voyez aussi combien de fois il est scanné. Pour les retrouver et les modifier, connectez-vous avec votre e-mail : nous vous envoyons un code, sans mot de passe.", "A dynamic QR code leads to a link you can change at any time, even after printing it. You also see how many times it is scanned. To find and edit them, sign in with your email: we send you a code, no password.")}</Text>
          {ok ? (<>
            <Text style={{ color: C.ok, fontWeight: "800", marginBottom: 12 }}>{L("✓ Connecté", "✓ Signed in") + (qui ? " : " + qui : "")}</Text>
            <View style={{ flexDirection: "row", gap: 8, marginBottom: 14 }}>
              {[[String(codes.length), L("QR dynamiques", "Dynamic QR")], [String(codes.reduce((a, c) => a + (c.scans || 0), 0)), L("scans au total", "total scans")], [String(mois), L("scans ce mois", "scans this month")]].map(([n, l]) => (
                <View key={l} style={{ flex: 1, backgroundColor: C.pale, borderRadius: 12, padding: 10, alignItems: "center" }}>
                  <Text style={{ fontSize: 20, fontWeight: "800", color: C.encre }}>{n}</Text>
                  <Text style={{ fontSize: 12, color: C.doux, textAlign: "center" }}>{l}</Text>
                </View>
              ))}
            </View>
            <Bouton titre={L("Voir mes stats", "See my stats")} onPress={() => router.push("/stats")} />
            <View style={{ height: 10 }} />
            <Bouton titre={L("Créer un QR code dynamique", "Create a dynamic QR code")} type="doux" onPress={() => router.push({ pathname: "/creer", params: { type: "lien", dyn: "1" } })} />
            <View style={{ height: 10 }} />
            <Bouton titre={L("Se déconnecter", "Sign out")} type="doux" onPress={async () => { await deconnecter(); setOk(false); setEtape(1); }} />
            <View style={{ height: 10 }} />
            <Bouton titre={L("Supprimer mon compte", "Delete my account")} type="contour" onPress={supprimer} />
          </>) : etape === 1 ? (<>
            <Champ label="E-mail" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} textContentType="emailAddress" />
            <Bouton titre={L("Recevoir mon code", "Get my code")} onPress={envoyer} />
          </>) : (<>
            <Text style={{ color: C.doux, marginBottom: 10 }}>{L("Code envoyé à ", "Code sent to ") + email}</Text>
            <Champ label={L("Code reçu par e-mail", "Code from the email")} value={code} onChangeText={setCode} keyboardType="number-pad" textContentType="oneTimeCode" />
            <Bouton titre={L("Valider", "Confirm")} onPress={valider} />
            <View style={{ height: 10 }} />
            <Bouton titre={L("Changer d'e-mail", "Change email")} type="doux" onPress={() => { setEtape(1); setCode(""); }} />
          </>)}
          {charge ? <Text style={{ color: C.doux, marginTop: 10 }}>…</Text> : null}
          {msg ? <Text style={{ color: C.rouge, marginTop: 10 }}>{msg}</Text> : null}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
