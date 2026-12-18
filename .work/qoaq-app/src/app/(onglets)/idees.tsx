// Idées cadeaux par l'IA : on choisit pour qui, le budget et ses goûts, on reçoit 6 idées dans le budget.
// 18 déc 2026 (Jeremy) : même formulaire que le site (une carte, les mêmes questions), cartes d'idées avec « Voir les prix sur Amazon ».
import { useState } from "react";
import { ActivityIndicator, Image, KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { amazon, idees, partenaires, Produit } from "../../lib/api";
import { BUDGETS } from "../../lib/stock";
import { C } from "../../lib/theme";
import { Bouton, Champ, Entete } from "../../lib/ui";

const GENRES: [string, string][] = [["une femme", "Une femme"], ["un homme", "Un homme"], ["un ado", "Un ado"], ["un enfant", "Un enfant"], ["un couple", "Un couple"]];
const AGES: [string, string][] = [["", "Je ne sais pas"], ["moins de 12 ans", "- de 12 ans"], ["12 à 17 ans", "12-17"], ["18 à 25 ans", "18-25"], ["26 à 35 ans", "26-35"], ["36 à 50 ans", "36-50"], ["51 à 65 ans", "51-65"], ["plus de 65 ans", "+ de 65 ans"]];
const RELATIONS: [string, string][] = [["de la même famille", "De la famille"], ["amis", "Amis"], ["collègues", "Collègues"], ["en couple", "En couple"], ["tirés au sort, on se connaît peu", "On se connaît peu"]];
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
  const [style, setStyle] = useState<string[]>([]);
  const [eviter, setEviter] = useState("");
  const [age, setAge] = useState("");
  const [goutsTxt, setGoutsTxt] = useState("");
  const [res, setRes] = useState<Idee[]>([]);
  const [prods, setProds] = useState<Produit[]>([]);
  const [deja, setDeja] = useState<string[]>([]);
  const [msg, setMsg] = useState("");
  const [encours, setEncours] = useState(false);
  const bascule = (l: string[], set: (x: string[]) => void, v: string) => set(l.includes(v) ? l.filter((x) => x !== v) : [...l, v]);

  async function chercher(autres = false) {
    setMsg(""); setEncours(true);
    try {
      const j = await idees({ pour: pour.trim(), genre, age, relation, budget, gouts: goutsTxt.trim() ? [goutsTxt.trim()] : [], style, eviter: [eviter.trim(), autres && deja.length ? "ces idées déjà proposées : " + deja.join(", ") : ""].filter(Boolean).join(" ; ") });
      if (!j.idees) setMsg(j._s === 429 ? "Tu as atteint la limite du jour (15 recherches). Reviens demain." : j._s === 503 ? "L'assistant est très demandé. Réessaie dans un moment." : "Ça n'a pas marché, réessaie.");
      else { setRes(j.idees); partenaires(j.idees, budget, goutsTxt).then(setProds).catch(() => setProds([])); setDeja([...deja, ...j.idees.map((i: Idee) => i.titre)].slice(-18)); }
    } catch { setMsg("Pas de connexion. Vérifie ton réseau et réessaie."); }
    finally { setEncours(false); }
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1, backgroundColor: C.fond }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 50 }} keyboardShouldPersistTaps="handled">
        <Entete titre="Idées cadeaux" sous="Quelques réponses, et l'assistant te propose des idées dans ton budget." />
        <View style={{ padding: 16, paddingTop: 4 }}>

        <View style={s.carte}>
          <Text style={s.lab}>Pour qui ? <Text style={{ fontWeight: "400", color: C.doux }}>(prénom facultatif)</Text></Text>
          <Champ value={pour} onChangeText={setPour} placeholder="Par exemple : Léa" maxLength={40} />

          <Text style={s.lab}>C'est...</Text>
          <View style={s.ligne}>{GENRES.map(([v, n]) => <Mini key={v} t={n} on={genre.includes(v)} onPress={() => setGenre(genre.includes(v) ? [] : [v])} />)}</View>

          <Text style={s.lab}>Son âge</Text>
          <View style={s.ligne}>{AGES.map(([v, n]) => <Mini key={n} t={n} on={age === v} onPress={() => setAge(v)} />)}</View>

          <Text style={s.lab}>Vous êtes...</Text>
          <View style={s.ligne}>{RELATIONS.map(([v, n]) => <Mini key={v} t={n} on={relation.includes(v)} onPress={() => bascule(relation, setRelation, v)} />)}</View>

          <Text style={s.lab}>Votre budget</Text>
          <View style={s.ligne}>{BUDGETS.map((x) => <Mini key={x} t={x + " €"} on={budget === x} onPress={() => setBudget(x)} />)}</View>

          <Text style={s.lab}>Ce qu'elle aime</Text>
          <Champ value={goutsTxt} onChangeText={setGoutsTxt} placeholder="Par exemple : le yoga, le thé, les séries, la cuisine italienne..." maxLength={300} multiline style={{ minHeight: 70, textAlignVertical: "top" }} />

          <Text style={s.lab}>Plutôt un cadeau...</Text>
          <View style={s.ligne}>{STYLES.map((x) => <Mini key={x} t={x} on={style.includes(x)} onPress={() => bascule(style, setStyle, x)} />)}</View>

          <Text style={s.lab}>À éviter <Text style={{ fontWeight: "400", color: C.doux }}>(facultatif)</Text></Text>
          <Champ value={eviter} onChangeText={setEviter} placeholder="Par exemple : bougies, alcool" maxLength={200} />

          <View style={{ height: 16 }} />
        {encours ? <ActivityIndicator color={C.vert} style={{ marginVertical: 14 }} /> : <Bouton titre="Trouver des idées ✨" onPress={() => chercher(false)} style={{ marginTop: 6 }} />}
        {msg ? <Text style={{ color: C.rouge, fontWeight: "700", marginTop: 10 }}>{msg}</Text> : null}
        </View>

        {res.length && prods.length ? (
          <View>
            <Text style={[s.lab, { marginTop: 18, marginBottom: 2 }]}>Chez nos boutiques partenaires</Text>
            <Text style={{ color: C.doux, fontSize: 14, marginBottom: 10 }}>Des produits proches de ces idées, dans ton budget.</Text>
            {prods.map((x, k) => (
              <View key={k} style={s.prod}>
                <Image source={{ uri: x.i }} style={s.prodImg} resizeMode="contain" />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 15, fontWeight: "800", color: C.encre, lineHeight: 20 }} numberOfLines={3}>{x.t}</Text>
                  <Text style={{ color: C.doux, fontSize: 13, marginVertical: 4 }}>{x.p.toFixed(2).replace(".", ",")} € chez {x.m.replace(/ FR$/, "")}</Text>
                  <Pressable accessibilityRole="link" onPress={() => Linking.openURL(x.u)} style={s.prodBtn}><Text style={{ color: C.blanc, fontWeight: "800", fontSize: 14 }}>Voir le produit</Text></Pressable>
                </View>
              </View>
            ))}
          </View>
        ) : null}
        {res.length ? <Text style={[s.lab, { marginTop: 24 }]}>{prods.length ? "Plus d'idées" : "Nos idées"}</Text> : null}
        {res.map((i, k) => (
          <View key={k} style={s.idee}>
            <View style={s.num}><Text style={{ color: "#b8344a", fontWeight: "900", fontSize: 14 }}>{k + 1}</Text></View>
            <Text style={{ fontSize: 17, fontWeight: "800", color: C.encre, lineHeight: 22 }}>{i.titre}</Text>
            <Text style={{ fontSize: 15, color: C.doux, lineHeight: 21 }}>{i.pourquoi}</Text>
            <Bouton titre="Voir les prix sur Amazon" onPress={() => Linking.openURL(amazon(i.recherche))} style={{ marginTop: 6 }} />
          </View>
        ))}
        {res.length && !encours ? <Bouton titre="Autres idées" type="doux" onPress={() => chercher(true)} style={{ marginTop: 6 }} /> : null}
        {res.length ? <Text style={{ color: C.doux, fontSize: 12, marginTop: 10, textAlign: "center" }}>Les liens vers Amazon et nos boutiques partenaires sont des liens affiliés.</Text> : null}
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
  carte: { backgroundColor: C.blanc, borderRadius: 20, padding: 18, paddingTop: 4, borderWidth: 1, borderColor: C.ligne, marginTop: 4 },
  ligne: { flexDirection: "row", flexWrap: "wrap" },
  mini: { paddingHorizontal: 16, height: 42, borderRadius: 21, borderWidth: 1.5, borderColor: C.ligne, backgroundColor: C.blanc, justifyContent: "center", marginRight: 8, marginBottom: 8 },
  miniOn: { backgroundColor: C.nuit, borderColor: C.nuit },
  miniT: { fontSize: 15, fontWeight: "500", color: C.encre },
  plus: { backgroundColor: C.blanc, borderRadius: 16, padding: 14, borderWidth: 1, borderColor: C.ligne, marginBottom: 10 },
  idee: { backgroundColor: C.blanc, borderRadius: 16, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: C.ligne, gap: 6, shadowColor: "#123d34", shadowOpacity: 0.06, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } },
  prod: { flexDirection: "row", gap: 12, alignItems: "center", backgroundColor: C.blanc, borderRadius: 16, padding: 12, marginBottom: 10, borderWidth: 1, borderColor: C.ligne },
  prodImg: { width: 84, height: 84, borderRadius: 10, backgroundColor: "#f6f8f7" },
  prodBtn: { alignSelf: "flex-start", backgroundColor: C.vert, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8 },
  num: { width: 30, height: 30, borderRadius: 15, backgroundColor: "#fdf6e3", alignItems: "center", justifyContent: "center" },
});
