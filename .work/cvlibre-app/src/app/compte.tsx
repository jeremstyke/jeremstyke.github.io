// Mon compte : on voit tout de suite son CV et sa lettre. Connecté, tout est sauvegardé automatiquement dans le compte
// (même compte que cvlibre.com). Connexion par code à 6 chiffres reçu par e-mail, sans mot de passe.
import { router } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { chargerCV, chargerLettre, deconnecter, envoyerCode, mesCV, mesLettres, supprimerCompte, supprimerCVEnLigne, supprimerLettreEnLigne, utilisateur, verifierCode, type LettreEnLigne } from "../lib/compte";
import { cvHtml } from "../lib/cvhtml";
import { cvStore, emptyCV, emptyLettre, lettreStore } from "../lib/store";
import { choisirLettre, cvCommence, lettreCommencee, oublierIds, toutSauvegarder, useSync } from "../lib/sync";
import { C, R } from "../lib/theme";
import { Aide, Bouton, Carte, Champ, Contact } from "../lib/ui";

function MiniCV() {
  const [cv] = cvStore.use();
  const html = useMemo(() => cvHtml(cv, "apercu"), [cv]);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Voir l'aperçu de mon CV" onPress={() => router.push("/apercu")} style={st.mini}>
      <WebView originWhitelist={["*"]} source={{ html }} scrollEnabled={false} pointerEvents="none" style={{ flex: 1, backgroundColor: "#fff" }} />
    </Pressable>
  );
}

