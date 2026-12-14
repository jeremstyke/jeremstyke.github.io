// Les objets à taper, un par saison : la Terre, la pyramide, la Lune, l'œuf de dragon.
// "p" (0 à 1) est l'avancée de la saison : l'objet change à mesure que le monde tape.
import React from "react";
import Svg, { Defs, RadialGradient, LinearGradient, Stop, Circle, Path, G, Ellipse, ClipPath, Rect, Polygon, Line } from "react-native-svg";

type P = { size: number; p: number };

// Points de lumière (villes) placés une fois pour toutes, allumés selon l'avancée
const VILLES = [[128, 78], [140, 92], [134, 120], [118, 136], [150, 112], [122, 104], [146, 140], [110, 150], [156, 96], [130, 150], [142, 128], [116, 88], [152, 126], [124, 160], [138, 70], [160, 132], [106, 122], [148, 152], [120, 74], [158, 110]];

export function Earth({ size, p }: P) {
  const on = Math.round(VILLES.length * Math.min(1, p * 1.05));
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Defs>
        <RadialGradient id="eg" cx="50%" cy="50%" r="50%"><Stop offset="0.78" stopColor="#45E0FF" stopOpacity="0.38" /><Stop offset="1" stopColor="#45E0FF" stopOpacity="0" /></RadialGradient>
        <RadialGradient id="eo" cx="36%" cy="32%" r="75%"><Stop offset="0" stopColor="#5CC2FF" /><Stop offset="0.5" stopColor="#1E5FD6" /><Stop offset="1" stopColor="#0A1C5E" /></RadialGradient>
        <RadialGradient id="es" cx="30%" cy="28%" r="90%"><Stop offset="0.45" stopColor="#030716" stopOpacity="0" /><Stop offset="1" stopColor="#030716" stopOpacity="0.72" /></RadialGradient>
        <ClipPath id="ec"><Circle cx="100" cy="100" r="84" /></ClipPath>
      </Defs>
      <Circle cx="100" cy="100" r="99" fill="url(#eg)" />
      <Circle cx="100" cy="100" r="84" fill="url(#eo)" />
      <G clipPath="url(#ec)">
        <Path d="M40 62c10-14 30-20 44-14 10 4 8 14 18 16 12 2 14 14 6 22-8 9-22 4-30 12-8 8-4 22-16 26-12 4-24-8-26-22-2-12 0-30 4-40z" fill="#3DDC97" />
        <Path d="M46 70c8-8 22-12 30-8-6 6-16 6-20 14-4 6-10 4-10-6z" fill="#7BF0B8" opacity="0.6" />
        <Path d="M118 46c14-6 34 0 42 14 6 10-2 18-12 16-10-2-12 8-22 6-12-2-18-14-16-24 1-6 3-10 8-12z" fill="#3DDC97" />
        <Path d="M104 118c12-4 30 2 38 14 8 12 4 30-8 36-12 6-24-2-30-14-6-12-8-32 0-36z" fill="#2FC283" />
        <Path d="M150 104c8 0 16 8 14 18-2 8-10 6-14 0-4-6-6-18 0-18z" fill="#3DDC97" />
        <Path d="M58 150c10-2 20 4 22 12-6 6-18 6-24 0-4-4-4-10 2-12z" fill="#2FC283" />
        <Ellipse cx="72" cy="40" rx="24" ry="6" fill="#FFFFFF" opacity="0.55" />
        <Ellipse cx="132" cy="100" rx="30" ry="5" fill="#FFFFFF" opacity="0.4" />
        <Ellipse cx="86" cy="166" rx="26" ry="5" fill="#FFFFFF" opacity="0.45" />
        <Circle cx="100" cy="100" r="84" fill="url(#es)" />
        {VILLES.slice(0, on).map(([x, y], i) => <G key={i}><Circle cx={x} cy={y} r="4.2" fill="#FFC83D" opacity="0.28" /><Circle cx={x} cy={y} r="1.8" fill="#FFE7A0" /></G>)}
      </G>
      <Circle cx="100" cy="100" r="84" fill="none" stroke="#9EEBFF" strokeOpacity="0.45" strokeWidth="1.5" />
    </Svg>
  );
}

