// Version web (captures d'écran) : pas de pub.
export const choixPubDisponibles = () => false;
export function demarrerPub() { return Promise.resolve(); }
export async function ouvrirChoixPub() {}
export function BannierePub() { return null; }
export function useBanniereVisible() { return false; }
export async function interstitiel(): Promise<void> {}
export async function statsDebloquees(): Promise<boolean> { return true; }
export function videoRecompense(): Promise<"ok" | "pasfini" | "indispo"> { return Promise.resolve("ok"); }

export async function statsJusqua(): Promise<number> { return 0; }
