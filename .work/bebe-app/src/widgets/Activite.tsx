// Activité en direct (2 janv. 2027, Jeremy : « ça doit mettre en haut dans la Dynamic Island quand il dort ») :
// dodo en cours ou tétée en cours, avec un chrono qui tourne tout seul, sur l'écran verrouillé et dans la Dynamic Island.
import { HStack, Spacer, Text, VStack } from "@expo/ui/swift-ui";
import { font, foregroundStyle, padding } from "@expo/ui/swift-ui/modifiers";
import { createLiveActivity } from "expo-widgets";

export type ActiviteProps = { type: "dodo" | "tetee"; prenom: string; debut: number; cote?: string; pause?: boolean };

const Activite = (p: ActiviteProps) => {
  "widget";
  const dodo = p.type === "dodo";
  const coul = dodo ? "#ABA0FF" : "#FFBB9C";
  const emoji = dodo ? "😴" : "🤱";
  const titre = dodo ? p.prenom + " dort" : "Tétée" + (p.cote ? " : sein " + p.cote : "");
  const chrono = (taille: number) => p.pause ? <Text modifiers={[font({ size: taille * 0.7, weight: "bold", design: "rounded" }), foregroundStyle(coul)]}>Pause</Text> : <Text date={new Date(p.debut)} dateStyle="timer" modifiers={[font({ size: taille, weight: "bold", design: "rounded" }), foregroundStyle(coul)]} />;
  return {
    banner: (
      <HStack modifiers={[padding({ all: 16 })]}>
        <Text modifiers={[font({ size: 30 })]}>{emoji}</Text>
        <VStack alignment="leading" spacing={2}>
          <Text modifiers={[font({ size: 17, weight: "bold", design: "rounded" }), foregroundStyle("#FFFFFF")]}>{titre}</Text>
          <Text modifiers={[font({ size: 13, design: "rounded" }), foregroundStyle("#A7A3BE")]}>{dodo ? "Mon suivi bébé : touche pour noter le réveil" : "Mon suivi bébé : touche pour terminer"}</Text>
        </VStack>
        <Spacer />
        {chrono(28)}
      </HStack>
    ),
    compactLeading: <Text modifiers={[font({ size: 15 })]}>{emoji}</Text>,
    compactTrailing: chrono(15),
    minimal: <Text modifiers={[font({ size: 14 })]}>{emoji}</Text>,
    expandedLeading: <Text modifiers={[font({ size: 30 })]}>{emoji}</Text>,
    expandedCenter: <Text modifiers={[font({ size: 17, weight: "bold", design: "rounded" })]}>{titre}</Text>,
    expandedTrailing: chrono(24),
    expandedBottom: <Text modifiers={[font({ size: 13, design: "rounded" }), foregroundStyle("#A7A3BE")]}>{dodo ? "Touche pour noter le réveil" : "Touche pour terminer la tétée"}</Text>,
  };
};

export default createLiveActivity<ActiviteProps>("Activite", Activite);
