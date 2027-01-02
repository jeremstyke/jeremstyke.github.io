// Icônes mignonnes de Tibou (dessinées à la main, trait épais et rond).
import Svg, { Circle, G, Path, Rect } from "react-native-svg";
import { C, type Kind } from "../lib/theme";

const trait = { fill: "none", strokeWidth: 2.2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

// 2 janv. 2027 (Jeremy : « trouver des plus belles icônes pour biberon, couche, vaccin... ») : icônes duotone dessinées (48 x 48),
// contour arrondi couleur de l'encre, remplissage doux de la même couleur, petits reflets blancs. Lisibles en mode jour et nuit.
const DESSINS: Record<string, (c: string) => any> = {
  bib: (c) => (<><Path fill={c} fillOpacity=".22" d="M16 20c0-3 2-5 5-5h6c3 0 5 2 5 5v19a5 5 0 0 1-5 5h-6a5 5 0 0 1-5-5z" /><Path fill={c} fillOpacity=".45" d="M16 29h16v10a5 5 0 0 1-5 5h-6a5 5 0 0 1-5-5z" /><Path fill="none" stroke={c} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" d="M16 20c0-3 2-5 5-5h6c3 0 5 2 5 5v19a5 5 0 0 1-5 5h-6a5 5 0 0 1-5-5z" /><Path fill="none" stroke={c} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" d="M18 15h12v-3H18z" /><Path fill="none" stroke={c} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" d="M21 12c0-4 1.5-7 3-7s3 3 3 7" /><Path fill="none" stroke={c} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" d="M16 24h5M16 29h5M16 34h5" /><Rect fill="#fff" fillOpacity=".85" x="27" y="20" width="2.6" height="12" rx="1.3" /></>),
  couche: (c) => (<><Path fill={c} fillOpacity=".22" d="M5 13h38v7c0 10-7 17-14 19h-10C12 37 5 30 5 20z" /><Path fill="none" stroke={c} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" d="M5 13h38v7c0 10-7 17-14 19h-10C12 37 5 30 5 20z" /><Path fill="none" stroke={c} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" d="M5 13h8v10M43 13h-8v10" /><Path fill="none" stroke={c} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" d="M17 39c1-6 3.5-10 7-10s6 4 7 10" /><Path fill={c} d="M24 25l-3.6-3.4a2.3 2.3 0 0 1 3.6-2.8 2.3 2.3 0 0 1 3.6 2.8z" /></>),
  dodo: (c) => (<><Path fill={c} fillOpacity=".22" d="M36 30A15 15 0 1 1 18 9a12 12 0 0 0 18 21z" /><Path fill="none" stroke={c} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" d="M36 30A15 15 0 1 1 18 9a12 12 0 0 0 18 21z" /><Path fill="none" stroke={c} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" d="M33 7h6l-6 7h6M40 18h4l-4 4h4" /><Path fill="none" stroke={c} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" d="M16 26c1 1 3 1 4 0M24 30c1 1 3 1 4 0" opacity=".7" /></>),
  soin: (c) => (<><Path fill={c} fillOpacity=".22" d="M6 24h36v4a12 12 0 0 1-12 12H18A12 12 0 0 1 6 28z" /><Path fill="none" stroke={c} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" d="M6 24h36v4a12 12 0 0 1-12 12H18A12 12 0 0 1 6 28z" /><Path fill="none" stroke={c} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" d="M12 40l-2 4M36 40l2 4" /><Path fill="none" stroke={c} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" d="M11 24V12a4 4 0 0 1 8 0" /><Circle fill="none" stroke={c} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" cx="27" cy="13" r="3" /><Circle fill="none" stroke={c} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" cx="34" cy="8" r="2" /><Circle fill="none" stroke={c} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" cx="35" cy="17" r="2.2" /><Path fill="#fff" fillOpacity=".85" d="M10 28h10a2 2 0 0 1 0 4H12a2 2 0 0 1-2-2z" opacity=".9" /></>),
  med: (c) => (<><G transform="rotate(-40 24 24)"><Rect fill={c} fillOpacity=".22" x="6" y="16" width="36" height="16" rx="8" /><Path fill={c} fillOpacity=".5" d="M24 16h10a8 8 0 0 1 0 16H24z" /><Rect fill="none" stroke={c} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" x="6" y="16" width="36" height="16" rx="8" /><Path fill="none" stroke={c} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" d="M24 16v16" /><Rect fill="#fff" fillOpacity=".85" x="11" y="19.5" width="9" height="3" rx="1.5" /></G></>),
  vaccin: (c) => (<><G transform="rotate(-45 24 24) translate(-2 0) scale(1.08)"><Rect fill={c} fillOpacity=".22" x="14" y="16" width="20" height="16" rx="3" /><Path fill={c} fillOpacity=".45" d="M14 24h12v8H17a3 3 0 0 1-3-3z" /><Rect fill="none" stroke={c} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" x="14" y="16" width="20" height="16" rx="3" /><Path fill="none" stroke={c} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" d="M34 24h8M42 21v6M14 24H4M18 16v4M22 16v4M26 16v4M34 18v12" /></G></>),
  mesure: (c) => (<><Rect fill={c} fillOpacity=".22" x="6" y="8" width="36" height="32" rx="10" /><Rect fill="none" stroke={c} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" x="6" y="8" width="36" height="32" rx="10" /><Path fill="#fff" fillOpacity=".9" d="M14 24a10 10 0 0 1 20 0z" /><Path fill="none" stroke={c} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" d="M14 24a10 10 0 0 1 20 0z" /><Path fill="none" stroke={c} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" d="M24 24l4-6" /><Path fill="none" stroke={c} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" d="M14 33h20" /></>),
  note: (c) => (<><Path fill={c} fillOpacity=".22" d="M10 6h20l8 8v28H10z" /><Path fill="none" stroke={c} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" d="M10 6h20l8 8v28H10z" /><Path fill="none" stroke={c} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" d="M30 6v8h8" /><Path fill="none" stroke={c} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" d="M16 22h16M16 29h16M16 36h9" /></>),
  souvenir: (c) => (<><Rect fill={c} fillOpacity=".22" x="5" y="14" width="38" height="27" rx="8" /><Rect fill="none" stroke={c} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" x="5" y="14" width="38" height="27" rx="8" /><Path fill="none" stroke={c} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" d="M16 14l3-6h10l3 6" /><Circle fill="#fff" fillOpacity=".9" cx="24" cy="27.5" r="7.5" /><Circle fill="none" stroke={c} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" cx="24" cy="27.5" r="7.5" /><Path fill={c} d="M24 31.2l-3.2-3a2 2 0 0 1 3.2-2.5 2 2 0 0 1 3.2 2.5z" /><Circle fill={c} cx="36" cy="20" r="1.8" /></>),
  nuit: (c) => DESSINS.dodo(c),
};

export function IconeGenre({ k, c, t = 24 }: { k: Kind | "nuit" | "plus" | "retour" | "partage" | "poubelle"; c: string; t?: number }) {
  const p = { ...trait, stroke: c };
  if (DESSINS[k]) return <Svg width={t} height={t} viewBox="0 0 48 48">{DESSINS[k](c)}</Svg>;
  return (
    <Svg width={t} height={t} viewBox="0 0 24 24">
      {k === "bib" && (<><Path {...p} d="M10 2h4M11 2v3M13 2v3" /><Path {...p} d="M8 8c0-1.7 1.3-3 3-3h2c1.7 0 3 1.3 3 3v11a3 3 0 0 1-3 3h-2a3 3 0 0 1-3-3z" /><Path {...p} d="M8 12h3M8 16h3" /></>)}
      {k === "couche" && (<><Path {...p} d="M3 7h18v3a9 9 0 0 1-18 0z" /><Path {...p} d="M8 7v3M16 7v3" /></>)}
      {(k === "dodo" || k === "nuit") && <Path {...p} d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />}
      {k === "soin" && (<><Path {...p} d="M3 12h18v2a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6z" /><Path {...p} d="M6 12V6a2 2 0 0 1 4 0" /><Circle cx={15} cy={6} r={1.2} fill={c} /><Circle cx={18} cy={8} r={1} fill={c} /></>)}
      {(k === "med" || k === "vaccin") && (<><Rect {...p} x={3} y={8} width={18} height={8} rx={4} transform="rotate(-35 12 12)" /><Path {...p} d="M9.5 8.5l5 7" /></>)}
      {k === "mesure" && (<><Rect {...p} x={3} y={4} width={18} height={16} rx={5} /><Path {...p} d="M9 10a3 3 0 0 1 6 0M12 10l1.5-2" /></>)}
      {k === "note" && (<><Path {...p} d="M5 4h10l4 4v12H5z" /><Path {...p} d="M8 11h8M8 15h5" /></>)}
      {k === "souvenir" && (<><Rect {...p} x={3} y={7} width={18} height={13} rx={4} /><Path {...p} d="M8 7l1.5-3h5L16 7" /><Circle {...p} cx={12} cy={13.5} r={3.2} /></>)}
      {k === "plus" && <Path {...p} d="M12 5v14M5 12h14" />}
      {k === "retour" && <Path {...p} d="M15 5l-7 7 7 7" />}
      {k === "partage" && (<><Path {...p} d="M12 3v12M7 8l5-5 5 5" /><Path {...p} d="M5 13v6h14v-6" /></>)}
      {k === "poubelle" && (<><Path {...p} d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" /></>)}
    </Svg>
  );
}

// Icônes colorées du menu du bas
export function IconeOnglet({ nom }: { nom: "accueil" | "stats" | "sante" | "guides" | "famille" }) {
  const s = { stroke: C.encre, strokeWidth: 2, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  return (
    <Svg width={28} height={28} viewBox="0 0 28 28">
      {nom === "accueil" && (<><Path {...s} d="M5 13.5 14 6l9 7.5V22a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z" fill="#FFD8C2" /><Path d="M14 20.5c-2.6-1.7-3.8-3-3.8-4.4a1.9 1.9 0 0 1 3.8-.6 1.9 1.9 0 0 1 3.8.6c0 1.4-1.2 2.7-3.8 4.4z" fill="#F07A8C" /></>)}
      {nom === "stats" && (<><Rect {...s} x={5} y={15} width={4.5} height={8} rx={2.2} fill="#CDEFE3" /><Rect {...s} x={11.8} y={11} width={4.5} height={12} rx={2.2} fill="#D9EEFF" /><Rect {...s} x={18.6} y={13} width={4.5} height={10} rx={2.2} fill="#E6E1FF" /><Path d="M14 3.5l1.2 2.4 2.6.4-1.9 1.8.5 2.6L14 9.5l-2.4 1.2.5-2.6-1.9-1.8 2.6-.4z" fill="#FFCF4A" stroke="#26244A" strokeWidth={1.3} strokeLinejoin="round" /></>)}
      {nom === "sante" && (<><Path {...s} d="M14 23.5C7.5 19.4 4.5 16 4.5 12.2A4.8 4.8 0 0 1 14 9.6a4.8 4.8 0 0 1 9.5 2.6c0 3.8-3 7.2-9.5 11.3z" fill="#FFE0EA" /><Path d="M14 12.5v6M11 15.5h6" stroke="#E0567A" strokeWidth={2.4} strokeLinecap="round" /></>)}
      {nom === "guides" && (<><Path {...s} d="M4.5 7.5c3-1.5 6-1.5 9.5.8v15c-3.5-2.3-6.5-2.3-9.5-.8z" fill="#D9EEFF" /><Path {...s} d="M23.5 7.5c-3-1.5-6-1.5-9.5.8v15c3.5-2.3 6.5-2.3 9.5-.8z" fill="#FFF1C9" /><Path d="M18.5 11.5l.9 1.8 2 .3-1.4 1.4.3 2-1.8-.9-1.8.9.3-2-1.4-1.4 2-.3z" fill="#FFCF4A" stroke={C.encre} strokeWidth={1.1} strokeLinejoin="round" /></>)}
      {nom === "famille" && (<><Circle {...s} cx={10} cy={10} r={4} fill="#FFD8C2" /><Circle {...s} cx={19} cy={11.5} r={3.2} fill="#CDEFE3" /><Path {...s} d="M3.5 22.5c.6-3.8 3.2-6 6.5-6s5.9 2.2 6.5 6z" fill="#FFD8C2" /><Path {...s} d="M15.5 17.2c1-.8 2.2-1.2 3.5-1.2 2.7 0 4.6 1.9 5 5h-7" fill="#CDEFE3" /></>)}
    </Svg>
  );
}

// La mascotte nuage (endormie ou réveillée)
export function Nuage({ dort = true, t = 58 }: { dort?: boolean; t?: number }) {
  return (
    <Svg width={t} height={t * 44 / 58} viewBox="0 0 58 44">
      <Path d="M14 40h32a11 11 0 0 0 1-22 14 14 0 0 0-27-3A11 11 0 0 0 14 40z" fill="#FFFFFF" stroke="#C9D6F5" strokeWidth={2} />
      {dort ? <Path d="M22 27q3 3 6 0M33 27q3 3 6 0" fill="none" stroke="#5B5880" strokeWidth={2.2} strokeLinecap="round" />
        : (<><Circle cx={25} cy={27} r={2.4} fill="#5B5880" /><Circle cx={36} cy={27} r={2.4} fill="#5B5880" /><Path d="M28 32q2.5 2 5 0" fill="none" stroke="#5B5880" strokeWidth={2} strokeLinecap="round" /></>)}
      <Circle cx={20} cy={32} r={3} fill="#FFC9B8" /><Circle cx={42} cy={32} r={3} fill="#FFC9B8" />
    </Svg>
  );
}
