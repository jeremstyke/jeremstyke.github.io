// Les 10 mini-jeux d'Impossible (18 déc 2026). Chaque jeu reçoit onWin et onLose, et repart de zéro à chaque essai.
import type { ComponentType } from "react";
import { L } from "../lib/i18n";
import Fuite from "./Fuite";
import Chrono from "./Chrono";
import Fil from "./Fil";
import PasLeRouge from "./PasLeRouge";
import Tour from "./Tour";
import Memoire from "./Memoire";
import LisBien from "./LisBien";
import Bille from "./Bille";
import Rythme from "./Rythme";
import SolPiege from "./SolPiege";

export type JeuProps = { onWin: () => void; onLose: (raison?: string) => void };
export type Jeu = { id: string; num: number; titre: string; regle: string; icone: string; Composant: ComponentType<JeuProps> };

export const JEUX: Jeu[] = [
  { id: "fuite", num: 1, icone: "🏃", titre: L("Le bouton qui fuit", "The runaway button"), regle: L("Touchez le bouton 3 fois en 10 secondes. Il n'aime pas ça.", "Tap the button 3 times in 10 seconds. It doesn't like it."), Composant: Fuite },
  { id: "chrono", num: 2, icone: "⏱️", titre: L("10 secondes pile", "Exactly 10 seconds"), regle: L("Arrêtez le chrono à 10,00 s. Les chiffres disparaissent au bout de 3 secondes.", "Stop the timer at 10.00 s. The numbers vanish after 3 seconds."), Composant: Chrono },
  { id: "fil", num: 3, icone: "〰️", titre: L("Le fil", "The wire"), regle: L("Posez le doigt sur le départ et suivez le couloir jusqu'à l'arrivée sans toucher les bords.", "Put your finger on the start and follow the path to the end without touching the edges."), Composant: Fil },
  { id: "rouge", num: 4, icone: "🔴", titre: L("Pas le rouge", "Not the red one"), regle: L("Touchez 25 ronds verts avant qu'ils disparaissent. Jamais un rouge.", "Tap 25 green dots before they vanish. Never a red one."), Composant: PasLeRouge },
  { id: "tour", num: 5, icone: "🧱", titre: L("La tour", "The tower"), regle: L("Touchez l'écran pour poser chaque bloc. Ce qui dépasse tombe. Montez 15 blocs.", "Tap to drop each block. What hangs over falls off. Stack 15 blocks."), Composant: Tour },
  { id: "memoire", num: 6, icone: "🧠", titre: L("Mémoire flash", "Flash memory"), regle: L("Retenez les 10 chiffres. Vous les voyez 1 seconde.", "Remember the 10 digits. You see them for 1 second."), Composant: Memoire },
  { id: "lis", num: 7, icone: "🎨", titre: L("Lis bien", "Read carefully"), regle: L("Touchez le bouton de la couleur demandée. Pas le mot, la couleur. 15 fois de suite.", "Tap the button of the color asked. Not the word, the color. 15 times in a row."), Composant: LisBien },
  { id: "bille", num: 8, icone: "🟡", titre: L("La bille", "The marble"), regle: L("Penchez le téléphone pour garder la bille dans le cercle pendant 20 secondes.", "Tilt your phone to keep the marble in the circle for 20 seconds."), Composant: Bille },
  { id: "rythme", num: 9, icone: "🥁", titre: L("Le rythme parfait", "Perfect rhythm"), regle: L("Suivez le battement, puis continuez seul quand il s'arrête. 16 coups justes.", "Follow the beat, then keep going alone when it stops. 16 perfect taps."), Composant: Rythme },
  { id: "sol", num: 10, icone: "🕳️", titre: L("Le sol piégé", "Trap floor"), regle: L("Touchez l'écran pour sauter. Atteignez le drapeau. Méfiez-vous de tout.", "Tap to jump. Reach the flag. Trust nothing."), Composant: SolPiege },
];

export const jeu = (id: string) => JEUX.find((j) => j.id === id);
