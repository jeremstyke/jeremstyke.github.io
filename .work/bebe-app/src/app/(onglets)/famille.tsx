// Famille : inviter l'autre parent ou la personne qui garde (nounou, grand-parents), réglages, données.
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Alert, Linking, Platform, Pressable, ScrollView, Share, Switch, View } from "react-native";
import { BannierePub, interstitiel } from "../../lib/pub";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { IconeGenre } from "../../composants/icones";
import { Bouton, Carte, Champ, T } from "../../composants/ui";
import { choixPubDisponibles, ouvrirChoixPub } from "../../lib/pub";
import { entrerCodeParrain, majBebe, majPrenom, MAX_BEBES, quitter, retirerBebe, retirerMembre, sansPub, setNuitAuto, toutSupprimer, useStore } from "../../lib/store";
import { teinteBebe } from "../../composants/bebes";
import { Avatar, AvatarModifiable } from "../../composants/avatar";
import { C } from "../../lib/theme";
import { rappels, setRappelBiberon } from "../../lib/rappels";
import { CarteCompte } from "../../composants/carteCompte";
import { oublierCompte } from "../../lib/compte";

const lienWeb = (f: string, r: string, de?: string) => "https://tibou-app.com/rejoindre/#f=" + f + "&r=" + r + (de ? "&de=" + encodeURIComponent(de) : "");
const fr = (iso: string | null) => (iso ? iso.split("-").reverse().join("/") : "");
function lireDate(s: string): string | null {
  const m = s.trim().match(/^(\d{1,2})[\/\.\- ](\d{1,2})[\/\.\- ](\d{4})$/);
  return m ? m[3] + "-" + m[2].padStart(2, "0") + "-" + m[1].padStart(2, "0") : null;
}
function confirmer(titre: string, msg: string, ok: string, f: () => void) {
  if (Platform.OS === "web") { f(); return; }
  Alert.alert(titre, msg, [{ text: "Annuler", style: "cancel" }, { text: ok, style: "destructive", onPress: f }]);
}