export default function Compte() {
  const ins = useSafeAreaInsets();
  const [cv] = cvStore.use();
  const [lettre] = lettreStore.use();
  const sync = useSync();
  const [email, setEmail] = useState(""), [code, setCode] = useState(""), [etape, setEtape] = useState<"mail" | "code" | "ok">("mail");
  const [moi, setMoi] = useState(""), [lettres, setLettres] = useState<LettreEnLigne[]>([]), [msg, setMsg] = useState(""), [charge, setCharge] = useState(false);
  const aCv = cvCommence(cv), aLettre = lettreCommencee(lettre);

  // Suppression d'un CV ou d'une lettre : sur le téléphone, et aussi dans le compte si on est connecté.
  function supprimerCV() {
    Alert.alert("Supprimer ce CV ?", "Il sera effacé de ce téléphone" + (etape === "ok" ? " et de votre compte" : "") + ". C'est définitif.", [
      { text: "Annuler", style: "cancel" },
      { text: "Supprimer", style: "destructive", onPress: async () => {
        if (etape === "ok") { const id = (await AsyncStorage.getItem("cvlibre.cv_id")) || (await mesCV())[0]?.id; if (id) await supprimerCVEnLigne(id); }
        await AsyncStorage.removeItem("cvlibre.cv_id");
        const c = cvStore.get(); cvStore.remplacer({ ...emptyCV(), tpl: c.tpl, accent: c.accent });
      } },
    ]);
  }
  function supprimerLettre(id?: string, enCours = false) {
    Alert.alert("Supprimer cette lettre ?", "Elle sera effacée" + (etape === "ok" ? " de votre compte" + (enCours ? " et de ce téléphone" : "") : " de ce téléphone") + ". C'est définitif.", [
      { text: "Annuler", style: "cancel" },
      { text: "Supprimer", style: "destructive", onPress: async () => {
        let cible = id;
        if (enCours) { cible = (await AsyncStorage.getItem("cvlibre.lettre_id")) || undefined; await AsyncStorage.removeItem("cvlibre.lettre_id"); lettreStore.remplacer(emptyLettre()); }
        if (cible && etape === "ok") await supprimerLettreEnLigne(cible);
        if (etape === "ok") setLettres(await mesLettres());
      } },
    ]);
  }
  // Nouvelle lettre : connecté, la lettre en cours reste dans le compte ; sinon elle est remplacée sur le téléphone.
  async function nouvelleLettre() {
    const go = async () => { await AsyncStorage.removeItem("cvlibre.lettre_id"); lettreStore.remplacer(emptyLettre()); router.push("/lettre"); };
    if (etape === "ok") { await toutSauvegarder(); setLettres(await mesLettres()); await go(); return; }
    Alert.alert("Nouvelle lettre", "Sans compte, ce téléphone garde une seule lettre : celle en cours sera remplacée. Créez un compte gratuit (plus bas) pour garder toutes vos lettres.", [
      { text: "Annuler", style: "cancel" },
      { text: "Remplacer", style: "destructive", onPress: go },
    ]);
  }
  async function rafraichir() { const u = await utilisateur(); if (u) { setMoi(u.email || ""); setEtape("ok"); setLettres(await mesLettres()); } }
  useEffect(() => { rafraichir(); }, []);

  async function envoyer() {
    if (!/.+@.+\..+/.test(email)) { setMsg("Indiquez une adresse e-mail valide."); return; }
    setCharge(true); const e = await envoyerCode(email); setCharge(false);
    if (e) { setMsg(e === "trop" ? "Trop de demandes. Réessayez dans une heure." : e === "reseau" ? "Pas de connexion Internet. Réessayez." : "L'envoi n'a pas marché. Réessayez dans un instant."); return; }
    setEtape("code"); setMsg("Un e-mail vient de partir. Saisissez ou collez le code à 6 chiffres.");
  }
  async function verifier() {
    setCharge(true); const e = await verifierCode(email, code); setCharge(false);
    if (e) { setMsg(e === "reseau" ? "Pas de connexion Internet. Réessayez." : e === "expire" ? "Ce code a expiré. Demandez-en un nouveau." : "Code incorrect. Vérifiez les 6 chiffres."); return; }
    setMsg(""); await apresConnexion();
  }
  // Après la connexion : si le compte a déjà un CV (fait sur le site par exemple), on propose de le reprendre.
  async function apresConnexion() {
    await rafraichir();
    const enLigne = (await mesCV())[0];
    if (enLigne && !aCv) { const d = await chargerCV(enLigne.id); if (d) cvStore.remplacer({ ...emptyCV(), ...d, photo: cv.photo }); return; }
    if (enLigne && aCv) {
      Alert.alert("Lequel garder ?", "Le compte gratuit garde 1 CV en ligne, et le vôtre en contient déjà un (fait sur cvlibre.com ou sur un autre téléphone). Choisissez celui à garder : l'autre sera remplacé.", [
        { text: "Celui du compte", onPress: async () => { const d = await chargerCV(enLigne.id); if (d) cvStore.remplacer({ ...emptyCV(), ...d, photo: cv.photo }); } },
        { text: "Celui du téléphone", onPress: () => toutSauvegarder() },
      ]);
      return;
    }
    toutSauvegarder();
  }
  // Ouvrir une lettre du compte : la lettre en cours est déjà sauvegardée, on la range puis on ouvre l'autre.
  async function ouvrirLettre(l: LettreEnLigne) {
    await toutSauvegarder();
    const d = await chargerLettre(l.id);
    if (d) { await choisirLettre(l.id); lettreStore.remplacer({ ...emptyLettre(), ...d }); router.push("/lettre"); }
  }

  const connecte = etape === "ok";
  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: ins.bottom + 30 }} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets keyboardDismissMode="interactive">
      {connecte ? (
        <View style={st.tete}>
          <View style={st.rond}><Text style={st.rondT}>{(moi[0] || "?").toUpperCase()}</Text></View>
          <View style={{ flex: 1 }}>
            <Text style={st.mail} numberOfLines={1}>{moi}</Text>
            <View style={st.pastille}><Text style={st.pastilleT}>✓ Sauvegarde automatique</Text></View>
          </View>
        </View>
      ) : null}

      <Text style={st.titre}>{"Mon CV " + (aCv ? 1 : 0) + "/1"}</Text>
      <Aide style={{ marginTop: -4, marginBottom: 10 }}>La version gratuite comprend 1 CV.</Aide>
      {aCv ? (
        <Carte>
          <View style={{ flexDirection: "row", gap: 14 }}>
            <MiniCV />
            <View style={{ flex: 1, justifyContent: "center" }}>
              <Text style={st.nom} numberOfLines={2}>{cv.name.trim() || "Mon CV"}</Text>
              {cv.title.trim() ? <Text style={st.sous} numberOfLines={2}>{cv.title.trim()}</Text> : null}
              <Text style={st.etat}>{connecte ? (sync.cv ? "Sauvegardé à " + sync.cv : "Sauvegarde en cours…") : "Sur ce téléphone seulement"}</Text>
            </View>
          </View>
          <View style={{ flexDirection: "row", gap: 10, marginTop: 14 }}>
            <Bouton titre="Modifier" onPress={() => router.push("/cv")} style={{ flex: 1 }} />
            <Bouton titre="Aperçu et PDF" type="contour" onPress={() => router.push("/apercu")} style={{ flex: 1.3 }} />
          </View>
          <Bouton titre="Supprimer ce CV" type="lien" couleurTexte={C.rouge} onPress={supprimerCV} style={{ marginTop: 6 }} />
        </Carte>
      ) : (
        <Carte>
          <Aide style={{ marginTop: 0, marginBottom: 12 }}>Vous n'avez pas encore commencé de CV.</Aide>
          <Bouton titre="Créer mon CV" onPress={() => router.push("/cv")} />
        </Carte>
      )}

      <Text style={st.titre}>Mes lettres de motivation</Text>
      <Carte>
        {aLettre ? (
          <View style={st.ligne}>
            <View style={{ flex: 1 }}>
              <Text style={st.lt} numberOfLines={1}>{"Lettre " + ((lettre.company || lettre.job).trim() || "en cours")}</Text>
              <Text style={st.etat}>{connecte ? (sync.lettre ? "Sauvegardée à " + sync.lettre : "Sauvegarde en cours…") : "Sur ce téléphone seulement"}</Text>
            </View>
            <Bouton titre="Ouvrir" type="lien" onPress={() => router.push("/lettre")} />
            <Bouton titre="Supprimer" type="lien" couleurTexte={C.rouge} onPress={() => supprimerLettre(undefined, true)} />
          </View>
        ) : null}
        {lettres.filter((l) => !aLettre || !l.title.endsWith((lettre.company || lettre.job).trim() || "§")).map((l) => (
          <View key={l.id} style={[st.ligne, st.sep]}>
            <View style={{ flex: 1 }}>
              <Text style={st.lt} numberOfLines={1}>{l.title}</Text>
              <Text style={st.etat}>Sauvegardée dans votre compte</Text>
            </View>
            <Bouton titre="Ouvrir" type="lien" onPress={() => ouvrirLettre(l)} />
            <Bouton titre="Supprimer" type="lien" couleurTexte={C.rouge} onPress={() => supprimerLettre(l.id)} />
          </View>
        ))}
        {aLettre ? (
          <Bouton titre="Nouvelle lettre" type="contour" onPress={nouvelleLettre} style={{ marginTop: 10 }} />
        ) : (
          <Bouton titre="Écrire une lettre" type="contour" onPress={() => router.push("/lettre")} />
        )}
      </Carte>

      {sync.erreur ? <Aide style={{ color: C.rouge, marginBottom: 10 }}>{sync.erreur}</Aide> : null}

      {!connecte ? (
        <Carte style={{ borderColor: C.bleu }}>
          <Text style={{ fontSize: 19, fontWeight: "800", color: C.encre }}>Sauvegarder mon CV et mes lettres</Text>
          <Aide style={{ marginBottom: 14 }}>Facultatif et gratuit. Connecté, votre CV et vos lettres sont sauvegardés automatiquement : vous les retrouvez sur cvlibre.com ou sur un autre téléphone. Pas de mot de passe : un code à 6 chiffres vous est envoyé par e-mail.</Aide>
          {etape === "mail" ? (<>
            <Champ label="Votre e-mail" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} textContentType="emailAddress" placeholder="Ex. camille.martin@gmail.com" />
            <Bouton titre="Recevoir mon code" onPress={envoyer} charge={charge} />
          </>) : (<>
            <Champ label="Code reçu par e-mail" value={code} onChangeText={(t) => setCode(t.replace(/\D/g, "").slice(0, 6))} keyboardType="number-pad" textContentType="oneTimeCode" autoComplete="one-time-code" placeholder="123456" style={{ fontSize: 24, letterSpacing: 6, textAlign: "center" }} />
            <Bouton titre="Me connecter" onPress={verifier} charge={charge} desactive={code.length !== 6} />
            <Bouton titre="Changer d'adresse e-mail" type="lien" onPress={() => { setEtape("mail"); setCode(""); setMsg(""); }} />
          </>)}
          {msg ? <Aide>{msg}</Aide> : null}
        </Carte>
      ) : (<>
        <Bouton titre="Me déconnecter" type="contour" style={{ marginTop: 6 }} onPress={async () => { await deconnecter(); await oublierIds(); setEtape("mail"); setMoi(""); setLettres([]); setMsg(""); setCode(""); }} />
        <Bouton titre="Supprimer mon compte" type="lien" style={{ marginTop: 8 }} onPress={() => Alert.alert("Supprimer votre compte ?", "Votre compte, vos CV et vos lettres enregistrés en ligne seront effacés. Ce qui est sur ce téléphone reste.", [{ text: "Annuler", style: "cancel" }, { text: "Supprimer", style: "destructive", onPress: async () => { const e = await supprimerCompte(); if (e) setMsg("La suppression n'a pas marché. Réessayez."); else { await oublierIds(); setEtape("mail"); setMoi(""); setLettres([]); setMsg("Votre compte est supprimé."); } } }])} />
        {msg ? <Aide style={{ textAlign: "center" }}>{msg}</Aide> : null}
      </>)}
      <Contact style={{ marginTop: 10 }} />
    </ScrollView>
  );
}

