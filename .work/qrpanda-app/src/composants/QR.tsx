// Dessin du QR code (SVG) avec couleurs, forme des points et logo au centre.
import React, { useMemo } from "react";
import Svg, { Rect, Circle, G, Image as SImage, Path } from "react-native-svg";
import { matrice, Style, LOGOS } from "../lib/qr";
import { ICONES } from "../lib/icones";

export default function QR({ texte, style, taille = 240 }: { texte: string; style: Style; taille?: number }) {
  const m = useMemo(() => matrice(texte), [texte]);
  if (!m) return null;
  const n = m.length, marge = 4, tot = n + marge * 2, u = taille / tot;
  const oeil = (r: number, c: number) => (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);
  const icone = !style.photo && style.logo ? ICONES[style.logo] : undefined;
  const logo = style.photo ? { uri: style.photo } : icone ? "icone" : style.logo ? LOGOS[style.logo] : null;
  const zone = logo ? Math.round(n * 0.24) | 1 : 0, z0 = Math.floor((n - zone) / 2);
  const dansLogo = (r: number, c: number) => logo && r >= z0 - 1 && r <= z0 + zone && c >= z0 - 1 && c <= z0 + zone;
  let d = "";
  const points: React.ReactElement[] = [];
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    if (!m[r][c] || oeil(r, c) || dansLogo(r, c)) continue;
    const x = (c + marge) * u, y = (r + marge) * u;
    if (style.forme === "ronds") points.push(<Circle key={r * n + c} cx={x + u / 2} cy={y + u / 2} r={u * 0.46} fill={style.fg} />);
    else d += `M${x} ${y}h${u + 0.02}v${u + 0.02}h${-(u + 0.02)}z`;
  }
  const yeux = [[0, 0], [0, n - 7], [n - 7, 0]].map(([r, c], i) => {
    const x = (c + marge) * u, y = (r + marge) * u, ar = style.forme === "ronds" ? u * 2 : u * 0.6;
    return (
      <G key={i}>
        <Rect x={x} y={y} width={7 * u} height={7 * u} rx={ar} fill={style.fg} />
        <Rect x={x + u} y={y + u} width={5 * u} height={5 * u} rx={ar * 0.7} fill={style.bg} />
        <Rect x={x + 2 * u} y={y + 2 * u} width={3 * u} height={3 * u} rx={ar * 0.5} fill={style.fg} />
      </G>
    );
  });
  const lx = (z0 + marge) * u, lt = zone * u;
  return (
    <Svg width={taille} height={taille} viewBox={`0 0 ${taille} ${taille}`}>
      <Rect x={0} y={0} width={taille} height={taille} fill={style.bg} />
      {d ? <Path d={d} fill={style.fg} /> : null}
      {points}
      {yeux}
      {logo ? <G><Rect x={lx - u * 0.6} y={lx - u * 0.6} width={lt + u * 1.2} height={lt + u * 1.2} rx={u * 1.5} fill="#ffffff" />
        {icone ? <G transform={`translate(${lx} ${lx}) scale(${lt / 24})`}><Path d={icone} fill="none" stroke={style.logoCouleur || style.fg} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></G>
          : <SImage x={lx} y={lx} width={lt} height={lt} href={logo as any} preserveAspectRatio="xMidYMid meet" />}</G> : null}
    </Svg>
  );
}
