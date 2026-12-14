// Défis du jour : créés à partir de la date, identiques pour tout le monde le même jour, sans serveur.
function hash(s: string) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
export function rng(seed: string) {
  let a = hash(seed);
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const int = (r: () => number, a: number, b: number) => a + Math.floor(r() * (b - a + 1));
const pick = <T,>(r: () => number, xs: T[]) => xs[Math.floor(r() * xs.length)];
function shuffle<T>(r: () => number, xs: T[]) { const a = [...xs]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function options(r: () => number, ok: number, spread: number) {
  const s = new Set<number>([ok]);
  while (s.size < 4) { const d = int(r, 1, Math.max(2, spread)) * (r() < 0.5 ? -1 : 1); if (ok + d >= 0) s.add(ok + d); }
  return shuffle(r, [...s]);
}

export type Suite = { terms: number[]; ok: number; opts: number[] };
export function logique(day: string): Suite[] {
  const r = rng("l" + day);
  const make = (level: number): Suite => {
    const types = level === 0 ? ["arith", "geo", "alt"] : level === 1 ? ["alt", "carre", "fibo", "arith2"] : ["fibo", "arith2", "geo2", "mix"];
    const t = pick(r, types); let seq: number[] = [];
    if (t === "arith") { const a = int(r, 2, 20), d = int(r, 3, 12); seq = [0, 1, 2, 3, 4, 5].map((i) => a + i * d); }
    if (t === "geo") { const a = int(r, 1, 4), q = int(r, 2, 3); seq = [0, 1, 2, 3, 4, 5].map((i) => a * q ** i); }
    if (t === "alt") { const a = int(r, 10, 30), p = int(r, 4, 9), m = int(r, 1, 3); seq = [a]; for (let i = 1; i < 6; i++) seq.push(seq[i - 1] + (i % 2 ? p : -m)); }
    if (t === "carre") { const s = int(r, 1, 5); seq = [0, 1, 2, 3, 4, 5].map((i) => (s + i) ** 2); }
    if (t === "fibo") { const a = int(r, 1, 5), b = int(r, 2, 7); seq = [a, b]; for (let i = 2; i < 6; i++) seq.push(seq[i - 1] + seq[i - 2]); }
    if (t === "arith2") { const a = int(r, 1, 10), d = int(r, 1, 4), dd = int(r, 1, 3); seq = [a]; for (let i = 1; i < 6; i++) seq.push(seq[i - 1] + d + (i - 1) * dd); }
    if (t === "geo2") { const a = int(r, 1, 5); seq = [a]; for (let i = 1; i < 6; i++) seq.push(seq[i - 1] * 2 + (i % 2 ? 1 : 0)); }
    if (t === "mix") { const a = int(r, 2, 6); seq = [a]; for (let i = 1; i < 6; i++) seq.push(i % 2 ? seq[i - 1] * 2 : seq[i - 1] - int(r, 1, 3)); }
    const ok = seq[5];
    return { terms: seq.slice(0, 5), ok, opts: options(r, ok, Math.max(3, Math.round(Math.abs(ok) * 0.15))) };
  };
  return [make(0), make(1), make(2)];
}

export type Grille = { size: number; cells: number[] };
export function memoire(day: string): Grille[] {
  const r = rng("m" + day);
  return [4, 5, 7].map((n, i) => { const size = i < 2 ? 4 : 5; return { size, cells: shuffle(r, [...Array(size * size).keys()]).slice(0, n).sort((a, b) => a - b) }; });
}

export type Calc = { q: string; ok: number; opts: number[] };
export function calcul(day: string): Calc[] {
  const r = rng("c" + day); const out: Calc[] = [];
  for (let i = 0; i < 30; i++) {
    const lvl = Math.min(3, Math.floor(i / 6)); const op = pick(r, lvl === 0 ? ["+", "-"] : ["+", "-", "×", lvl >= 2 ? "÷" : "×"]);
    let a = 0, b = 0, ok = 0;
    if (op === "+") { a = int(r, 3 + lvl * 8, 20 + lvl * 30); b = int(r, 2 + lvl * 5, 15 + lvl * 25); ok = a + b; }
    if (op === "-") { a = int(r, 10 + lvl * 10, 30 + lvl * 40); b = int(r, 2, a - 1); ok = a - b; }
    if (op === "×") { a = int(r, 2, 6 + lvl * 2); b = int(r, 2, 9 + lvl); ok = a * b; }
    if (op === "÷") { b = int(r, 2, 9); ok = int(r, 2, 12); a = b * ok; }
    out.push({ q: `${a} ${op} ${b}`, ok, opts: options(r, ok, Math.max(3, Math.round(ok * 0.12))) });
  }
  return out;
}

const MOTS = ["jardin","soleil","nuage","pomme","bateau","cheval","maison","chemin","lumiere","tortue","citron","fleuve","montagne","village","fenetre","cuisine","voyage","plage","forets","orange","banane","carotte","tomate","fromage","biscuit","chocolat","musique","guitare","piano","danse","cinema","theatre","roman","poeme","livre","crayon","cahier","stylo","ecole","classe","bureau","marche","bougie","miroir","horloge","lampe","chaise","table","tapis","rideau","oreiller","couverture","bouteille","verre","assiette","fourchette","cuillere","couteau","poisson","renard","lapin","souris","oiseau","papillon","abeille","dauphin","baleine","requin","girafe","zebre","tigre","lion","singe","panda","koala","hiver","printemps","automne","matin","soiree","minuit","semaine","journee","dimanche","vendredi","famille","cousin","voisin","ami","sourire","rire","courage","patience","silence","secret","tresor","pirate","chateau","princesse","dragon","sorcier","magie","etoile","planete","fusee","comete","galaxie","volcan","desert","riviere","cascade","glacier","tempete","orage","arbre","feuille","racine","graine","cerise","fraise","melon","raisin","noisette","olive","salade","soupe","gateau","crepe","tarte","bonbon","glace","cafe","sucre","farine","beurre","miel","vélo","train","avion","camion","moteur","route","pont","tunnel","gare","port","phare","ile","plongee","nageur","sport","ballon","match","equipe","victoire","medaille","course","sentier","boussole","carte","valise","billet","photo","image","couleur","peinture","dessin","sculpture"].map((w) => w.normalize("NFD").replace(/[̀-ͯ]/g, "")).filter((w) => w.length >= 5 && w.length <= 8);
export type Mot = { mot: string; lettres: string[] };
export function mots(day: string): Mot[] {
  const r = rng("w" + day);
  const by = (a: number, b: number) => MOTS.filter((w) => w.length >= a && w.length <= b);
  return [by(5, 5), by(6, 6), by(7, 8)].map((pool) => {
    const mot = pick(r, pool); let l = shuffle(r, mot.split(""));
    for (let k = 0; k < 5 && l.join("") === mot; k++) l = shuffle(r, l);
    return { mot, lettres: l };
  });
}