const st = StyleSheet.create({
  tete: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 18 },
  rond: { width: 52, height: 52, borderRadius: 26, backgroundColor: C.bleu, alignItems: "center", justifyContent: "center" },
  rondT: { color: C.blanc, fontSize: 22, fontWeight: "800" },
  mail: { fontSize: 17, fontWeight: "700", color: C.encre },
  pastille: { alignSelf: "flex-start", marginTop: 5, backgroundColor: "#e7f6ee", borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 },
  pastilleT: { color: C.vert, fontSize: 13, fontWeight: "700" },
  titre: { fontSize: 15, fontWeight: "800", color: C.encre2, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 8, marginTop: 4 },
  mini: { width: 112, height: 158, borderRadius: 8, overflow: "hidden", borderWidth: 1, borderColor: C.trait, backgroundColor: "#fff" },
  nom: { fontSize: 19, fontWeight: "800", color: C.encre },
  sous: { fontSize: 15, color: C.encre2, marginTop: 3 },
  etat: { fontSize: 13, color: "#6b7385", marginTop: 8 },
  ligne: { flexDirection: "row", alignItems: "center", gap: 8 },
  sep: { borderTopWidth: 1, borderTopColor: C.trait, marginTop: 10, paddingTop: 10 },
  lt: { fontSize: 16, fontWeight: "700", color: C.encre },
});
// R est gardé pour harmoniser les arrondis si besoin
void R;
