// Données de Tibou : tout est gardé sur le téléphone et synchronisé avec les autres membres de la famille
// (parents, nounou, grand-parents) par l'identifiant secret de la famille. Compte par e-mail facultatif (2 janv. 2027) pour changer de téléphone.
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Crypto from "expo-crypto";
import { useEffect, useState } from "react";
import { AppState } from "react-native";
import type { Kind } from "./theme";

const URL = "https://txvrlvcxfnylnrpdrxtt.supabase.co/rest/v1/rpc/";
const CLE = "sb_publishable_7aA-njoU5fU2ialO0ExwQQ_REHjAEIe"; // clé publique (pas un secret), l'accès passe par l'identifiant de famille

export type Ev = { id: string; kind: Kind; t: string; data: any; auteur: string; supprime?: boolean };
export type Bebe = { id: string; prenom: string; naissance: string | null };
export type Parrainage = { code: string; sansPubJusqu: string | null; filleuls: number; aParrain: boolean };
// Chrono d'allaitement (2 janv. 2027) : un côté à la fois, gardé même si on quitte l'écran ou ferme l'appli.
export type Chrono = { b: string; debut: string; g: number; d: number; cote: "g" | "d" | null; depuis: string | null; dernier?: "g" | "d" };
export type Membre = { id: string; prenom: string; role: "parent" | "garde"; vu?: string };
export type Profil = { famille: string; moi: Membre; bebe: string; naissance: string | null; nuitAuto: boolean };

type Etat = { pret: boolean; profil: Profil | null; events: Record<string, Ev>; membres: Membre[]; enLigne: boolean; nuitForcee: boolean | null; nuit: boolean; bebes: Bebe[]; bebeActif: string; parrainage: Parrainage | null; chrono: Chrono | null; avatars: Record<string, string>; compte: string | null };
let etat: Etat = { pret: false, profil: null, events: {}, membres: [], enLigne: true, nuitForcee: null, nuit: false, bebes: [], bebeActif: "", parrainage: null, chrono: null, avatars: {}, compte: null };
const abonnes = new Set<() => void>();
function changer(p: Partial<Etat>) { etat = { ...etat, ...p }; abonnes.forEach((f) => f()); }
export function useStore<T>(sel: (e: Etat) => T): T {
  const [, force] = useState(0);
  useEffect(() => { const f = () => force((n) => n + 1); abonnes.add(f); return () => { abonnes.delete(f); }; }, []);
  return sel(etat);
}
export const lire = () => etat;
export function setEcranNuit(v: boolean) { if (etat.nuit !== v) changer({ nuit: v }); }
let dodoAuForcage: boolean | null = null;
export function setNuitForcee(v: boolean | null) { dodoAuForcage = bebeDort(etat); changer({ nuitForcee: v }); }
// Bébé dort : son dernier dodo (bébé affiché) n'a pas d'heure de réveil et a commencé il y a moins de 16 h
export function bebeDort(e: Etat): boolean {
  const f = e.profil?.famille; let der: Ev | null = null;
  for (const x of Object.values(e.events)) {
    if (x.kind !== "dodo" || x.supprime || (x.data?.b || f) !== e.bebeActif) continue;
    if (!der || x.t > der.t) der = x;
  }
  return !!der && !der.data?.fin && Date.now() - new Date(der.t).getTime() < 16 * 3600000;
}
// Mode nuit : forcé par la lune, sinon automatique de 21 h à 7 h si le réglage est activé
// Mode nuit (2 janv. 2027, Jeremy) : automatique quand bébé dort, mode jour à son réveil.
// La lune force le mode choisi jusqu'au prochain endormissement ou réveil.
export function calculerNuit(e: Etat) {
  const dort = bebeDort(e);
  if (e.nuitForcee !== null && dodoAuForcage === dort) return e.nuitForcee;
  return !!e.profil?.nuitAuto && dort;
}

