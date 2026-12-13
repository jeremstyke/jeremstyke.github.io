// Idées cadeaux par l'IA : on décrit la personne, on reçoit 6 idées dans le budget.
import { useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Linking, Platform, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { amazon, idees } from "../../lib/api";
import { BUDGETS } from "../../lib/stock";
import { C } from "../../lib/theme";
import { Bouton, Carte, Champ, Etiquette, Puce } from "../../lib/ui";

const GENRES: [string, string][] = [["une femme", "Une femme"], ["un homme", "Un homme"], ["un ado", "Un ado"], ["un enfant", "Un enfant"], ["un couple", "Un couple"]];
const RELATIONS: [string, string][] = [["de la même famille", "Famille"], ["amis", "Amis"], ["collègues", "Collègues"], ["en couple", "En couple"], ["tirés au sort, on se connaît peu", "On se connaît peu"]];
const GOUTS = ["cuisine", "sport", "lecture", "jeux de société", "jeux vidéo", "musique", "déco", "voyage", "jardin et plantes", "high-tech", "beauté", "thé et café", "animaux", "bricolage"];
const STYLES = ["utile", "drôle", "gourmand", "original", "cocooning", "chic"];
type Idee = { titre: string; pourquoi: string; recherche: string };

export default function Idees() {
  const h = useSafeAreaInsets().top;
  const [pour, setPour] = useState("");
  const [genre, setGenre] = useState<string[]>([]);
  const [relation, setRelation] = useState<string[]>([]);
  const [budget, setBudget] = useState("20");
  const [gouts, setGouts] = useState<string[]>([]);
  const [style, setStyle] = useState<string[]>([]);
  const [eviter, setEviter] = useState("");
  const [res, setRes] = useState<Idee[]>([]);
  const [deja, setDeja] = useState<string[]>([]);
  const [msg, setMsg] = useState("");
  const [encours, setEncours] = useState(false);
  const bascule = (l: string[], set: (x: string[]) => void, v: string) => set(l.includes(v) ? l.filter((x) => x !== v) : [...l, v]);

  async function chercher(autres = false) {
    setMsg(""); setEncours(true);
    try {
      const j = await idees({ pour: pour.trim(), genre, age: "", relation, budget, gouts, style, eviter: [eviter.trim(), autres && deja.length ? "ces idées déjà proposées : " + deja.join(", ") : ""].filter(Boolean).join(" ; ") });
      if (!j.idees) setMsg(j._s === 429 ? "Tu as atteint la limite du jour (15 recherches). Reviens demain." : j._s === 503 ? "L'assistant est très demandé. Réessaie dans un moment." : "Ça n'a pas marché, réessaie.");
      else { setRes(j.idees); setDeja([...deja, ...j.idees.map((i: Idee) => i.titre)].slice(-18)); }
    } catch { setMsg("Pas de connexion. Vérifie ton réseau et réessaie."); }
    finally { setEncours(false); }
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingTop: h + 12, paddingBottom: 50 }} keyboardShouldPersistTaps="handled">
        <Text style={{ fontSize: 26, fontWeight: "900", color: C.nuit, marginBottom: 4 }}>Idées cadeaux ✨</Text>
        <Text style={{ color: C.doux, fontSize: 15, lineHeight: 21, marginBottom: 14 }}>Décris la personne, l'assistant te propose 6 idées dans ton budget.</Text>
        <Carte>
          <Etiquette>Pour qui ? (facultatif)</Etiquette>
          <Champ value={pour} onChangeText={setPour} placeholder="Par exemple : Léa" maxLength={40} />
          <Etiquette>C'est...</Etiquette>
          <View style={{ flexDirection: "row", flexWrap: "wrap" }}>{GENRES.map(([v, n]) => <Puce key={v} titre={n} actif={genre.includes(v)} onPress={() => bascule(genre, setGenre, v)} />)}</View>
          <Etiquette>Vous êtes...</Etiquette>
          <View style={{ flexDirection: "row", flexWrap: "wrap" }}>{RELATIONS.map(([v, n]) => <Puce key={v} titre={n} actif={relation.includes(v)} onPress={() => bascule(relation, setRelation, v)} />)}</View>
          <Etiquette>Budget</Etiquette>
          <View style={{ flexDirection: "row", flexWrap: "wrap" }}>{BUDGETS.map((b) => <Puce key={b} titre={b + " €"} actif={budget === b} onPress={() => setBudget(b)} />)}</View>
          <Etiquette>Ses goûts</Etiquette>
          <View style={{ flexDirection: "row", flexWrap: "wrap" }}>{GOUTS.map((g) => <Puce key={g} titre={g[0].toUpperCase() + g.slice(1)} actif={gouts.includes(g)} onPress={() => bascule(gouts, setGouts, g)} />)}</View>
          <Etiquette>Plutôt un cadeau...</Etiquette>
          <View style={{ flexDirection: "row", flexWrap: "wrap" }}>{STYLES.map((s) => <Puce key={s} titre={s[0].toUpperCase() + s.slice(1)} actif={style.includes(s)} onPress={() => bascule(style, setStyle, s)} />)}</View>
          <Etiquette>À éviter (facultatif)</Etiquette>
          <Champ value={eviter} onChangeText={setEviter} placeholder="Par exemple : bougies, alcool" maxLength={200} />
          {encours ? <ActivityIndicator color={C.vert} style={{ marginVertical: 12 }} /> : <Bouton titre="Trouver des idées" onPress={() => chercher(false)} />}
          {msg ? <Text style={{ color: C.rouge, fontWeight: "700", marginTop: 10 }}>{msg}</Text> : null}
        </Carte>
        {res.map((i, k) => (
          <Carte key={k}>
            <Text style={{ fontSize: 17, fontWeight: "800", color: C.encre }}>{k + 1}. {i.titre}</Text>
            <Text style={{ fontSize: 15, color: C.doux, lineHeight: 21, marginVertical: 8 }}>{i.pourquoi}</Text>
            <Bouton titre="Voir les prix" type="bord" onPress={() => Linking.openURL(amazon(i.recherche))} style={{ minHeight: 44 }} />
          </Carte>
        ))}
        {res.length && !encours ? <Bouton titre="Autres idées" type="doux" onPress={() => chercher(true)} /> : null}
        {res.length ? <Text style={{ color: C.doux, fontSize: 12, marginTop: 10, textAlign: "center" }}>Les liens « Voir les prix » mènent à Amazon (lien affilié).</Text> : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
