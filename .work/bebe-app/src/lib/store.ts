// Données de Mon suivi bébé : tout est gardé sur le téléphone et synchronisé avec les autres membres de la famille
// (parents, nounou, grand-parents) par l'identifiant secret de la famille. Pas de compte, pas d'e-mail.
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Crypto from "expo-crypto";
import { useEffect, useState } from "react";
import { AppState } from "react-native";
import type { Kind } from "./theme";

const URL = "https://txvrlvcxfnylnrpdrxtt.supabase.co/rest/v1/rpc/";
const CLE = "sb_publishable_7aA-njoU5fU2ialO0ExwQQ_REHjAEIe"; // clé publique (pas un secret), l'accès passe par l'identifiant de famille

export type Ev = { id: string; kind: Kind; t: string; data: any; auteur: string; supprime?: boolean };
export type Membre = { id: string; prenom: string; role: "parent" | "garde"; vu?: string };
export type Profil = { famille: string; moi: Membre; bebe: string; naissance: string | null; nuitAuto: boolean };

type Etat = { pret: boolean; profil: Profil | null; events: Record<string, Ev>; membres: Membre[]; enLigne: boolean };
let etat: Etat = { pret: false, profil: null, events: {}, membres: [], enLigne: true };
const abonnes = new Set<() => void>();
function changer(p: Partial<Etat>) { etat = { ...etat, ...p }; abonnes.forEach((f) => f()); }
export function useStore<T>(sel: (e: Etat) => T): T {
  const [, force] = useState(0);
  useEffect(() => { const f = () => force((n) => n + 1); abonnes.add(f); return () => { abonnes.delete(f); }; }, []);
  return sel(etat);
}
export const lire = () => etat;

const K = { profil: "msb.profil", events: "msb.events", file: "msb.file", pull: "msb.pull", membres: "msb.membres" };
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
    const [p, e, f, d, m] = await Promise.all([K.profil, K.events, K.file, K.pull, K.membres].map((k) => AsyncStorage.getItem(k)));
    file = f ? JSON.parse(f) : [];
    dernierPull = d || null;
    changer({ pret: true, profil: p ? JSON.parse(p) : null, events: e ? JSON.parse(e) : {}, membres: m ? JSON.parse(m) : [] });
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
  dernierPull = null; await AsyncStorage.removeItem(K.pull);
  changer({ events: {} });
  await synchro();
}

export async function majBebe(bebe: string, naissance: string | null) {
  const p = etat.profil; if (!p) return;
  await setProfil({ ...p, bebe, naissance });
  try { await rpc("msb_creer", { f: p.famille, p_bebe: bebe, p_naissance: naissance }); } catch {}
}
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
  if (p) { try { await rpc("msb_supprimer_famille", { f: p.famille }); } catch {} }
  await AsyncStorage.multiRemove([K.profil, K.events, K.file, K.pull, K.membres]).catch(() => {});
  file = []; dernierPull = null;
  changer({ profil: null, events: {}, membres: [] });
}
// Quitte la famille sur ce téléphone seulement
export async function quitter() {
  const p = etat.profil;
  if (p) { try { await rpc("msb_retirer", { f: p.famille, p_id: p.moi.id }); } catch {} }
  await AsyncStorage.multiRemove([K.profil, K.events, K.file, K.pull, K.membres]).catch(() => {});
  file = []; dernierPull = null;
  changer({ profil: null, events: {}, membres: [] });
}

export function ajouter(kind: Kind, data: any = {}, t?: Date): Ev {
  const e: Ev = { id: uuid(), kind, t: (t || new Date()).toISOString(), data, auteur: etat.profil?.moi.prenom || "" };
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
export function liste(events: Record<string, Ev>): Ev[] {
  return Object.values(events).filter((e) => !e.supprime).sort((a, b) => (a.t < b.t ? 1 : -1));
}

export function lienInvitation(role: "parent" | "garde") {
  const p = etat.profil; if (!p) return "";
  return "monsuivibebe://rejoindre?f=" + p.famille + "&r=" + role;
}