const K = { profil: "msb.profil", events: "msb.events", file: "msb.file", pull: "msb.pull", membres: "msb.membres", bebes: "msb.bebes", actif: "msb.actif", parr: "msb.parrainage", chrono: "msb.chrono", avatars: "msb.avatars", compte: "msb.compte" };
const TOUTES = () => [K.profil, K.events, K.file, K.pull, K.membres, K.bebes, K.actif, K.parr, K.chrono, K.avatars, K.compte];
let file: Ev[] = [];
let dernierPull: string | null = null;

async function rpc(nom: string, corps: any) {
  const r = await fetch(URL + nom, { method: "POST", headers: { apikey: CLE, Authorization: "Bearer " + CLE, "Content-Type": "application/json" }, body: JSON.stringify(corps) });
  if (!r.ok) throw new Error("rpc " + nom + " " + r.status);
  const txt = await r.text();
  return txt ? JSON.parse(txt) : null;
}

export async function charger() {
  try {
    const [p, e, f, d, m, b, a, pa, ch, av, co] = await Promise.all([K.profil, K.events, K.file, K.pull, K.membres, K.bebes, K.actif, K.parr, K.chrono, K.avatars, K.compte].map((k) => AsyncStorage.getItem(k)));
    file = f ? JSON.parse(f) : [];
    dernierPull = d || null;
    const profil: Profil | null = p ? JSON.parse(p) : null;
    const bebes: Bebe[] = b ? JSON.parse(b) : profil ? [{ id: profil.famille, prenom: profil.bebe, naissance: profil.naissance }] : [];
    changer({ pret: true, profil, events: e ? JSON.parse(e) : {}, membres: m ? JSON.parse(m) : [], bebes, bebeActif: a && bebes.some((x) => x.id === a) ? a : profil?.famille || "", parrainage: pa ? JSON.parse(pa) : null, chrono: ch ? JSON.parse(ch) : null, avatars: av ? JSON.parse(av) : {}, compte: co || null });
  } catch { changer({ pret: true }); }
  demarrerSync();
}

const uuid = () => Crypto.randomUUID();
const sauverEvents = () => AsyncStorage.setItem(K.events, JSON.stringify(etat.events)).catch(() => {});
const sauverFile = () => AsyncStorage.setItem(K.file, JSON.stringify(file)).catch(() => {});

export async function setProfil(p: Profil | null) {
  changer({ profil: p });
  if (p) await AsyncStorage.setItem(K.profil, JSON.stringify(p)); else await AsyncStorage.removeItem(K.profil);
}

// Crée une nouvelle famille (premier parent)
export async function creerFamille(bebe: string, naissance: string | null, prenom: string) {
  const famille = uuid();
  const moi: Membre = { id: uuid(), prenom: prenom.trim() || "Parent", role: "parent" };
  await setProfil({ famille, moi, bebe: bebe.trim(), naissance, nuitAuto: true });
  majBebesLocal([{ id: famille, prenom: bebe.trim(), naissance }], famille);
  try { await rpc("msb_creer", { f: famille, p_bebe: bebe.trim(), p_naissance: naissance }); await rpc("msb_membre", { f: famille, p_id: moi.id, p_prenom: moi.prenom, p_role: "parent" }); } catch {}
  synchro();
}

// Rejoint une famille existante avec le lien d'invitation (parent ou personne qui garde)
export async function rejoindre(famille: string, prenom: string, role: "parent" | "garde") {
  const info = await rpc("msb_famille", { f: famille });
  if (!info) throw new Error("introuvable");
  const moi: Membre = { id: uuid(), prenom: prenom.trim() || (role === "garde" ? "Garde" : "Parent"), role };
  await rpc("msb_membre", { f: famille, p_id: moi.id, p_prenom: moi.prenom, p_role: role });
  await setProfil({ famille, moi, bebe: info.bebe || "", naissance: info.naissance || null, nuitAuto: true });
  majBebesLocal(info.bebes || [{ id: famille, prenom: info.bebe || "", naissance: info.naissance || null }], famille);
  dernierPull = null; await AsyncStorage.removeItem(K.pull);
  changer({ events: {} });
  await synchro();
}

