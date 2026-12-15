// Mon compte : on voit tout de suite son CV et sa lettre. Connecté, tout est sauvegardé automatiquement dans le compte
// (même compte que cvlibre.com). Connexion par code à 6 chiffres reçu par e-mail, sans mot de passe.
import { router } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import { chargerCV, deconnecter, envoyerCode, mailsChoix, mailsEtat, mesCV, supprimerCompte, supprimerCVEnLigne, supprimerLettreEnLigne, utilisateur, verifierCode } from "../lib/compte";
import { carnetCV, carnetLettres, CV_GRATUITS, CV_PLUS, LETTRES_GRATUITES, titreCV, titreLettre } from "../lib/lettres";
import { usePro } from "../lib/pro";
import { cvHtml } from "../lib/cvhtml";
import { cvStore } from "../lib/store";
import { cvCommence, oublierIds, toutSauvegarder, useSync } from "../lib/sync";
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
  const liste = carnetLettres.use();
  const cvs = carnetCV.use();
  const { pro } = usePro();
  const sync = useSync();
  const [email, setEmail] = useState(""), [code, setCode] = useState(""), [etape, setEtape] = useState<"mail" | "code" | "ok">("mail");
  const [conseils, setConseils] = useState(false), [abonne, setAbonne] = useState<boolean | null>(null);
  const [moi, setMoi] = useState(""), [msg, setMsg] = useState(""), [charge, setCharge] = useState(false);
  const aCv = cvCommence(cv);
  const maxCV = pro ? CV_PLUS : CV_GRATUITS;
  const ouvertCV = carnetCV.ouverte()?.lid;

  // Suppression d'un CV ou d'une lettre : sur le téléphone, et aussi dans le compte si on est connecté.
  function supprimerCV(lid?: string) {
    const cible = lid || ouvertCV;
    Alert.alert("Supprimer ce CV ?", "Il sera effacé de ce téléphone" + (etape === "ok" ? " et de votre compte" : "") + ". C'est définitif.", [
      { text: "Annuler", style: "cancel" },
      { text: "Supprimer", style: "destructive", onPress: async () => {
        if (!cible) return;
        const rid = await carnetCV.retirer(cible);
        if (rid && etape === "ok") await supprimerCVEnLigne(rid);
      } },
    ]);
  }
  // Nouveau CV : 1 en gratuit, 20 avec CVLibre+. Il reprend le modèle, la couleur, la photo et les coordonnées.
  async function nouveauCV() {
    if (cvs.length >= maxCV) {
      if (pro) { Alert.alert("100 CV maximum", "Supprimez un CV pour en créer un nouveau."); return; }
      Alert.alert("1 CV maximum", "Modifiez votre CV actuel, ou supprimez-le pour en créer un nouveau.");
      return;
    }
    await carnetCV.nouveau(); router.push("/cv");
  }
  async function ouvrirCV(lid: string) { await carnetCV.ouvrir(lid); }
  function supprimerLettre(lid: string) {
    Alert.alert("Supprimer cette lettre ?", "Elle sera effacée de ce téléphone" + (etape === "ok" ? " et de votre compte" : "") + ". C'est définitif.", [
      { text: "Annuler", style: "cancel" },
      { text: "Supprimer", style: "destructive", onPress: async () => {
        const rid = await carnetLettres.retirer(lid);
        if (rid && etape === "ok") await supprimerLettreEnLigne(rid);
      } },
    ]);
  }
  // Nouvelle lettre : 3 en gratuit, illimité avec CVLibre+. Les autres lettres restent sur le téléphone.
  async function nouvelleLettre() {
    if (!pro && liste.length >= LETTRES_GRATUITES) {
      Alert.alert("3 lettres maximum", "Supprimez une lettre pour en écrire une nouvelle.");
      return;
    }
    await carnetLettres.nouveau(); router.push("/lettre");
  }
  async function rafraichir() { const u = await utilisateur(); if (u) { setMoi(u.email || ""); setEtape("ok"); mailsEtat().then((v) => { if (v !== null) setAbonne(v); }); } }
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
    setMsg(""); if (conseils) { setAbonne(true); mailsChoix(true); } await apresConnexion();
  }
  // Après la connexion : tout est mis en commun (téléphone et compte). En gratuit, le compte garde 1 CV en ligne :
  // si le compte en a déjà un et le téléphone un autre, on demande lequel garder.
  async function apresConnexion() {
    await rafraichir();
    const enLigne = (await mesCV())[0];
    const local = carnetCV.liste().find((x) => !x.rid);
    if (!pro && enLigne && local) {
      Alert.alert("Lequel garder ?", "Votre compte garde 1 CV, et il en contient déjà un (fait sur cvlibre.com ou sur un autre téléphone). Choisissez celui à garder : l'autre sera effacé.", [
        { text: "Celui du compte", onPress: async () => { const photo = local.data.photo; await carnetCV.retirer(local.lid); const d = await chargerCV(enLigne.id); if (d) carnetCV.ajouterDepuisCompte(enLigne.id, { ...d, photo }, Date.now()); const x = carnetCV.liste().find((y) => y.rid === enLigne.id); if (x) await carnetCV.ouvrir(x.lid); toutSauvegarder(); } },
        { text: "Celui du téléphone", onPress: async () => { await supprimerCVEnLigne(enLigne.id); toutSauvegarder(); } },
      ]);
      return;
    }
    await toutSauvegarder();
    if (!aCv && carnetCV.liste()[0]) await carnetCV.ouvrir(carnetCV.liste()[0].lid);
  }
  async function ouvrirLettre(lid: string) { await carnetLettres.ouvrir(lid); router.push("/lettre"); }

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

      <Text style={st.titre}>{(cvs.length > 1 ? "Mes CV " : "Mon CV ") + cvs.length + "/" + maxCV}</Text>
      <Aide style={{ marginTop: -4, marginBottom: 10 }}>{pro ? "CV illimités." : "1 CV par compte."}</Aide>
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
          <Bouton titre="Supprimer ce CV" type="lien" couleurTexte={C.rouge} onPress={() => supprimerCV()} style={{ marginTop: 6 }} />
          {cvs.filter((x) => x.lid !== ouvertCV).map((x) => (
            <View key={x.lid} style={[st.ligne, st.sep]}>
              <View style={{ flex: 1 }}>
                <Text style={st.lt} numberOfLines={1}>{titreCV(x.data)}</Text>
                <Text style={st.etat}>{connecte ? (x.rid ? "Sauvegardé dans votre compte" : "Sauvegarde en cours…") : "Sur ce téléphone seulement"}</Text>
              </View>
              <Bouton titre="Ouvrir" type="lien" onPress={() => ouvrirCV(x.lid)} />
              <Bouton titre="Supprimer" type="lien" couleurTexte={C.rouge} onPress={() => supprimerCV(x.lid)} />
            </View>
          ))}
          <Bouton titre="Nouveau CV" type="contour" onPress={nouveauCV} style={{ marginTop: 10 }} />
        </Carte>
      ) : (
        <Carte>
          <Aide style={{ marginTop: 0, marginBottom: 12 }}>Vous n'avez pas encore commencé de CV.</Aide>
          <Bouton titre="Créer mon CV" onPress={() => router.push("/cv")} />
        </Carte>
      )}

      <Text style={st.titre}>{"Mes lettres de motivation " + liste.length + (pro ? "" : "/" + LETTRES_GRATUITES)}</Text>
      <Aide style={{ marginTop: -4, marginBottom: 10 }}>{pro ? "Lettres illimitées." : "Jusqu'à 3 lettres."}</Aide>
      <Carte>
        {liste.map((l, k) => (
          <View key={l.lid} style={[st.ligne, k ? st.sep : null]}>
            <View style={{ flex: 1 }}>
              <Text style={st.lt} numberOfLines={1}>{titreLettre(l.data)}</Text>
              <Text style={st.etat}>{connecte ? (l.rid ? "Sauvegardée dans votre compte" : "Sauvegarde en cours…") : "Sur ce téléphone seulement"}</Text>
            </View>
            <Bouton titre="Ouvrir" type="lien" onPress={() => ouvrirLettre(l.lid)} />
            <Bouton titre="Supprimer" type="lien" couleurTexte={C.rouge} onPress={() => supprimerLettre(l.lid)} />
          </View>
        ))}
        <Bouton titre={liste.length ? "Nouvelle lettre" : "Écrire une lettre"} type="contour" onPress={nouvelleLettre} style={{ marginTop: liste.length ? 10 : 0 }} />
      </Carte>

      {sync.erreur ? <Aide style={{ color: C.rouge, marginBottom: 10 }}>{sync.erreur}</Aide> : null}

      {!connecte ? (
        <Carte style={{ borderColor: C.bleu }}>
          <Text style={{ fontSize: 19, fontWeight: "800", color: C.encre }}>Sauvegarder mon CV et mes lettres</Text>
          <Aide style={{ marginBottom: 14 }}>Facultatif et gratuit. Connecté, votre CV et vos lettres sont sauvegardés automatiquement : vous les retrouvez sur cvlibre.com ou sur un autre téléphone. Pas de mot de passe : un code à 6 chiffres vous est envoyé par e-mail.</Aide>
          {etape === "mail" ? (<>
            <Champ label="Votre e-mail" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} textContentType="emailAddress" placeholder="Ex. camille.martin@gmail.com" />
            <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: conseils }} onPress={() => setConseils(!conseils)} style={{ flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 14, minHeight: 44 }}>
              <View style={{ width: 24, height: 24, borderRadius: 6, borderWidth: 2, borderColor: C.bleu, backgroundColor: conseils ? C.bleu : C.blanc, alignItems: "center", justifyContent: "center" }}>{conseils ? <Text style={{ color: C.blanc, fontWeight: "900" }}>✓</Text> : null}</View>
              <Text style={{ flex: 1, fontSize: 15, color: C.encre }}>Recevoir des conseils pour mon CV par e-mail (désinscription en un clic)</Text>
            </Pressable>
            <Bouton titre="Recevoir mon code" onPress={envoyer} charge={charge} />
          </>) : (<>
            <Champ label="Code reçu par e-mail" value={code} onChangeText={(t) => setCode(t.replace(/\D/g, "").slice(0, 6))} keyboardType="number-pad" textContentType="oneTimeCode" autoComplete="one-time-code" placeholder="123456" style={{ fontSize: 24, letterSpacing: 6, textAlign: "center" }} />
            <Bouton titre="Me connecter" onPress={verifier} charge={charge} desactive={code.length !== 6} />
            <Bouton titre="Changer d'adresse e-mail" type="lien" onPress={() => { setEtape("mail"); setCode(""); setMsg(""); }} />
          </>)}
          {msg ? <Aide>{msg}</Aide> : null}
        </Carte>
      ) : (<>
        {abonne !== null ? <Bouton titre={abonne ? "Ne plus recevoir les conseils par e-mail" : "Recevoir des conseils pour mon CV par e-mail"} type="lien" onPress={async () => { const v = await mailsChoix(!abonne); if (v !== null) setAbonne(v); }} /> : null}
        <Bouton titre="Me déconnecter" type="contour" style={{ marginTop: 6 }} onPress={async () => { await deconnecter(); await oublierIds(); setEtape("mail"); setMoi(""); setMsg(""); setCode(""); }} />
        <Bouton titre="Supprimer mon compte" type="lien" style={{ marginTop: 8 }} onPress={() => Alert.alert("Supprimer votre compte ?", "Votre compte et la copie en ligne de vos CV et lettres seront effacés. Votre CV et vos lettres restent sur ce téléphone.", [{ text: "Annuler", style: "cancel" }, { text: "Supprimer", style: "destructive", onPress: async () => { const e = await supprimerCompte(); if (e) setMsg("La suppression n'a pas marché. Réessayez."); else { await oublierIds(); setEtape("mail"); setMoi(""); setMsg("Votre compte est supprimé."); } } }])} />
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
