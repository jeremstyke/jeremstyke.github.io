import { Linking, Pressable, ScrollView } from "react-native";
import { T } from "../composants/ui";
import { C } from "../lib/theme";

const P = ({ children }: { children: any }) => <T style={{ marginBottom: 12, lineHeight: 22 }}>{children}</T>;
export default function Confidentialite() {
  return (
    <ScrollView contentContainerStyle={{ padding: 22 }}>
      <P>Tibou : suivi bébé sert à noter les moments de la journée de ton bébé (biberons, couches, sommeil, soins, médicaments, mesures, vaccins) et à les partager avec les personnes que tu invites.</P>
      <P>Pas de compte ni d'e-mail. Ce que tu notes est gardé sur ton téléphone et sur un serveur sécurisé (Supabase, en Europe), rattaché à un identifiant secret de ta famille. Seules les personnes qui ont ton lien d'invitation peuvent le voir.</P>
      <P>Photos du livre de bébé : elles sont réduites sur ton téléphone puis gardées dans un espace privé, visible seulement par les membres de ta famille (aucun lien public). Retirer un souvenir supprime sa photo ; supprimer la famille supprime toutes les photos pour de bon.</P>
      <P>Compte (facultatif) : tu peux créer un compte avec ton adresse e-mail pour retrouver ton suivi et tes photos sur un nouveau téléphone. Un code à usage unique t'est envoyé par e-mail (service Resend), sans mot de passe. L'adresse sert seulement à ce compte : jamais de pub par e-mail, jamais revendue. Tu peux supprimer ton compte quand tu veux dans l'onglet Famille.</P>
      <P>Ces données ne sont jamais vendues ni utilisées pour la publicité. Tu peux tout supprimer à tout moment dans Famille, puis « Supprimer toutes les données ».</P>
      <P>L'appli est gratuite grâce à la publicité (Google AdMob). Avec ton accord, AdMob peut utiliser un identifiant publicitaire de ton téléphone. Tu peux changer ce choix dans Famille.</P>
      <Pressable onPress={() => Linking.openURL("https://tibou-app.com/confidentialite/")} style={{ minHeight: 44, justifyContent: "center" }}><T f="gras" style={{ color: C.violet }}>Politique de confidentialité complète</T></Pressable>
    </ScrollView>
  );
}