function majBebesLocal(bebes: Bebe[], actif?: string) {
  const a = actif || etat.bebeActif;
  const bebeActif = bebes.some((x) => x.id === a) ? a : bebes[0]?.id || "";
  changer({ bebes, bebeActif });
  AsyncStorage.setItem(K.bebes, JSON.stringify(bebes)).catch(() => {});
  AsyncStorage.setItem(K.actif, bebeActif).catch(() => {});
}
export function choisirBebe(id: string) { majBebesLocal(etat.bebes, id); }
export const MAX_BEBES = 6;
// Ajoute ou modifie un bébé (jusqu'à 6 par famille). Le premier bébé a l'identifiant de la famille.
export async function majBebe(id: string | null, prenom: string, naissance: string | null): Promise<string> {
  const p = etat.profil; if (!p) return "";
  const bid = id || uuid();
  const liste = etat.bebes.some((x) => x.id === bid) ? etat.bebes.map((x) => (x.id === bid ? { id: bid, prenom, naissance } : x)) : etat.bebes.concat({ id: bid, prenom, naissance });
  majBebesLocal(liste, id ? undefined : bid);
  if (bid === p.famille) await setProfil({ ...p, bebe: prenom, naissance });
  try { await rpc("msb_bebe", { f: p.famille, p_id: bid, p_prenom: prenom, p_naissance: naissance }); } catch {}
  return bid;
}
export async function retirerBebe(id: string) {
  const p = etat.profil; if (!p || id === p.famille) return;
  majBebesLocal(etat.bebes.filter((x) => x.id !== id));
  try { await rpc("msb_bebe_retirer", { f: p.famille, p_id: id }); } catch {}
}
// Parrainage : le parrain gagne 1 mois sans pub quand la famille parrainée utilise vraiment l'appli
export async function entrerCodeParrain(code: string): Promise<string> {
  const p = etat.profil; if (!p) return "inconnu";
  try { const r = await rpc("msb_parrainer", { f: p.famille, p_code: code }); synchro(); return r || "erreur"; } catch { return "reseau"; }
}
export function sansPub() { const j = etat.parrainage?.sansPubJusqu; return !!j && new Date(j).getTime() > Date.now(); }
export async function majPrenom(prenom: string) {
  const p = etat.profil; if (!p) return;
  const moi = { ...p.moi, prenom };
  await setProfil({ ...p, moi });
  try { await rpc("msb_membre", { f: p.famille, p_id: moi.id, p_prenom: prenom, p_role: moi.role }); } catch {}
}
export async function setNuitAuto(v: boolean) { const p = etat.profil; if (p) await setProfil({ ...p, nuitAuto: v }); }
export async function retirerMembre(id: string) {
  const p = etat.profil; if (!p) return;
  try { await rpc("msb_retirer", { f: p.famille, p_id: id }); } catch {}
  changer({ membres: etat.membres.filter((m) => m.id !== id) });
}

