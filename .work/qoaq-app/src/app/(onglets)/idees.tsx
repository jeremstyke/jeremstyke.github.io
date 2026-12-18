// Idées cadeaux par l'IA : on choisit pour qui, le budget et ses goûts, on reçoit 6 idées dans le budget.
// 18 déc 2026 (Jeremy) : écran épuré, l'essentiel d'abord, les précisions repliées.
import { useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { amazon, idees } from "../../lib/api";
import { BUDGETS } from "../../lib/stock";
import { C } from "../../lib/theme";
import { Bouton, Champ, Entete } from "../../lib/ui";

const GENRES: [string, string, string][] = [["une femme", "Femme", "👩"], ["un homme", "Homme", "👨"], ["un ado", "Ado", "🧑"], ["un enfant", "Enfant", "🧒"], ["un couple", "Couple", "💑"]];
const RELATIONS: [string, string][] = [["de la même famille", "Famille"], ["amis", "Amis"], ["collègues", "Collègues"], ["en couple", "En couple"], ["tirés au sort, on se connaît peu", "On se connaît peu"]];
const GOUTS: [string, string][] = [["cuisine", "🍳 Cuisine"], ["sport", "⚽ Sport"], ["lecture", "📚 Lecture"], ["jeux de société", "🎲 Jeux"], ["jeux vidéo", "🎮 Jeux vidéo"], ["musique", "🎵 Musique"], ["déco", "🕯️ Déco"], ["voyage", "✈️ Voyage"], ["jardin et plantes", "🌿 Plantes"], ["high-tech", "📱 High-tech"], ["beauté", "💄 Beauté"], ["thé et café", "☕ Thé, café"], ["animaux", "🐶 Animaux"], ["bricolage", "🔧 Bricolage"]];
const STYLES = ["utile", "drôle", "gourmand", "original", "cocooning", "chic"];
type Idee = { titre: string; pourquoi: string; recherche: string };

function Mini({ t, on, onPress }: { t: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: on }} onPress={onPress} style={[s.mini, on && s.miniOn]}>
      <Text style={[s.miniT, on && { color: C.blanc }]}>{t}</Text>
    </Pressable>
  );
}

