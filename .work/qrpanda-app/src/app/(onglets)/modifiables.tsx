// Onglet « Modifiables » : QR codes dynamiques (création avec QR Code Panda Pro, anciens codes gratuits) (changer le lien après impression, voir les scans).
import React, { useCallback, useState } from "react";
import { ScrollView, View, Text, Pressable, ActivityIndicator, Linking } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import QR from "../../composants/QR";
import { Bouton, Champ, s, I, Icone } from "../../composants/ui";
import { C } from "../../lib/theme";
import { usePro } from "../../lib/pro";
import { STYLE_DEFAUT } from "../../lib/qr";
import { creer, envoyerCode, jeton, lienDyn, message, moi, verifierCode, type CodeDyn } from "../../lib/dyn";

export default function Modifiables() {
  const ins = useSafeAreaInsets();
  const { pro } = usePro();
  const [etat, setEtat] = useState<"charge" | "mail" | "code" | "ok">("charge");
  const [email, setEmail] = useState(""), [code, setCode] = useState(""), [msg, setMsg] = useState(""), [occupe, setOccupe] = useState(false);
  const [moiEmail, setMoiEmail] = useState(""), [codes, setCodes] = useState<CodeDyn[]>([]);
  const [nom, setNom] = useState(""), [dest, setDest] = useState(""), [errC, setErrC] = useState("");

  const charger = useCallback(async () => {
    if (!(await jeton())) { setEtat("mail"); return; }
    const j = await moi();
    if (!j.ok) { setEtat("mail"); return; }
    setMoiEmail(j.email || ""); setCodes(j.codes || []); setEtat("ok");
  }, []);
  useFocusEffect(useCallback(() => { charger(); }, [charger]));

  async function envoyer() {
    setOccupe(true); setMsg(""); const j = await envoyerCode(email); setOccupe(false);
    if (!j.ok) { setMsg(message(j)); return; }
    setEtat("code"); setMsg("Un e-mail vient de partir. Saisissez ou collez le code reçu.");
  }
  async function verifier() {
    setOccupe(true); const j = await verifierCode(email, code); setOccupe(false);
    if (!j.ok) { setMsg(message(j)); return; }
    setMsg(""); setCode(""); charger();
  }
  async function nouveau() {
    setOccupe(true); setErrC("");
    const d = /^https?:\/\//i.test(dest.trim()) ? dest.trim() : "https://" + dest.trim();
    const j = await creer(nom.trim(), d); setOccupe(false);
    if (!j.ok) { setErrC(message(j)); return; }
    setNom(""); setDest("");
    if (j.id) router.push({ pathname: "/dyn/[id]", params: { id: j.id } }); else charger();
  }

  return (
    <ScrollView style={s.ecran} contentContainerStyle={{ padding: 16, paddingTop: ins.top + 12, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
      <Text style={[s.h1, { marginTop: 4 }]}>Modifiables</Text>
      <View style={{ backgroundColor: C.bleu, borderRadius: 22, padding: 18, marginTop: 14, marginBottom: 16 }}>
        <Text style={{ color: "#bcc6ff", fontSize: 13, fontWeight: "800", textTransform: "uppercase", letterSpacing: 0.6 }}>{pro ? "Pro" : "QR Code Panda Pro"}</Text>
        <Text style={{ color: "#fff", fontSize: 21, fontWeight: "900", marginTop: 4, lineHeight: 26 }}>Un QR code dont vous changez le lien quand vous voulez</Text>
        <Text style={{ color: "#dbe0ff", marginTop: 8, lineHeight: 20 }}>Même après l'impression. Et vous voyez combien de fois il est scanné.</Text>
      </View>

      {etat === "charge" ? <ActivityIndicator color={C.bleu} style={{ marginTop: 30 }} /> : null}

      {etat === "mail" || etat === "code" ? (
        <View style={s.carte}>
          <Text style={s.h2}>Se connecter</Text>
          <Text style={{ color: C.doux, marginBottom: 12, lineHeight: 20 }}>Pas de mot de passe : vous recevez un code par e-mail. Vos QR codes modifiables y sont enregistrés.</Text>
          {etat === "mail" ? (<>
            <Champ label="Votre e-mail" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} textContentType="emailAddress" placeholder="Ex. camille@gmail.com" />
            <View style={{ flexDirection: "row" }}><Bouton titre={occupe ? "Envoi…" : "Recevoir mon code"} onPress={envoyer} desactive={occupe || !/.+@.+\..+/.test(email)} /></View>
          </>) : (<>
            <Champ label="Code reçu par e-mail" value={code} onChangeText={(v) => setCode(v.replace(/\D/g, "").slice(0, 6))} keyboardType="number-pad" textContentType="oneTimeCode" autoComplete="one-time-code" placeholder="Code" />
            <View style={{ flexDirection: "row" }}><Bouton titre={occupe ? "Vérification…" : "Me connecter"} onPress={verifier} desactive={occupe || code.length !== 6} /></View>
            <Text onPress={() => { setEtat("mail"); setCode(""); setMsg(""); }} style={{ color: C.bleu, fontWeight: "700", textAlign: "center", marginTop: 12 }}>Changer d'adresse e-mail</Text>
          </>)}
          {msg ? <Text style={{ color: C.doux, marginTop: 10, textAlign: "center" }}>{msg}</Text> : null}
        </View>
      ) : null}

      {etat === "ok" ? (<>
        <View style={s.carte}>
          <Text style={s.h2}>Nouveau QR code modifiable</Text>
          <Champ label="Nom (pour vous y retrouver)" value={nom} onChangeText={setNom} placeholder="Ex. Menu du restaurant" />
          <Champ label="Lien de destination" value={dest} onChangeText={setDest} autoCapitalize="none" autoCorrect={false} keyboardType="url" placeholder="https://..." />
          {pro ? (
            <View style={{ flexDirection: "row" }}><Bouton titre={occupe ? "Création…" : "Créer le QR code"} icone={I.plus} onPress={nouveau} desactive={occupe || !dest.trim()} /></View>
          ) : (<>
            <View style={{ flexDirection: "row" }}><Bouton titre="Essayer Pro 7 jours gratuitement" onPress={() => router.push("/pro")} /></View>
            <Text style={{ color: C.doux, marginTop: 8, textAlign: "center", lineHeight: 19 }}>La création de QR codes modifiables fait partie de Pro. Vos QR codes modifiables déjà créés restent gratuits.</Text>
          </>)}
          {errC ? <Text style={{ color: C.rouge, marginTop: 10, textAlign: "center" }}>{errC}</Text> : null}
        </View>

        <Text style={[s.h2, { marginTop: 4 }]}>Mes QR codes modifiables ({codes.length})</Text>
        {codes.length === 0 ? <Text style={{ color: C.doux, marginBottom: 14 }}>Aucun pour l'instant. Créez le premier ci-dessus.</Text> : null}
        {codes.map((c) => (
          <Pressable key={c.id} onPress={() => router.push({ pathname: "/dyn/[id]", params: { id: c.id } })} style={({ pressed }) => [s.carte, { flexDirection: "row", alignItems: "center", gap: 12, opacity: pressed ? 0.85 : 1 }]}>
            <View style={{ backgroundColor: C.pale, padding: 6, borderRadius: 12 }}><QR texte={lienDyn(c.id)} style={STYLE_DEFAUT} taille={60} /></View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 16, fontWeight: "800", color: C.encre }} numberOfLines={1}>{c.nom || "Sans nom"}</Text>
              <Text style={{ color: C.doux, marginTop: 2 }} numberOfLines={1}>{c.dest}</Text>
              <Text style={{ color: C.bleu, fontWeight: "700", marginTop: 4 }}>{(c.scans || 0).toLocaleString("fr-FR")} scan{(c.scans || 0) > 1 ? "s" : ""}</Text>
            </View>
            <Icone d="M9 6l6 6-6 6" c={C.doux} />
          </Pressable>
        ))}
        <Text style={{ color: C.doux, textAlign: "center", marginTop: 6 }}>Connecté avec {moiEmail}</Text>
        <Text onPress={() => router.push("/dyn/compte")} style={{ color: C.bleu, fontWeight: "700", textAlign: "center", marginTop: 8 }}>Gérer mon compte</Text>
        <Text onPress={() => router.push("/pro")} style={{ color: C.doux, textAlign: "center", marginTop: 8, textDecorationLine: "underline" }}>{pro ? "Mon abonnement Pro" : "Découvrir Pro"}</Text>
      </>) : null}
    </ScrollView>
  );
}
