// Carnet : tous les CV (ou toutes les lettres) gardés sur le téléphone. Le compte n'en garde qu'une copie,
// liée par son identifiant en ligne (rid) : supprimer le compte efface la copie en ligne, jamais le téléphone.
// Le document ouvert dans l'éditeur reste dans son store ; il est recopié ici à chaque modification.
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";

export type Entree<T> = { lid: string; rid?: string; data: T; maj: number };
type Store<T> = { get: () => T; remplacer: (v: T) => void; abonner: (f: (v: T) => void) => () => void; pret: () => Promise<any> };

const nouvelId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

export function creerCarnet<T extends object>(o: {
  cle: string; cleOuverte: string; ancienRid: string; store: Store<T>; vide: () => T; commence: (v: T) => boolean; nouveau?: () => void;
  // Ce qu'un nouveau document reprend du document ouvert (par exemple le modèle et la couleur du CV).
  garder?: (v: T) => Partial<T>;
}) {
  let liste: Entree<T>[] = [], ouverte = "";
  const abonnes = new Set<(l: Entree<T>[]) => void>();
  function publier() { abonnes.forEach((f) => f(liste)); AsyncStorage.setItem(o.cle, JSON.stringify(liste)).catch(() => {}); }
  const ouvrirId = async (lid: string) => { ouverte = lid; if (lid) await AsyncStorage.setItem(o.cleOuverte, lid).catch(() => {}); else await AsyncStorage.removeItem(o.cleOuverte).catch(() => {}); };

  // Recopie le document ouvert dans la liste (crée l'entrée quand il vient d'être commencé).
  function ranger(v: T) {
    if (!o.commence(v)) return;
    const i = liste.findIndex((x) => x.lid === ouverte);
    if (i >= 0) liste[i] = { ...liste[i], data: v, maj: Date.now() };
    else { if (!ouverte) ouvrirId(nouvelId()); liste = [{ lid: ouverte, data: v, maj: Date.now() }, ...liste]; try { o.nouveau?.(); } catch {} }
    liste = [...liste]; publier();
  }

  // Chargement, et reprise de l'ancienne version (un seul document sur le téléphone).
  const pret = (async () => {
    try { const s = await AsyncStorage.getItem(o.cle); if (s) liste = JSON.parse(s) || []; } catch {}
    ouverte = (await AsyncStorage.getItem(o.cleOuverte).catch(() => null)) || "";
    await o.store.pret();
    const v = o.store.get();
    if (!liste.length && o.commence(v)) {
      const rid = (await AsyncStorage.getItem(o.ancienRid).catch(() => null)) || undefined;
      await ouvrirId(nouvelId()); liste = [{ lid: ouverte, rid, data: v, maj: Date.now() }];
    }
    publier();
    let t: any = 0;
    o.store.abonner((x) => { clearTimeout(t); t = setTimeout(() => ranger(x), 400); });
  })();

  return {
    pret,
    liste: () => liste,
    ouverte: () => liste.find((x) => x.lid === ouverte),
    use() {
      const [l, setL] = useState(liste);
      useEffect(() => { abonnes.add(setL); pret.then(() => setL(liste)); return () => { abonnes.delete(setL); }; }, []);
      return l;
    },
    async ouvrir(lid: string) {
      await pret; ranger(o.store.get());
      const x = liste.find((y) => y.lid === lid); if (!x) return;
      await ouvrirId(lid); o.store.remplacer({ ...o.vide(), ...x.data });
    },
    async nouveau() {
      await pret; const v = o.store.get(); ranger(v);
      await ouvrirId(nouvelId()); o.store.remplacer({ ...o.vide(), ...(o.garder ? o.garder(v) : {}) });
    },
    // Retire le document du téléphone et rend son identifiant en ligne (à effacer du compte par l'appelant).
    async retirer(lid: string) {
      await pret;
      const x = liste.find((y) => y.lid === lid);
      liste = liste.filter((y) => y.lid !== lid); publier();
      if (lid === ouverte) {
        const suivant = liste[0];
        if (suivant) { await ouvrirId(suivant.lid); o.store.remplacer({ ...o.vide(), ...suivant.data }); }
        else {
          // Dernier document supprimé : on repart d'un document vide (16 déc 2026). On ne garde que le modèle et la couleur,
          // jamais le nom ni les coordonnées, sinon le document « recommencé » réapparaissait aussitôt dans la liste.
          const v: any = o.store.get(); await ouvrirId("");
          const base: any = o.vide(); if (v && "tpl" in base) { base.tpl = v.tpl; base.accent = v.accent; }
          o.store.remplacer(base);
        }
      }
      return x?.rid;
    },
    noterRid(lid: string, rid?: string) {
      const i = liste.findIndex((x) => x.lid === lid); if (i < 0 || liste[i].rid === rid) return;
      liste[i] = { ...liste[i], rid }; liste = [...liste]; publier();
    },
    // Compte supprimé ou déconnecté : les documents restent, seul le lien vers le compte est oublié.
    oublierRids() { liste = liste.map(({ rid, ...x }) => x); publier(); },
    // Après la connexion : les documents du compte absents du téléphone (faits sur le site par exemple) y sont ajoutés.
    ajouterDepuisCompte(rid: string, data: T, maj: number) {
      if (liste.some((x) => x.rid === rid)) return;
      liste = [...liste, { lid: nouvelId(), rid, data: { ...o.vide(), ...data }, maj }].sort((a, b) => b.maj - a.maj); publier();
    },
  };
}
