// Famille : inviter l'autre parent ou la personne qui garde (nounou, grand-parents), réglages, données.
import { router } from "expo-router";
import { useState } from "react";
import { Alert, Linking, Platform, Pressable, ScrollView, Share, Switch, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { IconeGenre } from "../../composants/icones";
import { Bouton, Carte, Champ, T } from "../../composants/ui";
import { choixPubDisponibles, ouvrirChoixPub } from "../../lib/pub";
import { majBebe, majPrenom, quitter, retirerMembre, setNuitAuto, toutSupprimer, useStore } from "../../lib/store";
import { C } from "../../lib/theme";

const lienWeb = (f: string, r: string) => "https://jdjweb.app/monsuivibebe/rejoindre/#f=" + f + "&r=" + r;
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
  const profil = useStore((e) => e.profil)!;
  const membres = useStore((e) => e.membres);
  const [bebe, setBebe] = useState(profil.bebe);
  const [naiss, setNaiss] = useState(fr(profil.naissance));
  const [prenom, setPrenom] = useState(profil.moi.prenom);
  const change = bebe !== profil.bebe || naiss !== fr(profil.naissance) || prenom !== profil.moi.prenom;

  const inviter = (role: "parent" | "garde") => Share.share({ message: role === "garde"
    ? `Tu peux noter les biberons, couches et dodos de ${profil.bebe || "bébé"} pendant que tu le gardes, avec l'appli gratuite Mon suivi bébé : ${lienWeb(profil.famille, "garde")}`
    : `Rejoins le suivi de ${profil.bebe || "bébé"} sur Mon suivi bébé, on verra tout en direct à deux : ${lienWeb(profil.famille, "parent")}` }).catch(() => {});

  return (
    <ScrollView style={{ backgroundColor: C.fond }} contentContainerStyle={{ paddingTop: ins.top + 10, paddingHorizontal: 20, paddingBottom: 120, gap: 14 }} keyboardShouldPersistTaps="handled">
      <T f="titre" style={{ fontSize: 28 }}>Famille</T>

      <Carte>
        <T f="titre" style={{ fontSize: 18, marginBottom: 4 }}>Qui suit {profil.bebe || "bébé"}</T>
        {membres.map((m) => (
          <View key={m.id} style={{ flexDirection: "row", alignItems: "center", paddingVertical: 10, borderTopWidth: 1, borderTopColor: "#EEF1FA" }}>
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
        <T f="titre" style={{ fontSize: 18, marginBottom: 8 }}>Bébé et toi</T>
        <T f="gras" style={{ marginBottom: 6 }}>Prénom de bébé</T>
        <Champ valeur={bebe} onChange={setBebe} />
        <T f="gras" style={{ marginTop: 12, marginBottom: 6 }}>Date de naissance</T>
        <Champ valeur={naiss} onChange={setNaiss} placeholder="JJ/MM/AAAA" clavier="numbers-and-punctuation" />
        <T f="gras" style={{ marginTop: 12, marginBottom: 6 }}>Ton prénom</T>
        <Champ valeur={prenom} onChange={setPrenom} />
        {change && <Bouton titre="Enregistrer" style={{ marginTop: 14 }} onPress={async () => { await majBebe(bebe.trim(), lireDate(naiss)); if (prenom.trim() && prenom !== profil.moi.prenom) await majPrenom(prenom.trim()); }} />}
      </Carte>

      <Carte>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <IconeGenre k="nuit" c={C.violet} />
          <View style={{ flex: 1 }}><T f="gras" style={{ fontSize: 16 }}>Mode nuit automatique</T><T style={{ color: C.doux, fontSize: 13 }}>De 21 h à 7 h : écran sombre et rouge, gros boutons.</T></View>
          <Switch value={profil.nuitAuto} onValueChange={setNuitAuto} trackColor={{ true: C.violet }} />
        </View>
      </Carte>

      <Carte>
        <Pressable onPress={() => router.push("/confidentialite")} style={{ minHeight: 44, justifyContent: "center" }}><T f="gras" style={{ color: C.violet }}>Confidentialité</T></Pressable>
        {choixPubDisponibles() && <Pressable onPress={ouvrirChoixPub} style={{ minHeight: 44, justifyContent: "center" }}><T f="gras" style={{ color: C.violet }}>Mes choix sur la publicité</T></Pressable>}
        <Pressable onPress={() => Linking.openURL("mailto:contact@qrcodegratuit.org?subject=Mon%20suivi%20b%C3%A9b%C3%A9")} style={{ minHeight: 44, justifyContent: "center" }}><T f="gras" style={{ color: C.violet }}>Une idée, un souci ? Écris-nous</T></Pressable>
        <Pressable onPress={() => confirmer("Quitter ce suivi ?", "Le suivi reste pour les autres membres. Tu pourras le rejoindre avec une nouvelle invitation.", "Quitter", () => quitter())} style={{ minHeight: 44, justifyContent: "center" }}><T f="gras" style={{ color: C.rouge }}>Quitter ce suivi sur ce téléphone</T></Pressable>
        {profil.moi.role === "parent" && <Pressable onPress={() => confirmer("Tout supprimer ?", "Toutes les données de " + (profil.bebe || "bébé") + " seront effacées pour toute la famille. C'est définitif.", "Tout supprimer", () => toutSupprimer())} style={{ minHeight: 44, justifyContent: "center" }}><T f="gras" style={{ color: C.rouge }}>Supprimer toutes les données</T></Pressable>}
      </Carte>
      <T style={{ color: C.doux, fontSize: 12, textAlign: "center" }}>Mon suivi bébé : suivre son bébé ne devrait jamais être payant.</T>
    </ScrollView>
  );
}
