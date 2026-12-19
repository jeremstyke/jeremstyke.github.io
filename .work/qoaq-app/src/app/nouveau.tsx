// Nouveau tirage : type, nom, budget, date, prénoms et exclusions. Le tirage est fait sur le serveur.
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { messageErreur, nouveauTirage, refaire } from "../lib/api";
import { BUDGETS, garder, nomType, tirages, TYPES } from "../lib/stock";
import { C } from "../lib/theme";
import { montrerInter, prechargerInter } from "../lib/pub";
import { Bouton, Carte, Champ, Etiquette, Puce, Titre } from "../lib/ui";

const versISO = (s: string) => { const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s.trim()); return m ? `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}` : ""; };

export default function Nouveau() {
  const { prev, type: t0 } = useLocalSearchParams<{ prev?: string; type?: string }>();
  const [type, setType] = useState(t0 && TYPES.some((x) => x[0] === t0) ? t0 : "noel");
  const [ev, setEv] = useState("");
  const [budget, setBudget] = useState("20");
  const [date, setDate] = useState("");
  const [noms, setNoms] = useState<string[]>(["", "", ""]);
  const [excl, setExcl] = useState<number[][]>([]);
  const [choix, setChoix] = useState<number | null>(null);
  useEffect(() => { prechargerInter(); }, []);
  const [erreur, setErreur] = useState("");
  const [encours, setEncours] = useState(false);

  // « Refaire le tirage » : mêmes personnes, sans retomber sur la même personne
  useEffect(() => {
    if (!prev) return;
    const [id, g] = prev.split(".");
    refaire(+id, g).then((j) => {
      if (!j.ok) return;
      setType(j.t || "noel"); setEv(j.ev || ""); setBudget(j.b || ""); if (Array.isArray(j.noms) && j.noms.length) setNoms(j.noms);
    });
  }, [prev]);

  const valides = noms.map((n) => n.trim());
  const maj = (i: number, v: string) => { const n = [...noms]; n[i] = v; setNoms(n); };
  const retirer = (i: number) => { setNoms(noms.filter((_, k) => k !== i)); setExcl([]); setChoix(null); };
  const toucherExcl = (i: number) => {
    if (choix === null) return setChoix(i);
    if (choix !== i && !excl.some(([a, b]) => (a === choix && b === i) || (a === i && b === choix))) setExcl([...excl, [choix, i]]);
    setChoix(null);
  };

  async function lancer() {
    setErreur("");
    const liste = valides.filter(Boolean);
    if (liste.length < 3 || liste.length !== valides.length) return setErreur("Il faut au moins 3 prénoms, sans case vide.");
    if (liste.length > 40) return setErreur("40 personnes maximum par tirage.");
    if (new Set(liste.map((n) => n.toLowerCase())).size !== liste.length) return setErreur("Deux personnes ont le même prénom : ajoute une initiale pour les différencier.");
    const d = date ? versISO(date) : "";
    if (date && !d) return setErreur("La date doit être écrite comme 24/12/2027.");
    // Une exclusion compte dans les deux sens : ni A pour B, ni B pour A
    const ex = excl.flatMap(([a, b]) => [[a, b], [b, a]]);
    setEncours(true);
    try {
      const nom = ev.trim() || nomType(type);
      const j = await nouveauTirage({ t: type, ev: nom, b: budget, d, excl: ex, prev: prev || undefined, noms: liste });
      if (!j.id) return setErreur(messageErreur(j));
      await garder({ id: j.id, g: j.g, ev: nom, t: type, b: budget, d, n: liste.length, ts: Date.now() });
      router.replace(`/tirage/${j.id}?neuf=1`);
      montrerInter();
    } catch { setErreur(messageErreur({})); }
    finally { setEncours(false); }
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }} keyboardVerticalOffset={90}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 60 }} keyboardShouldPersistTaps="handled">
        <Carte>
          <Titre>1. L'occasion</Titre>
          <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
            {TYPES.map(([k, n, , e]) => <Puce key={k} titre={`${e} ${n}`} actif={type === k} onPress={() => setType(k)} />)}
          </View>
          <Etiquette>Nom du tirage (facultatif)</Etiquette>
          <Champ value={ev} onChangeText={setEv} placeholder={nomType(type)} maxLength={80} />
          <Etiquette>Budget par cadeau</Etiquette>
          <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
            {BUDGETS.map((b) => <Puce key={b} titre={b + " €"} actif={budget === b} onPress={() => setBudget(b)} />)}
          </View>
          <Etiquette>Date de l'échange (facultatif)</Etiquette>
          <Champ value={date} onChangeText={setDate} placeholder="24/12/2027" keyboardType="numbers-and-punctuation" maxLength={10} />
        </Carte>

        <Carte>
          <Titre>2. Les participants</Titre>
          <Text style={{ color: C.doux, fontSize: 14, lineHeight: 20, marginBottom: 10 }}>Mets-toi dans la liste si tu participes : tu ne verras que ton propre résultat.</Text>
          {noms.map((n, i) => (
            <View key={i} style={{ flexDirection: "row", alignItems: "center" }}>
              <Champ value={n} onChangeText={(v) => maj(i, v)} placeholder={`Prénom ${i + 1}`} maxLength={40} style={{ flex: 1 }} returnKeyType="next" />
              {noms.length > 3 ? <Pressable accessibilityLabel={`Retirer ${n || "cette personne"}`} onPress={() => retirer(i)} style={{ padding: 10, marginBottom: 10 }}><Text style={{ color: C.rouge, fontSize: 20, fontWeight: "800" }}>×</Text></Pressable> : null}
            </View>
          ))}
          {noms.length < 40 ? <Bouton titre="+ Ajouter une personne" type="doux" onPress={() => setNoms([...noms, ""])} /> : null}
        </Carte>

        <Carte>
          <Titre>3. Exclusions (facultatif)</Titre>
          <Text style={{ color: C.doux, fontSize: 14, lineHeight: 20, marginBottom: 10 }}>Par exemple, un couple qui ne doit pas se tirer. Touche une personne, puis une autre.</Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
            {valides.map((n, i) => n ? <Puce key={i} titre={n} actif={choix === i} onPress={() => toucherExcl(i)} /> : null)}
          </View>
          {excl.map(([a, b], k) => (
            <View key={k} style={{ flexDirection: "row", alignItems: "center", backgroundColor: C.creme, borderRadius: 12, padding: 10, marginTop: 6 }}>
              <Text style={{ flex: 1, fontSize: 15, color: C.encre }}>{valides[a]} et {valides[b]} ne se tirent pas</Text>
              <Pressable accessibilityLabel="Retirer l'exclusion" onPress={() => setExcl(excl.filter((_, x) => x !== k))}><Text style={{ color: C.rouge, fontWeight: "800", fontSize: 18 }}>×</Text></Pressable>
            </View>
          ))}
        </Carte>

        {erreur ? <Text accessibilityLiveRegion="polite" style={{ color: C.rouge, fontWeight: "700", fontSize: 15, marginBottom: 12 }}>{erreur}</Text> : null}
        {encours ? <ActivityIndicator color={C.vert} style={{ marginVertical: 12 }} /> : <Bouton titre="Faire le tirage" onPress={lancer} />}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
