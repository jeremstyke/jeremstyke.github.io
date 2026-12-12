// État du CV et de la lettre, gardés sur le téléphone (AsyncStorage). Rien n'est envoyé ailleurs sans action de la personne.
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";

export type Exp = { role: string; company: string; city: string; from: string; to: string; desc: string };
export type Edu = { degree: string; school: string; from: string; to: string; desc: string };
export type Lang = { name: string; level: string };
export type CV = {
  tpl: string; accent: string; photo: string;
  name: string; title: string; email: string; phone: string; city: string; link: string;
  summary: string; exp: Exp[]; edu: Edu[]; skills: string; langs: Lang[]; hobbies: string;
};
export type Lettre = { job: string; company: string; why: string; dispo: string; profile: string; tone: string; name: string; contact: string; rcpt: string; city: string; subject: string; body: string; genre?: string };

export const blankExp = (): Exp => ({ role: "", company: "", city: "", from: "", to: "", desc: "" });
export const blankEdu = (): Edu => ({ degree: "", school: "", from: "", to: "", desc: "" });
export const blankLang = (): Lang => ({ name: "", level: "" });
export const emptyCV = (): CV => ({ tpl: "moderne", accent: "#1f4fd8", photo: "", name: "", title: "", email: "", phone: "", city: "", link: "", summary: "", exp: [blankExp()], edu: [blankEdu()], skills: "", langs: [blankLang()], hobbies: "" });
export const emptyLettre = (): Lettre => ({ job: "", company: "", why: "", dispo: "", profile: "", tone: "classique", name: "", contact: "", rcpt: "", city: "", subject: "", body: "" });

function creer<T extends object>(cle: string, vide: () => T) {
  let val: T = vide(), pret = false;
  const abonnes = new Set<(v: T) => void>();
  let t: any = 0;
  const charge = AsyncStorage.getItem(cle).then((s) => { if (s) { try { val = { ...vide(), ...JSON.parse(s) }; } catch {} } pret = true; abonnes.forEach((f) => f(val)); }).catch(() => { pret = true; });
  function set(n: T) { val = n; abonnes.forEach((f) => f(val)); clearTimeout(t); t = setTimeout(() => { AsyncStorage.setItem(cle, JSON.stringify(val)).catch(() => {}); }, 300); }
  function use(): [T, (p: Partial<T>) => void, boolean] {
    const [v, setV] = useState<T>(val); const [ok, setOk] = useState(pret);
    useEffect(() => { const f = (x: T) => { setV(x); setOk(true); }; abonnes.add(f); charge.then(() => setOk(true)); return () => { abonnes.delete(f); }; }, []);
    return [v, (p) => set({ ...val, ...p }), ok];
  }
  return { use, get: () => val, set, remplacer: (n: T) => set({ ...vide(), ...n }), abonner: (f: (v: T) => void) => { abonnes.add(f); return () => { abonnes.delete(f); }; }, pret: () => charge };
}
export const cvStore = creer<CV>("cvlibre.cv", emptyCV);
export const lettreStore = creer<Lettre>("cvlibre.lettre", emptyLettre);
