// Widget d'écran d'accueil (2 janv. 2027) : dernier repas, sommeil en cours ou dernier réveil, prochain repas prévu.
// Règle d'expo-widgets : le composant marqué 'widget' tourne à part, sans hooks ni imports ni valeurs du module.
import { HStack, Spacer, Text, VStack } from "@expo/ui/swift-ui";
import { containerBackground, font, foregroundStyle, widgetURL } from "@expo/ui/swift-ui/modifiers";
import { createWidget, type WidgetEnvironment } from "expo-widgets";

export type ResumeProps = { prenom: string; repasNom: string; repasT: number; dort: boolean; dodoT: number; prochainT: number; prochainNuit: boolean; coucheT: number };

const Resume = (p: ResumeProps, env: WidgetEnvironment) => {
  "widget";
  const violet = "#5B4BDB", encre = "#26244A", doux = "#5F5C84", peche = "#B4501F";
  const moyen = env.widgetFamily === "systemMedium";
  const fam = env.widgetFamily || "systemSmall";
  const quoi = p.dort ? "😴 Dort depuis" : (p.repasNom === "Tétée" ? "🤱 " : "🍼 ") + (p.repasNom || "Repas");
  const tQuoi = p.dort ? p.dodoT : p.repasT;
  // Écran verrouillé (2 janv. 2027, Jeremy : « des widgets qu'on peut ajouter sur son téléphone »)
  if (fam === "accessoryRectangular") {
    return (
      <VStack alignment="leading" spacing={1} modifiers={[widgetURL("monsuivibebe://")]}>
        <Text modifiers={[font({ size: 13, weight: "semibold", design: "rounded" })]}>{(p.prenom || "Bébé") + " · " + quoi}</Text>
        {tQuoi ? <Text date={new Date(tQuoi)} dateStyle={p.dort ? "timer" : "relative"} modifiers={[font({ size: 18, weight: "bold", design: "rounded" })]} /> : <Text modifiers={[font({ size: 15, weight: "bold" })]}>Rien noté</Text>}
        {!p.dort && (p.prochainT || p.prochainNuit) ? <Text modifiers={[font({ size: 12, design: "rounded" })]}>{"Prochain : " + (p.prochainNuit ? "au réveil" : new Date(p.prochainT).getHours() + " h " + String(new Date(p.prochainT).getMinutes()).padStart(2, "0"))}</Text> : null}
      </VStack>
    );
  }
  const ligne = (titre: string, t: number, coul: string, vide: string) => (
    <VStack alignment="leading" spacing={1}>
      <Text modifiers={[font({ size: 12, weight: "semibold", design: "rounded" }), foregroundStyle(doux)]}>{titre}</Text>
      {t ? <Text date={new Date(t)} dateStyle="relative" modifiers={[font({ size: moyen ? 17 : 16, weight: "bold", design: "rounded" }), foregroundStyle(coul)]} />
        : <Text modifiers={[font({ size: 15, weight: "bold", design: "rounded" }), foregroundStyle(coul)]}>{vide}</Text>}
    </VStack>
  );
  return (
    <VStack alignment="leading" spacing={8} modifiers={[containerBackground("#EEF4FF", "widget"), widgetURL("monsuivibebe://")]}>
      <HStack>
        <Text modifiers={[font({ size: 15, weight: "bold", design: "rounded" }), foregroundStyle(encre)]}>{p.prenom || "Bébé"}</Text>
        <Spacer />
        <Text modifiers={[font({ size: 15 })]}>{p.dort ? "😴" : "☁️"}</Text>
      </HStack>
      {p.dort ? ligne("Dort depuis", p.dodoT, violet, "") : ligne((p.repasNom || "Repas") + " il y a", p.repasT, peche, "Rien noté")}
      {moyen ? (
        <HStack spacing={14}>
          {p.dort ? ligne((p.repasNom || "Repas") + " il y a", p.repasT, peche, "Rien noté") : ligne("Prochain repas", 0, violet, p.prochainNuit ? "Au réveil" : p.prochainT ? new Date(p.prochainT).getHours() + " h " + String(new Date(p.prochainT).getMinutes()).padStart(2, "0") : "Bientôt prévu")}
          {ligne("Couche il y a", p.coucheT, "#1C7A65", "Rien noté")}
        </HStack>
      ) : (
        ligne("Prochain repas", 0, violet, p.prochainNuit ? "Au réveil" : p.prochainT ? new Date(p.prochainT).getHours() + " h " + String(new Date(p.prochainT).getMinutes()).padStart(2, "0") : "Bientôt prévu")
      )}
    </VStack>
  );
};

export default createWidget<ResumeProps>("Resume", Resume, { prenom: "Bébé", repasNom: "Repas", repasT: 0, dort: false, dodoT: 0, prochainT: 0, prochainNuit: false, coucheT: 0 });
