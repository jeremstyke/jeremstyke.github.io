// Session et liste de mes liens, rechargées à chaque retour sur l'écran et à chaque connexion ou déconnexion.
import { useCallback, useEffect, useState } from "react";
import { useFocusEffect } from "expo-router";
import { Lien, memo, moi, onSession, session } from "./api";

export function useLiens() {
  const [email, setEmail] = useState("");
  const [liens, setLiens] = useState<Lien[] | null>(null);
  const [load, setLoad] = useState(false);
  const charger = useCallback(async () => {
    const s = await session(); setEmail(s.email);
    if (!s.t) { setLiens(null); return; }
    setLoad(true);
    try { const m = await moi(); if (m) { memo.liens = m.liens; setLiens(m.liens); } else setLiens(null); } catch { /* garde la liste */ }
    setLoad(false);
  }, []);
  useFocusEffect(useCallback(() => { charger(); }, [charger]));
  useEffect(() => onSession(() => { charger(); }), [charger]);
  return { email, liens, load, charger };
}