export default function Idees() {
  const h = useSafeAreaInsets().top;
  const [pour, setPour] = useState("");
  const [genre, setGenre] = useState<string[]>([]);
  const [relation, setRelation] = useState<string[]>([]);
  const [budget, setBudget] = useState("20");
  const [gouts, setGouts] = useState<string[]>([]);
  const [style, setStyle] = useState<string[]>([]);
  const [eviter, setEviter] = useState("");
  const [plus, setPlus] = useState(false);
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
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1, backgroundColor: C.fond }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 50 }} keyboardShouldPersistTaps="handled">
        <Entete titre="Idées cadeaux" sous="3 choix, et l'assistant te propose 6 idées dans ton budget." />
        <View style={{ padding: 16, paddingTop: 4 }}>

        <Text style={s.lab}>Pour qui ?</Text>
        <View style={s.grille}>
          {GENRES.map(([v, n, e]) => (
            <Pressable key={v} accessibilityRole="button" accessibilityState={{ selected: genre.includes(v) }} onPress={() => setGenre(genre.includes(v) ? [] : [v])} style={[s.tuile, genre.includes(v) && s.tuileOn]}>
              <Text style={{ fontSize: 26 }}>{e}</Text>
              <Text style={[s.tuileT, genre.includes(v) && { color: C.blanc }]}>{n}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={s.lab}>Budget</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16 }} style={{ marginHorizontal: -16 }}>
          {BUDGETS.map((b) => <Mini key={b} t={b + " €"} on={budget === b} onPress={() => setBudget(b)} />)}
        </ScrollView>

        <Text style={s.lab}>Ses goûts</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
          {GOUTS.map(([v, n]) => <Mini key={v} t={n} on={gouts.includes(v)} onPress={() => bascule(gouts, setGouts, v)} />)}
        </View>

        <Pressable onPress={() => setPlus(!plus)} style={{ paddingVertical: 12 }}>
          <Text style={{ color: C.vert, fontWeight: "700", fontSize: 15 }}>{plus ? "− Moins de précisions" : "+ Plus de précisions (facultatif)"}</Text>
        </Pressable>
        {plus ? (
          <View style={s.plus}>
            <Text style={s.lab2}>Son prénom</Text>
            <Champ value={pour} onChangeText={setPour} placeholder="Par exemple : Léa" maxLength={40} />
            <Text style={s.lab2}>Vous êtes</Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap" }}>{RELATIONS.map(([v, n]) => <Mini key={v} t={n} on={relation.includes(v)} onPress={() => bascule(relation, setRelation, v)} />)}</View>
            <Text style={s.lab2}>Plutôt un cadeau</Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap" }}>{STYLES.map((x) => <Mini key={x} t={x[0].toUpperCase() + x.slice(1)} on={style.includes(x)} onPress={() => bascule(style, setStyle, x)} />)}</View>
            <Text style={s.lab2}>À éviter</Text>
            <Champ value={eviter} onChangeText={setEviter} placeholder="Par exemple : bougies, alcool" maxLength={200} />
          </View>
        ) : null}

        {encours ? <ActivityIndicator color={C.vert} style={{ marginVertical: 14 }} /> : <Bouton titre="Trouver des idées ✨" onPress={() => chercher(false)} style={{ marginTop: 6 }} />}
        {msg ? <Text style={{ color: C.rouge, fontWeight: "700", marginTop: 10 }}>{msg}</Text> : null}

        {res.length ? <Text style={[s.lab, { marginTop: 24 }]}>Nos idées</Text> : null}
        {res.map((i, k) => (
          <View key={k} style={s.idee}>
            <View style={{ flex: 1, paddingRight: 10 }}>
              <Text style={{ fontSize: 16, fontWeight: "800", color: C.encre }}>{i.titre}</Text>
              <Text style={{ fontSize: 14, color: C.doux, lineHeight: 20, marginTop: 4 }}>{i.pourquoi}</Text>
            </View>
            <Pressable accessibilityRole="link" onPress={() => Linking.openURL(amazon(i.recherche))} style={s.prix}>
              <Text style={{ color: C.vert, fontWeight: "800", fontSize: 14 }}>Prix ›</Text>
            </Pressable>
          </View>
        ))}
        {res.length && !encours ? <Bouton titre="Autres idées" type="doux" onPress={() => chercher(true)} style={{ marginTop: 6 }} /> : null}
        {res.length ? <Text style={{ color: C.doux, fontSize: 12, marginTop: 10, textAlign: "center" }}>Les liens « Prix » mènent à Amazon (lien affilié).</Text> : null}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  titre: { fontSize: 28, fontWeight: "900", color: C.nuit },
  sous: { color: C.doux, fontSize: 15, marginTop: 2, marginBottom: 8 },
  lab: { fontSize: 17, fontWeight: "800", color: C.encre, marginTop: 16, marginBottom: 10 },
  lab2: { fontSize: 14, fontWeight: "700", color: C.encre, marginTop: 6, marginBottom: 6 },
  grille: { flexDirection: "row", gap: 8 },
  tuile: { flex: 1, alignItems: "center", paddingVertical: 10, borderRadius: 14, backgroundColor: C.blanc, borderWidth: 1.5, borderColor: C.ligne },
  tuileOn: { backgroundColor: C.vert, borderColor: C.vert },
  tuileT: { fontSize: 13, fontWeight: "700", color: C.encre, marginTop: 4 },
  mini: { paddingHorizontal: 12, height: 36, borderRadius: 18, borderWidth: 1.5, borderColor: C.ligne, backgroundColor: C.blanc, justifyContent: "center", marginRight: 8, marginBottom: 8 },
  miniOn: { backgroundColor: C.vert, borderColor: C.vert },
  miniT: { fontSize: 14, fontWeight: "600", color: C.encre },
  plus: { backgroundColor: C.blanc, borderRadius: 16, padding: 14, borderWidth: 1, borderColor: C.ligne, marginBottom: 10 },
  idee: { flexDirection: "row", alignItems: "center", backgroundColor: C.blanc, borderRadius: 16, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: C.ligne },
  prix: { borderWidth: 1.5, borderColor: C.vert, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8 },
});
