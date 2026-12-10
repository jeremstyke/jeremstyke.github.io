// Icônes dessinées (traits simples, 24 x 24)
import Svg, { Circle, Path, Rect } from "react-native-svg";

type P = { taille?: number; couleur?: string; epais?: number };
const base = (t: number) => ({ width: t, height: t, viewBox: "0 0 24 24", fill: "none" as const });

export function IcoAppareil({ taille = 24, couleur = "#000", epais = 2 }: P) {
  return <Svg {...base(taille)}><Path d="M4 8h3l1.6-2.4A1 1 0 0 1 9.4 5h5.2a1 1 0 0 1 .8.6L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" stroke={couleur} strokeWidth={epais} strokeLinejoin="round" /><Circle cx="12" cy="13" r="3.6" stroke={couleur} strokeWidth={epais} /></Svg>;
}
export function IcoImage({ taille = 24, couleur = "#000", epais = 2 }: P) {
  return <Svg {...base(taille)}><Rect x="3" y="4" width="18" height="16" rx="2.5" stroke={couleur} strokeWidth={epais} /><Circle cx="9" cy="10" r="1.8" fill={couleur} /><Path d="M4 18l5-5 4 4 3-3 4 4" stroke={couleur} strokeWidth={epais} strokeLinejoin="round" strokeLinecap="round" /></Svg>;
}
export function IcoCrayon({ taille = 24, couleur = "#000", epais = 2 }: P) {
  return <Svg {...base(taille)}><Path d="M4 20l1-4L16 5l3 3L8 19l-4 1z" stroke={couleur} strokeWidth={epais} strokeLinejoin="round" /><Path d="M14 7l3 3" stroke={couleur} strokeWidth={epais} /></Svg>;
}
export function IcoCloche({ taille = 24, couleur = "#000", epais = 2 }: P) {
  return <Svg {...base(taille)}><Path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15L6 16z" stroke={couleur} strokeWidth={epais} strokeLinejoin="round" /><Path d="M10 20.5a2 2 0 0 0 4 0" stroke={couleur} strokeWidth={epais} strokeLinecap="round" /></Svg>;
}
export function IcoBouclier({ taille = 24, couleur = "#000", epais = 2 }: P) {
  return <Svg {...base(taille)}><Path d="M12 3l7 3v5c0 5-3 8.5-7 10-4-1.5-7-5-7-10V6l7-3z" stroke={couleur} strokeWidth={epais} strokeLinejoin="round" /><Path d="M8.5 12l2.5 2.5L15.5 10" stroke={couleur} strokeWidth={epais} strokeLinecap="round" strokeLinejoin="round" /></Svg>;
}
export function IcoEtincelle({ taille = 24, couleur = "#000" }: P) {
  return <Svg {...base(taille)}><Path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z" fill={couleur} /><Path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z" fill={couleur} /></Svg>;
}
export function IcoReglages({ taille = 24, couleur = "#000", epais = 2 }: P) {
  return <Svg {...base(taille)}><Path d="M4 7h10M18 7h2M4 17h4M12 17h8" stroke={couleur} strokeWidth={epais} strokeLinecap="round" /><Circle cx="16" cy="7" r="2.2" stroke={couleur} strokeWidth={epais} /><Circle cx="10" cy="17" r="2.2" stroke={couleur} strokeWidth={epais} /></Svg>;
}
export function IcoLoupe({ taille = 24, couleur = "#000", epais = 2 }: P) {
  return <Svg {...base(taille)}><Circle cx="11" cy="11" r="6.5" stroke={couleur} strokeWidth={epais} /><Path d="M16 16l4.5 4.5" stroke={couleur} strokeWidth={epais} strokeLinecap="round" /></Svg>;
}
export function IcoPlus({ taille = 24, couleur = "#000", epais = 2.4 }: P) {
  return <Svg {...base(taille)}><Path d="M12 5v14M5 12h14" stroke={couleur} strokeWidth={epais} strokeLinecap="round" /></Svg>;
}
export function IcoChevron({ taille = 20, couleur = "#000", epais = 2 }: P) {
  return <Svg {...base(taille)}><Path d="M9 6l6 6-6 6" stroke={couleur} strokeWidth={epais} strokeLinecap="round" strokeLinejoin="round" /></Svg>;
}
export function IcoOutil({ taille = 24, couleur = "#000", epais = 2 }: P) {
  return <Svg {...base(taille)}><Path d="M14.5 5.5a4 4 0 0 0 4.9 4.9l-9 9a2.1 2.1 0 0 1-3-3l9-9a4 4 0 0 0-1.9-1.9z" stroke={couleur} strokeWidth={epais} strokeLinejoin="round" /></Svg>;
}
export function IcoDoc({ taille = 24, couleur = "#000", epais = 2 }: P) {
  return <Svg {...base(taille)}><Path d="M6 3h8l4 4v14H6V3z" stroke={couleur} strokeWidth={epais} strokeLinejoin="round" /><Path d="M9 12h6M9 16h6M14 3v4h4" stroke={couleur} strokeWidth={epais} strokeLinecap="round" /></Svg>;
}

// Petite icône par catégorie d'achat
export function IcoCategorie({ cat, taille = 22, couleur = "#000" }: { cat?: string; taille?: number; couleur?: string }) {
  const p = { stroke: couleur, strokeWidth: 1.9, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const d: Record<string, React.ReactNode> = {
    electromenager: <><Rect x="5" y="3" width="14" height="18" rx="2" {...p} /><Circle cx="12" cy="13" r="4" {...p} /><Path d="M8 6.5h.01M11 6.5h5" {...p} /></>,
    informatique: <><Rect x="4" y="5" width="16" height="11" rx="1.5" {...p} /><Path d="M2 19h20" {...p} /></>,
    telephone: <><Rect x="7" y="2.5" width="10" height="19" rx="2.5" {...p} /><Path d="M11 18.5h2" {...p} /></>,
    "tv-son": <><Rect x="3" y="5" width="18" height="12" rx="1.5" {...p} /><Path d="M9 20h6" {...p} /></>,
    maison: <><Path d="M4 11l8-6 8 6v9H4v-9z" {...p} /><Path d="M10 20v-5h4v5" {...p} /></>,
    jardin: <><Path d="M12 21V11M12 11c0-4 3-6 7-6 0 4-3 6-7 6zM12 14c0-3-2-5-6-5 0 3 2 5 6 5z" {...p} /></>,
    bricolage: <><Path d="M14.5 5.5a4 4 0 0 0 4.9 4.9l-9 9a2.1 2.1 0 0 1-3-3l9-9a4 4 0 0 0-1.9-1.9z" {...p} /></>,
    vehicule: <><Path d="M4 16v-4l2-5h12l2 5v4H4z" {...p} /><Circle cx="7.5" cy="16.5" r="1.8" {...p} /><Circle cx="16.5" cy="16.5" r="1.8" {...p} /></>,
    sport: <><Circle cx="12" cy="12" r="8" {...p} /><Path d="M4 12h16M12 4c3 3 3 13 0 16M12 4c-3 3-3 13 0 16" {...p} /></>,
    mode: <><Path d="M8 4l4 3 4-3 4 4-3 3v9H7v-9L4 8l4-4z" {...p} /></>,
  };
  return <Svg {...base(taille)}>{d[cat || ""] || <><Path d="M6 3h12v18l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5L6 21V3z" {...p} /><Path d="M9 8h6M9 12h6" {...p} /></>}</Svg>;
}
