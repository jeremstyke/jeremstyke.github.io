// Version web (aperçu et captures) : pas de pub AdMob, qui n'existe que sur iPhone.
export const ADMOB = { appId: "", banniere: "", interstitiel: "" };
export function demarrerPub() { return Promise.resolve(); }
export const choixPubDisponibles = () => false;
export async function ouvrirChoixPub() {}
export function BannierePub() { return null; }
export async function interstitiel(ensuite: () => void) { ensuite(); }
export function PavePub() { return null; }
export function useBanniereVisible() { return false; }

export function PubNative() { return null; }
export async function entretienAccès(): Promise<"libre" | "video"> { return "libre"; }
export async function entretienCommence() {}
export function videoEntretien(): Promise<"ok" | "pasfini" | "indispo"> { return Promise.resolve("ok"); }