// Supprime toutes les données de la famille (serveur et téléphone). Obligation RGPD.
export async function toutSupprimer() {
  const p = etat.profil;
  if (p) { try { await require("./compte").oublierCompte(); } catch {} try { await require("./photos").supprimerToutesPhotos(); } catch {} try { await rpc("msb_supprimer_famille", { f: p.famille }); } catch {} }
  await AsyncStorage.multiRemove(TOUTES()).catch(() => {});
  file = []; dernierPull = null;
  changer({ profil: null, events: {}, membres: [], bebes: [], bebeActif: "", parrainage: null, compte: null });
}
// Compte facultatif (2 janv. 2027) : l'e-mail relié à ce membre, gardé sur le téléphone
export async function setCompte(email: string | null) {
  changer({ compte: email });
  if (email) await AsyncStorage.setItem(K.compte, email).catch(() => {}); else await AsyncStorage.removeItem(K.compte).catch(() => {});
}
// Nouveau téléphone : on reprend le même membre de la même famille (retrouvé par le compte), puis tout se resynchronise
export async function restaurer(famille: string, moi: Membre, email: string) {
  const info = await rpc("msb_famille", { f: famille });
  if (!info) throw new Error("introuvable");
  await setProfil({ famille, moi, bebe: info.bebe || "", naissance: info.naissance || null, nuitAuto: true });
  majBebesLocal(info.bebes || [{ id: famille, prenom: info.bebe || "", naissance: info.naissance || null }], famille);
  dernierPull = null; await AsyncStorage.removeItem(K.pull);
  file = []; sauverFile();
  changer({ events: {} });
  await setCompte(email);
  await synchro();
}
// Quitte la famille sur ce téléphone seulement
export async function quitter() {
  const p = etat.profil;
  if (p) { try { await require("./compte").oublierCompte(); } catch {} try { await rpc("msb_retirer", { f: p.famille, p_id: p.moi.id }); } catch {} }
  await AsyncStorage.multiRemove(TOUTES()).catch(() => {});
  file = []; dernierPull = null;
  changer({ profil: null, events: {}, membres: [], bebes: [], bebeActif: "", parrainage: null, compte: null });
}

// Photo de profil d'un bébé ou d'un membre (2 janv. 2027). photo = identifiant de la photo privée, ou null pour la retirer.
export async function changerAvatar(cible: string, photo: string | null) {
  const p = etat.profil; if (!p) return;
  const avatars = { ...etat.avatars }; if (photo) avatars[cible] = photo; else delete avatars[cible];
  changer({ avatars }); AsyncStorage.setItem(K.avatars, JSON.stringify(avatars)).catch(() => {});
  try { await rpc("msb_avatar", { f: p.famille, m: p.moi.id, p_cible: cible, p_photo: photo }); } catch {}
}

export function ajouter(kind: Kind, data: any = {}, t?: Date): Ev {
  const e: Ev = { id: uuid(), kind, t: (t || new Date()).toISOString(), data: { ...data, b: data?.b || etat.bebeActif || undefined }, auteur: etat.profil?.moi.prenom || "" };
  enregistrer(e);
  return e;
}
export function modifier(e: Ev) { enregistrer(e); }
export function supprimer(id: string) { const e = etat.events[id]; if (e) enregistrer({ ...e, supprime: true }); }

function enregistrer(e: Ev) {
  changer({ events: { ...etat.events, [e.id]: e } });
  sauverEvents();
  file = file.filter((x) => x.id !== e.id).concat(e);
  sauverFile();
  pousser();
}

let envoiEnCours = false;
async function pousser() {
  const p = etat.profil;
  if (!p || envoiEnCours || !file.length) return;
  envoiEnCours = true;
  const lot = file.slice(0, 200);
  try {
    await rpc("msb_push", { f: p.famille, evs: lot });
    const ids = new Set(lot.map((x) => x.id));
    file = file.filter((x) => !ids.has(x.id) || lot.find((l) => l.id === x.id) !== x);
    sauverFile();
    changer({ enLigne: true });
  } catch { changer({ enLigne: false }); }
  envoiEnCours = false;
  if (file.length && etat.enLigne) pousser();
}

