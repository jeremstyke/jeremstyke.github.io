// Widget d'écran d'accueil (2 janv. 2027, refait le soir : Jeremy « pas très beau » puis « des widgets ultra pratiques »).
// On note directement depuis l'écran d'accueil, sans ouvrir l'appli : biberon (dernière quantité), pipi, caca, dodo / réveil.
// Chaque appui met le widget à jour tout de suite et garde l'action dans « file » ; l'appli la lit et l'enregistre à la prochaine ouverture.
// Règle d'expo-widgets : le composant marqué 'widget' tourne à part, sans hooks ni valeurs du module.
import { Button, HStack, Spacer, Text, VStack } from "@expo/ui/swift-ui";
import { background, buttonStyle, containerBackground, font, foregroundStyle, frame, lineLimit, minimumScaleFactor, padding, shapes, widgetURL } from "@expo/ui/swift-ui/modifiers";
import { createWidget, type WidgetEnvironment } from "expo-widgets";

export type ResumeProps = { prenom: string; repasNom: string; repasT: number; dort: boolean; dodoT: number; prochainT: number; prochainNuit: boolean; coucheT: number; ml: number; file: string };

const Resume = (p: ResumeProps, env: WidgetEnvironment) => {
  "widget";
  const fam = env.widgetFamily || "systemSmall";
  const nom = p.prenom || "Bébé";
  const hm = (t: number) => { const d = new Date(t); return d.getHours() + " h " + String(d.getMinutes()).padStart(2, "0"); };
  const prochain = p.prochainNuit ? "au réveil" : p.prochainT ? hm(p.prochainT) : "";
  const ml = p.ml || 120;
  const repasEmoji = p.repasNom === "Tétée" ? "🤱" : "🍼";
  const arrondi = (r: number) => shapes.roundedRectangle({ cornerRadius: r, roundedCornerStyle: "continuous" });
  const r = (size: number, weight: "regular" | "semibold" | "bold" | "heavy" = "bold") => font({ size, weight, design: "rounded" });
  const ajoute = (a: string) => (p.file ? p.file + ";" : "") + a + "@" + Date.now();

  // Écran verrouillé : sobre et lisible
  if (fam === "accessoryRectangular") {
    return (
      <VStack alignment="leading" spacing={0} modifiers={[widgetURL("monsuivibebe://")]}>
        <Text modifiers={[r(12, "semibold"), lineLimit(1)]}>{(p.dort ? "😴 " : repasEmoji + " ") + nom + (p.dort ? " dort" : "")}</Text>
        {p.dort && p.dodoT ? <Text date={new Date(p.dodoT)} dateStyle="timer" modifiers={[r(22, "heavy")]} />
          : p.repasT ? <Text date={new Date(p.repasT)} dateStyle="relative" modifiers={[r(18, "heavy"), lineLimit(1), minimumScaleFactor(0.7)]} />
          : <Text modifiers={[r(16, "heavy")]}>Rien noté</Text>}
        {!p.dort && prochain ? <Text modifiers={[r(12, "semibold")]}>{"Prochain " + prochain}</Text> : null}
      </VStack>
    );
  }

  const nuit = p.dort;
  const fond = nuit
    ? { type: "linearGradient" as const, colors: ["#2B2870", "#4A3FB0"], startPoint: { x: 0, y: 0 }, endPoint: { x: 1, y: 1 } }
    : { type: "linearGradient" as const, colors: ["#F3F0FF", "#FFEFE6"], startPoint: { x: 0, y: 0 }, endPoint: { x: 1, y: 1 } };
  const encre = nuit ? "#FFFFFF" : "#26244A";
  const doux = nuit ? "#C9C4FF" : "#6E6A92";

  // Bouton d'action rapide (gros, facile à toucher d'une main)
  const action = (cible: string, texte: string, teinte: string, fondB: string, presse: () => Partial<ResumeProps>) => (
    <Button target={cible} onPress={presse as any} modifiers={[buttonStyle("plain")]}>
      <Text modifiers={[r(13, "heavy"), foregroundStyle(teinte), lineLimit(1), minimumScaleFactor(0.7), frame({ maxWidth: 9999, minHeight: 36 }), background(fondB, arrondi(12))]}>{texte}</Text>
    </Button>
  );
  const bib = action("bib", "🍼 " + ml, nuit ? "#FFFFFF" : "#B4501F", nuit ? "#FFFFFF26" : "#FFE3D3", () => ({ repasT: Date.now(), repasNom: "Biberon", file: ajoute("bib:" + ml) }));
  const pipi = action("pipi", "💧 Pipi", nuit ? "#FFFFFF" : "#1C7A65", nuit ? "#FFFFFF26" : "#D6F3EA", () => ({ coucheT: Date.now(), file: ajoute("pipi") }));
  const caca = action("caca", "💩 Caca", nuit ? "#FFFFFF" : "#1C7A65", nuit ? "#FFFFFF26" : "#D6F3EA", () => ({ coucheT: Date.now(), file: ajoute("caca") }));
  const dodo = nuit
    ? action("reveil", "☀️ Réveil", "#2B2870", "#FFFFFF", () => ({ dort: false, dodoT: 0, file: ajoute("reveil") }))
    : action("dodo", "😴 Dodo", "#5B4BDB", "#E6E1FF", () => ({ dort: true, dodoT: Date.now(), file: ajoute("dodo") }));

  // Info : petit titre + temps écoulé
  const info = (emoji: string, titre: string, t: number, vide: string, minuteur?: boolean) => (
    <VStack alignment="leading" spacing={1} modifiers={[frame({ maxWidth: 9999, alignment: "leading" })]}>
      <Text modifiers={[r(11, "semibold"), foregroundStyle(doux), lineLimit(1)]}>{emoji + " " + titre}</Text>
      {t ? <Text date={new Date(t)} dateStyle={minuteur ? "timer" : "relative"} modifiers={[r(15, "heavy"), foregroundStyle(encre), lineLimit(1), minimumScaleFactor(0.6)]} />
        : <Text modifiers={[r(14, "heavy"), foregroundStyle(encre), lineLimit(1), minimumScaleFactor(0.6)]}>{vide}</Text>}
    </VStack>
  );

  const entete = (
    <HStack spacing={6}>
      <Text modifiers={[r(15, "heavy"), foregroundStyle(encre), lineLimit(1)]}>{nom}</Text>
      <Spacer />
      {prochain && !nuit ? <Text modifiers={[r(11, "bold"), foregroundStyle("#5B4BDB"), padding({ horizontal: 8, vertical: 3 }), background("#FFFFFF", shapes.capsule()), lineLimit(1)]}>{"Prochain " + prochain}</Text>
        : <Text modifiers={[font({ size: 14 })]}>{nuit ? "🌙" : "☁️"}</Text>}
    </HStack>
  );

  if (fam === "systemSmall") {
    return (
      <VStack alignment="leading" spacing={6} modifiers={[containerBackground(fond, "widget"), widgetURL("monsuivibebe://")]}>
        {entete}
        {nuit ? info("😴", "Dort depuis", p.dodoT, "", true) : info(repasEmoji, p.repasNom || "Repas", p.repasT, "Rien noté")}
        <Spacer />
        <HStack spacing={6}>{bib}{dodo}</HStack>
      </VStack>
    );
  }

  // Moyen : l'essentiel en haut, quatre boutons en bas
  return (
    <VStack alignment="leading" spacing={7} modifiers={[containerBackground(fond, "widget"), widgetURL("monsuivibebe://")]}>
      {entete}
      <HStack spacing={8}>
        {info(repasEmoji, p.repasNom || "Repas", p.repasT, "Rien noté")}
        {nuit ? info("😴", "Dort depuis", p.dodoT, "", true) : info("😴", "Dodo", 0, "Éveillé")}
        {info("🧷", "Couche", p.coucheT, "Rien noté")}
      </HStack>
      <Spacer />
      <HStack spacing={6}>{bib}{pipi}{caca}{dodo}</HStack>
    </VStack>
  );
};

export default createWidget<ResumeProps>("Resume", Resume, { prenom: "Bébé", repasNom: "Repas", repasT: 0, dort: false, dodoT: 0, prochainT: 0, prochainNuit: false, coucheT: 0, ml: 120, file: "" });