export default function Famille() {
  const ins = useSafeAreaInsets();
  useFocusEffect(useCallback(() => { interstitiel(); }, []));
  const profil = useStore((e) => e.profil)!;
  const compte = useStore((e) => e.compte);
  const membres = useStore((e) => e.membres);
  const bebes = useStore((e) => e.bebes);
  const parr = useStore((e) => e.parrainage);
  const [edite, setEdite] = useState<string | null>(null); // id du bébé modifié, "nouveau" pour en ajouter un
  const [bebe, setBebe] = useState("");
  const [naiss, setNaiss] = useState("");
  const [prenom, setPrenom] = useState(profil.moi.prenom);
  const [code, setCode] = useState("");
  const [msgCode, setMsgCode] = useState("");
  const noms = bebes.map((b) => b.prenom || "bébé").join(" et ") || profil.bebe || "bébé";
  const ouvrir = (id: string | null) => { const b = bebes.find((x) => x.id === id); setEdite(id || "nouveau"); setBebe(b?.prenom || ""); setNaiss(fr(b?.naissance || null)); };
  const parrainer = () => parr && Share.share({ message: `J'utilise Tibou : suivi bébé pour noter les biberons, couches et dodos, c'est gratuit et on le partage à deux. Installe-le et entre mon code ${parr.code} dans Famille : https://tibou-app.com/?parrain=${parr.code}` }).catch(() => {});
  const valider = async () => {
    const r = await entrerCodeParrain(code);
    setMsgCode(({ ok: "Merci ! Ton parrain gagnera 1 mois sans pub quand tu auras utilisé l'appli quelques jours.", code: "Ce code n'existe pas. Vérifie-le.", soi: "C'est ton propre code.", deja: "Tu as déjà un parrain.", trop_tard: "Le code se met dans les 7 jours après l'installation." } as any)[r] || "Pas de connexion, réessaie.");
  };
  const [rapBib, setRapBib] = useState(rappels().biberon);
  const basculerRappel = async (on: boolean) => {
    setRapBib(on);
    const ok = await setRappelBiberon(on);
    if (!ok) { setRapBib(false); Alert.alert("Notifications désactivées", "Pour recevoir les rappels, autorise les notifications de Tibou : suivi bébé dans les Réglages de l'iPhone.", [{ text: "Plus tard", style: "cancel" }, { text: "Ouvrir les Réglages", onPress: () => Linking.openSettings() }]); }
  };
  const jours = parr?.sansPubJusqu ? new Date(parr.sansPubJusqu) : null;

  const inviter = (role: "parent" | "garde") => Share.share({ message: role === "garde"
    ? `Tu peux noter les biberons, couches et dodos de ${noms} pendant que tu le gardes, avec l'appli gratuite Tibou : suivi bébé. ${lienWeb(profil.famille, "garde", profil.moi.prenom)}`
    : `Rejoins le suivi de ${noms} sur Tibou : suivi bébé, on verra tout en direct à deux : ${lienWeb(profil.famille, "parent", profil.moi.prenom)}` }).catch(() => {});

  return (
    <ScrollView style={{ backgroundColor: C.fond }} contentContainerStyle={{ paddingTop: ins.top + 10, paddingHorizontal: 20, paddingBottom: 120, gap: 14 }} keyboardShouldPersistTaps="handled">
      <T f="titre" style={{ fontSize: 28 }}>Famille</T>

      <Carte>
        <T f="titre" style={{ fontSize: 18, marginBottom: 4 }}>Qui suit {noms}</T>
        {membres.map((m) => (
          <View key={m.id} style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 10, borderTopWidth: 1, borderTopColor: C.ligne }}>
            {m.id === profil.moi.id ? <AvatarModifiable id={m.id} nom={m.prenom} t={44} /> : <Avatar id={m.id} nom={m.prenom} t={44} />}
            <View style={{ flex: 1 }}><T f="gras" style={{ fontSize: 16 }}>{m.prenom}{m.id === profil.moi.id ? " (toi)" : ""}</T><T style={{ color: C.doux, fontSize: 13 }}>{m.role === "garde" ? "Garde l'enfant" : "Parent"}</T></View>
            {m.id !== profil.moi.id && profil.moi.role === "parent" && (
              <Pressable accessibilityRole="button" onPress={() => confirmer("Retirer " + m.prenom + " ?", "Cette personne ne verra plus le suivi.", "Retirer", () => retirerMembre(m.id))} style={{ minHeight: 44, paddingHorizontal: 10, justifyContent: "center" }}><T f="gras" style={{ color: C.rouge }}>Retirer</T></Pressable>
            )}
          </View>
        ))}
        {!membres.length && <T style={{ color: C.doux }}>Connexion en cours...</T>}
        <Bouton titre="Inviter l'autre parent" style={{ marginTop: 12 }} onPress={() => inviter("parent")} />
        <Bouton titre="Inviter nounou ou grand-parent" fond={C.relais} encre={C.relaisEncre} style={{ marginTop: 10 }} onPress={() => inviter("garde")} />
        <T style={{ color: C.doux, fontSize: 13, marginTop: 8 }}>La personne qui garde voit une version très simple : l'essentiel à savoir et de gros boutons pour noter. Tu peux lui retirer l'accès quand tu veux.</T>
      </Carte>

      <Carte>
        <T f="titre" style={{ fontSize: 18, marginBottom: 4 }}>{bebes.length > 1 ? "Les bébés" : "Bébé"}</T>
        {bebes.map((b, i) => (
          <View key={b.id} style={{ borderTopWidth: 1, borderTopColor: C.ligne, paddingVertical: 8 }}>
            <Pressable accessibilityRole="button" onPress={() => (edite === b.id ? setEdite(null) : ouvrir(b.id))} style={{ flexDirection: "row", alignItems: "center", gap: 12, minHeight: 44 }}>
              <AvatarModifiable id={b.id} nom={b.prenom || "Bébé"} t={44} fond={teinteBebe(i)} />
              <View style={{ flex: 1 }}><T f="gras" style={{ fontSize: 16 }}>{b.prenom || "Bébé"}</T><T style={{ color: C.doux, fontSize: 13 }}>{b.naissance ? "Né(e) le " + fr(b.naissance) : "Date de naissance à ajouter"}</T></View>
              <T f="gras" style={{ color: C.violet }}>{edite === b.id ? "Fermer" : "Modifier"}</T>
            </Pressable>
            {edite === b.id && <FicheBebe bebe={bebe} setBebe={setBebe} naiss={naiss} setNaiss={setNaiss} enregistrer={async () => { await majBebe(b.id, bebe.trim(), lireDate(naiss)); setEdite(null); }}
              retirer={b.id !== profil.famille && profil.moi.role === "parent" ? () => confirmer("Retirer " + (b.prenom || "ce bébé") + " ?", "Ses notes restent enregistrées mais il n'apparaîtra plus.", "Retirer", () => { retirerBebe(b.id); setEdite(null); }) : undefined} />}
          </View>
        ))}
        {edite === "nouveau" && <View style={{ borderTopWidth: 1, borderTopColor: C.ligne, paddingTop: 8 }}><T f="gras" style={{ fontSize: 16 }}>Nouveau bébé</T>
          <FicheBebe bebe={bebe} setBebe={setBebe} naiss={naiss} setNaiss={setNaiss} enregistrer={async () => { if (bebe.trim()) { await majBebe(null, bebe.trim(), lireDate(naiss)); setEdite(null); } }} /></View>}
        {profil.moi.role === "parent" && bebes.length < MAX_BEBES && edite !== "nouveau" && <Bouton titre="Ajouter un bébé" fond={C.violetPale} encre={C.violet} style={{ marginTop: 10 }} onPress={() => ouvrir(null)} />}
        <T style={{ color: C.doux, fontSize: 13, marginTop: 8 }}>Jumeaux, frères et sœurs : jusqu'à {MAX_BEBES} bébés. Choisis le bébé en haut de l'accueil, chaque note est rangée au bon endroit.</T>
      </Carte>

      <Carte>
        <T f="titre" style={{ fontSize: 18, marginBottom: 8 }}>Toi</T>
        <T f="gras" style={{ marginBottom: 6 }}>Ton prénom</T>
        <Champ valeur={prenom} onChange={setPrenom} />
        {prenom.trim() !== profil.moi.prenom && !!prenom.trim() && <Bouton titre="Enregistrer" style={{ marginTop: 14 }} onPress={() => majPrenom(prenom.trim())} />}
      </Carte>

      {profil.moi.role === "parent" && parr && <Carte style={{ backgroundColor: C.jaune }}>
        <T f="titre" style={{ fontSize: 18, marginBottom: 4 }}>1 mois sans pub, offert</T>
        <T style={{ marginBottom: 10 }}>Fais découvrir l'appli à d'autres parents. Dès qu'une famille l'utilise pour de vrai, tu gagnes 1 mois sans publicité. Ça se cumule.</T>
        <View style={{ backgroundColor: C.blanc, borderRadius: 16, padding: 12, alignItems: "center", marginBottom: 10 }}><T style={{ color: C.doux, fontSize: 13 }}>Ton code</T><T f="titre" style={{ fontSize: 26, letterSpacing: 3 }} selectable>{parr.code}</T></View>
        <Bouton titre="Inviter une famille" fond={C.encre} onPress={parrainer} />
        {(parr.filleuls > 0 || sansPub()) && <T f="gras" style={{ marginTop: 10, color: C.jauneEncre }}>{parr.filleuls > 0 ? parr.filleuls + (parr.filleuls > 1 ? " familles parrainées" : " famille parrainée") + ". " : ""}{sansPub() && jours ? "Sans pub jusqu'au " + jours.toLocaleDateString("fr-FR") + "." : ""}</T>}
        {!parr.aParrain && <View style={{ marginTop: 14 }}>
          <T f="gras" style={{ marginBottom: 6 }}>On t'a donné un code ?</T>
          <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
            <View style={{ flex: 1 }}><Champ valeur={code} onChange={(v: string) => setCode(v.toUpperCase())} placeholder="Code de parrainage" /></View>
            <Bouton titre="Valider" desactive={code.trim().length < 6} onPress={valider} />
          </View>
          {!!msgCode && <T style={{ marginTop: 6, fontSize: 13 }}>{msgCode}</T>}
        </View>}
      </Carte>}

      <Carte>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <IconeGenre k="nuit" c={C.violet} />
          <View style={{ flex: 1 }}><T f="gras" style={{ fontSize: 16 }}>Mode nuit automatique</T><T style={{ color: C.doux, fontSize: 13 }}>Quand bébé dort, toute l'appli passe en couleurs sombres et douces. À son réveil, elle repasse en mode jour.</T></View>
          <Switch value={profil.nuitAuto} onValueChange={setNuitAuto} trackColor={{ true: C.violet }} />
        </View>
        {Platform.OS !== "web" && <View style={{ flexDirection: "row", alignItems: "center", gap: 12, marginTop: 14, paddingTop: 14, borderTopWidth: 1, borderTopColor: C.ligne }}>
          <IconeGenre k="bib" c={C.violet} />
          <View style={{ flex: 1 }}><T f="gras" style={{ fontSize: 16 }}>Rappel du prochain repas</T><T style={{ color: C.doux, fontSize: 13 }}>Une notification 10 minutes avant l'heure prévue du biberon ou de la tétée. Rien quand bébé fait ses nuits.</T></View>
          <Switch value={rapBib} onValueChange={basculerRappel} trackColor={{ true: C.violet }} />
        </View>}
      </Carte>

      {profil.moi.role === "parent" && (compte ? (
        <Carte>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
            <T style={{ fontSize: 26 }}>✅</T>
            <View style={{ flex: 1 }}><T f="gras" style={{ fontSize: 16 }}>Compte : {compte}</T><T style={{ color: C.doux, fontSize: 13 }}>Le suivi et les photos sont sauvegardés. Sur un nouveau téléphone, touche « J'ai déjà un compte ».</T></View>
          </View>
          <Pressable onPress={() => confirmer("Supprimer le compte ?", "Le suivi reste sur ce téléphone et pour la famille, mais tu ne pourras plus le retrouver avec ton e-mail.", "Supprimer", () => oublierCompte())} style={{ minHeight: 44, justifyContent: "center", marginTop: 6 }}><T f="gras" style={{ color: C.rouge }}>Supprimer mon compte</T></Pressable>
        </Carte>
      ) : <CarteCompte ou="famille" />)}

      <Carte>
        <Pressable onPress={() => router.push("/confidentialite")} style={{ minHeight: 44, justifyContent: "center" }}><T f="gras" style={{ color: C.violet }}>Confidentialité</T></Pressable>
        {choixPubDisponibles() && <Pressable onPress={ouvrirChoixPub} style={{ minHeight: 44, justifyContent: "center" }}><T f="gras" style={{ color: C.violet }}>Mes choix sur la publicité</T></Pressable>}
        <Pressable onPress={() => Linking.openURL("mailto:contact@qrcodegratuit.org?subject=Mon%20suivi%20b%C3%A9b%C3%A9")} style={{ minHeight: 44, justifyContent: "center" }}><T f="gras" style={{ color: C.violet }}>Une idée, un souci ? Écris-nous</T></Pressable>
        <Pressable onPress={() => confirmer("Quitter ce suivi ?", "Le suivi reste pour les autres membres. Tu pourras le rejoindre avec une nouvelle invitation.", "Quitter", () => quitter())} style={{ minHeight: 44, justifyContent: "center" }}><T f="gras" style={{ color: C.rouge }}>Quitter ce suivi sur ce téléphone</T></Pressable>
        {profil.moi.role === "parent" && <Pressable onPress={() => confirmer("Tout supprimer ?", "Toutes les données de " + noms + " seront effacées pour toute la famille. C'est définitif.", "Tout supprimer", () => toutSupprimer())} style={{ minHeight: 44, justifyContent: "center" }}><T f="gras" style={{ color: C.rouge }}>Supprimer toutes les données</T></Pressable>}
      </Carte>
      <T style={{ color: C.doux, fontSize: 12, textAlign: "center" }}>Tibou : suivi bébé. Suivre son bébé ne devrait jamais être payant : l'appli reste gratuite grâce à la pub.</T>
      <BannierePub />
    </ScrollView>
  );
}

function FicheBebe({ bebe, setBebe, naiss, setNaiss, enregistrer, retirer }: { bebe: string; setBebe: (v: string) => void; naiss: string; setNaiss: (v: string) => void; enregistrer: () => void; retirer?: () => void }) {
  return (
    <View style={{ paddingTop: 6 }}>
      <T f="gras" style={{ marginBottom: 6 }}>Prénom</T>
      <Champ valeur={bebe} onChange={setBebe} />
      <T f="gras" style={{ marginTop: 12, marginBottom: 6 }}>Date de naissance</T>
      <Champ valeur={naiss} onChange={setNaiss} placeholder="JJ/MM/AAAA" clavier="numbers-and-punctuation" />
      <Bouton titre="Enregistrer" style={{ marginTop: 12 }} desactive={!bebe.trim()} onPress={enregistrer} />
      {retirer && <Pressable accessibilityRole="button" onPress={retirer} style={{ minHeight: 44, justifyContent: "center", alignItems: "center" }}><T f="gras" style={{ color: C.rouge }}>Retirer ce bébé</T></Pressable>}
    </View>
  );
}