export function Pyramid({ size, p }: P) {
  const h = 128 * Math.max(0.05, Math.min(1, p));
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Defs>
        <RadialGradient id="pg" cx="50%" cy="55%" r="55%"><Stop offset="0" stopColor="#FFC83D" stopOpacity="0.3" /><Stop offset="1" stopColor="#FFC83D" stopOpacity="0" /></RadialGradient>
        <LinearGradient id="pl" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#FFE09A" /><Stop offset="1" stopColor="#E9A94B" /></LinearGradient>
        <LinearGradient id="pr" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#C98A35" /><Stop offset="1" stopColor="#8E5A1E" /></LinearGradient>
        <ClipPath id="pc"><Rect x="0" y={164 - h} width="200" height={h + 2} /></ClipPath>
      </Defs>
      <Circle cx="100" cy="104" r="98" fill="url(#pg)" />
      <Circle cx="152" cy="46" r="14" fill="#FFC83D" opacity="0.9" />
      <Ellipse cx="100" cy="168" rx="92" ry="14" fill="#E0A84E" opacity="0.55" />
      <Polygon points="100,36 22,164 178,164" fill="none" stroke="#FFE09A" strokeOpacity="0.35" strokeWidth="1.5" strokeDasharray="4 5" />
      <G clipPath="url(#pc)">
        <Polygon points="100,36 22,164 112,164" fill="url(#pl)" />
        <Polygon points="100,36 112,164 178,164" fill="url(#pr)" />
        {[50, 64, 78, 92, 106, 120, 134, 148].map((y) => <Line key={y} x1={100 - (y - 36) * 0.61} y1={y} x2={100 + (y - 36) * 0.61} y2={y} stroke="#7A4A14" strokeOpacity="0.35" strokeWidth="1" />)}
      </G>
    </Svg>
  );
}

export function Moon({ size, p }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Defs>
        <RadialGradient id="mg" cx="50%" cy="50%" r="50%"><Stop offset="0.76" stopColor="#FFE7A0" stopOpacity={0.15 + 0.4 * p} /><Stop offset="1" stopColor="#FFE7A0" stopOpacity="0" /></RadialGradient>
        <RadialGradient id="mb" cx="38%" cy="34%" r="75%"><Stop offset="0" stopColor="#F4F5FB" /><Stop offset="0.6" stopColor="#B8BDD4" /><Stop offset="1" stopColor="#5D6383" /></RadialGradient>
        <RadialGradient id="ml" cx="40%" cy="36%" r="70%"><Stop offset="0" stopColor="#FFE7A0" stopOpacity={0.55 * p} /><Stop offset="1" stopColor="#FFC83D" stopOpacity="0" /></RadialGradient>
      </Defs>
      <Circle cx="100" cy="100" r="99" fill="url(#mg)" />
      <Circle cx="100" cy="100" r="82" fill="url(#mb)" />
      {[[70, 70, 14], [126, 62, 9], [116, 118, 18], [72, 132, 10], [146, 104, 7], [92, 100, 6]].map(([x, y, r], i) => <G key={i}><Circle cx={x} cy={y} r={r} fill="#8C92AE" opacity="0.55" /><Circle cx={x - r * 0.2} cy={y - r * 0.2} r={r * 0.75} fill="#A6ABC4" opacity="0.6" /></G>)}
      <Circle cx="100" cy="100" r="82" fill="url(#ml)" />
    </Svg>
  );
}

export function Egg({ size, p }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Defs>
        <RadialGradient id="gg" cx="50%" cy="52%" r="50%"><Stop offset="0.6" stopColor="#8B6CFF" stopOpacity={0.2 + 0.4 * p} /><Stop offset="1" stopColor="#8B6CFF" stopOpacity="0" /></RadialGradient>
        <RadialGradient id="gb" cx="38%" cy="30%" r="80%"><Stop offset="0" stopColor="#7DF5D0" /><Stop offset="0.55" stopColor="#1FA88C" /><Stop offset="1" stopColor="#0B4D52" /></RadialGradient>
      </Defs>
      <Circle cx="100" cy="104" r="98" fill="url(#gg)" />
      <Path d="M100 22c34 0 62 50 62 92 0 36-28 64-62 64s-62-28-62-64c0-42 28-92 62-92z" fill="url(#gb)" />
      {[[78, 70, 10], [122, 92, 13], [88, 128, 9], [130, 140, 7], [70, 108, 6]].map(([x, y, r], i) => <Ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.8} fill="#0B4D52" opacity="0.45" />)}
      {p > 0.3 ? <Path d="M64 96l14 8 6-10 12 12" stroke="#FFE7A0" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}
      {p > 0.6 ? <Path d="M110 60l8 12-10 8 14 10" stroke="#FFE7A0" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}
      {p > 0.85 ? <Path d="M90 140l10-6 6 10 12-8 8 10" stroke="#FFE7A0" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}
      <Ellipse cx="80" cy="56" rx="12" ry="20" fill="#FFFFFF" opacity="0.25" transform="rotate(-20 80 56)" />
    </Svg>
  );
}

export function World({ object, size, p }: { object: string } & P) {
  if (object === "pyramid") return <Pyramid size={size} p={p} />;
  if (object === "moon") return <Moon size={size} p={p} />;
  if (object === "egg") return <Egg size={size} p={p} />;
  return <Earth size={size} p={p} />;
}