export async function synchro() {
  const p = etat.profil;
  if (!p) return;
  await pousser();
  try {
    const lignes: any[] = await rpc("msb_pull", { f: p.famille, depuis: dernierPull });
    if (lignes && lignes.length) {
      const ev = { ...etat.events };
      const enAttente = new Set(file.map((x) => x.id));
      for (const l of lignes) {
        if (enAttente.has(l.id)) continue; // ma version locale, pas encore envoyée, reste prioritaire
        ev[l.id] = { id: l.id, kind: l.kind, t: l.t, data: l.data || {}, auteur: l.auteur, supprime: l.supprime };
      }
      dernierPull = lignes[lignes.length - 1].maj;
      AsyncStorage.setItem(K.pull, dernierPull!).catch(() => {});
      changer({ events: ev });
      sauverEvents();
    }
    const info = await rpc("msb_famille", { f: p.famille });
    if (info) {
      const membres: Membre[] = info.membres || [];
      const moiEncore = membres.some((m) => m.id === p.moi.id);
      changer({ membres, enLigne: true });
      AsyncStorage.setItem(K.membres, JSON.stringify(membres)).catch(() => {});
      if (!moiEncore && p.moi.role === "garde") { await quitter(); return; } // accès retiré par un parent
      if ((info.bebe || "") !== p.bebe || (info.naissance || null) !== p.naissance) await setProfil({ ...p, bebe: info.bebe || "", naissance: info.naissance || null });
      if (info.bebes && JSON.stringify(info.bebes) !== JSON.stringify(etat.bebes)) majBebesLocal(info.bebes);
      if (info.avatars && JSON.stringify(info.avatars) !== JSON.stringify(etat.avatars)) { changer({ avatars: info.avatars }); AsyncStorage.setItem(K.avatars, JSON.stringify(info.avatars)).catch(() => {}); }
      if (info.code) {
        const parrainage: Parrainage = { code: info.code, sansPubJusqu: info.sans_pub_jusqu || null, filleuls: info.filleuls || 0, aParrain: !!info.a_parrain };
        changer({ parrainage });
        AsyncStorage.setItem(K.parr, JSON.stringify(parrainage)).catch(() => {});
      }
    }
  } catch { changer({ enLigne: false }); }
}

let minuteur: any = null;
function demarrerSync() {
  if (minuteur) return;
  synchro();
  minuteur = setInterval(() => { if (AppState.currentState === "active") synchro(); }, 15000);
  AppState.addEventListener("change", (s) => { if (s === "active") synchro(); });
}

// Liste triée (plus récent d'abord), sans les éléments supprimés
// Filtrée sur un bébé : les anciennes notes sans bébé appartiennent au premier bébé (identifiant de la famille)
export function liste(events: Record<string, Ev>, bebe?: string): Ev[] {
  const f = etat.profil?.famille;
  return Object.values(events).filter((e) => !e.supprime && (!bebe || (e.data?.b || f) === bebe)).sort((a, b) => (a.t < b.t ? 1 : -1));
}

export function lienInvitation(role: "parent" | "garde") {
  const p = etat.profil; if (!p) return "";
  return "monsuivibebe://rejoindre?f=" + p.famille + "&r=" + role;
}

// --- Chrono d'allaitement ---
function setChrono(c: Chrono | null) { changer({ chrono: c }); if (c) AsyncStorage.setItem(K.chrono, JSON.stringify(c)).catch(() => {}); else AsyncStorage.removeItem(K.chrono).catch(() => {}); }
export function tempsCote(c: Chrono, cote: "g" | "d") { return c[cote] + (c.cote === cote && c.depuis ? Date.now() - new Date(c.depuis).getTime() : 0); }
export function chronoCote(cote: "g" | "d") {
  const now = new Date().toISOString();
  const c = etat.chrono || { b: etat.bebeActif, debut: now, g: 0, d: 0, cote: null, depuis: null };
  const cumul = { g: tempsCote(c, "g"), d: tempsCote(c, "d") };
  if (c.cote === cote) setChrono({ ...c, ...cumul, cote: null, depuis: null });
  else setChrono({ ...c, ...cumul, cote, depuis: now, dernier: cote });
}
export function chronoAnnuler() { setChrono(null); }
export function chronoFin(): Ev | null {
  const c = etat.chrono; if (!c) return null;
  const mn = (ms: number) => (ms > 0 ? Math.max(1, Math.round(ms / 60000)) : 0);
  const g = mn(tempsCote(c, "g")), d = mn(tempsCote(c, "d"));
  setChrono(null);
  if (!g && !d) return null;
  return ajouter("bib", { mode: "sein", g, d, cote: c.dernier, b: c.b }, new Date(c.debut));
}
