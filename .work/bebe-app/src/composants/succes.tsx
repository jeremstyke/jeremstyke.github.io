// Annonce d'un succès débloqué (carte + partage). Les succès déjà mérités au premier lancement sont rangés sans annonce.
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useMemo, useState } from "react";
import { Modal, Pressable, Share, View } from "react-native";
import { Bouton, T, vibrer } from "./ui";
import { calculerSucces, Succes } from "../lib/succes";
import { lire, liste, useStore } from "../lib/store";
import { C } from "../lib/theme";

const CLE = "msb.succes";

export function useSucces() {
  const events = useStore((e) => e.events), bebes = useStore((e) => e.bebes), membres = useStore((e) => e.membres), famille = useStore((e) => e.profil?.famille || "");
  return useMemo(() => calculerSucces(liste(events), bebes, membres, famille), [events, bebes, membres, famille]);
}

// Le lien ouvre une page spéciale du site (le succès en grand, puis « Découvrir Tibou »)
export const partagerSucces = (s: Succes) => {
  const st = lire(); const b = st.bebes.find((x) => x.id === s.bebe);
  const p = b?.prenom || "";
  const lien = "https://jdjweb.app/monsuivibebe/succes/#p=" + encodeURIComponent(p) + "&e=" + encodeURIComponent(s.emoji) + "&t=" + encodeURIComponent(s.titre) + "&x=" + encodeURIComponent(s.texte);
  return Share.share({ message: `${s.emoji} ${p ? p + " : " : ""}${s.titre} ! ${s.texte}\n\n${lien}` }).catch(() => {});
};

export function AnnonceSucces() {
  const tous = useSucces();
  const [file, setFile] = useState<Succes[]>([]);
  useEffect(() => {
    let fini = false;
    const t = setTimeout(async () => {
      const ok = tous.filter((s) => s.ok).map((s) => s.id);
      const brut = await AsyncStorage.getItem(CLE).catch(() => null);
      if (fini) return;
      if (brut === null) { AsyncStorage.setItem(CLE, JSON.stringify(ok)).catch(() => {}); return; }
      const vus = new Set<string>(JSON.parse(brut));
      const neufs = tous.filter((s) => s.ok && !vus.has(s.id));
      if (!neufs.length) return;
      AsyncStorage.setItem(CLE, JSON.stringify([...vus, ...neufs.map((s) => s.id)])).catch(() => {});
      vibrer(); setFile((f) => [...f, ...neufs]);
    }, 1200);
    return () => { fini = true; clearTimeout(t); };
  }, [tous]);
  const s = file[0];
  if (!s) return null;
  const suivant = () => setFile((f) => f.slice(1));
  return (
    <Modal visible transparent animationType="fade" onRequestClose={suivant}>
      <View style={{ flex: 1, backgroundColor: "rgba(20,18,40,0.45)", alignItems: "center", justifyContent: "center", padding: 28 }}>
        <View style={{ backgroundColor: C.blanc, borderRadius: 28, padding: 24, width: "100%", maxWidth: 360, alignItems: "center" }}>
          <T style={{ fontSize: 13, color: C.violet }} f="gras">Succès débloqué</T>
          <View style={{ width: 96, height: 96, borderRadius: 48, backgroundColor: C.violetPale, alignItems: "center", justifyContent: "center", marginVertical: 14 }}><T style={{ fontSize: 50, lineHeight: 62 }}>{s.emoji}</T></View>
          <T f="titre" style={{ fontSize: 24, textAlign: "center" }}>{s.titre}</T>
          <T style={{ color: C.doux, textAlign: "center", marginTop: 6 }}>{s.texte}</T>
          <Bouton titre="Partager" style={{ marginTop: 18, alignSelf: "stretch" }} onPress={() => partagerSucces(s)} />
          <Pressable onPress={suivant} style={{ minHeight: 44, justifyContent: "center", marginTop: 4 }}><T f="gras" style={{ color: C.doux }}>{file.length > 1 ? "Suivant" : "Fermer"}</T></Pressable>
        </View>
      </View>
    </Modal>
  );
}
