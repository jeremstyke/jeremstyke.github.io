// Onglet « Envies » (19 déc 2026, Jeremy) : Ma liste d'envies perso, et la liste de vœux en famille.
// Liste en famille : un seul lien, mais chacun ne peut modifier que sa partie (clé privée gardée sur ce téléphone).
import * as Clipboard from "expo-clipboard";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, Share, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { amazon, lienVoeux, voeuxAjouter, voeuxCreer, voeuxLire, voeuxMoi, voeuxSuppr } from "../../lib/api";
import { clesVoeux, Famille, familles, garderCleVoeux, garderFamille, garderPrenom, monPrenom } from "../../lib/stock";
import { C } from "../../lib/theme";
import { Bouton, Champ, Entete } from "../../lib/ui";

type Item = { id: number; cat: string; label: string; prot?: boolean };
type Tableau = { id: string; titre: string; items: Item[] };

export default function Liste() {
  const h = useSafeAreaInsets().top;
  const [mes, setMes] = useState<Famille[]>([]);
  const [t, setT] = useState<Tableau | null>(null);
  const [cles, setCles] = useState<Record<string, string>>({});
  const [titre, setTitre] = useState("Les envies de la famille");
  const [prenom, setPrenom] = useState("");
  const [nouv, setNouv] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");
  const [encours, setEncours] = useState(false);
  const minuteur = useRef<ReturnType<typeof setInterval> | null>(null);

  useFocusEffect(useCallback(() => { familles().then(setMes); monPrenom().then(setPrenom); }, []));
  useEffect(() => () => { if (minuteur.current) clearInterval(minuteur.current); }, []);

  const raison = (j: any) => j.raison === "cle" ? "Tu ne peux modifier que ta propre liste." : j.raison === "pris" ? "Ce prénom est déjà pris : ajoute une initiale (ex. Paul D.)." : j.raison === "plein" ? "Le tableau est plein." : "Pas enregistré, réessaie.";

  async function ouvrir(id: string) {
    setMsg("");
    try {
      const j = await voeuxLire(id);
      if (!j.ok) return setMsg(j._s === 404 ? "Ce tableau n'existe plus." : "Ça n'a pas marché, réessaie.");
      setT({ id, titre: j.liste.titre, items: j.liste.items });
      setCles((await clesVoeux())[id] || {});
      await garderFamille({ id, titre: j.liste.titre, ts: Date.now() });
      if (minuteur.current) clearInterval(minuteur.current);
      minuteur.current = setInterval(() => voeuxLire(id).then((r) => { if (r.ok) setT({ id, titre: r.liste.titre, items: r.liste.items }); }).catch(() => {}), 15000);
    } catch { setMsg("Pas de connexion. Vérifie ton réseau et réessaie."); }
  }
  function fermer() { if (minuteur.current) clearInterval(minuteur.current); setT(null); familles().then(setMes); }

  async function creer() {
    setMsg(""); setEncours(true);
    try {
      const j = await voeuxCreer(titre.trim() || "Les envies de la famille");
      if (!j.ok || !j.liste?.id) return setMsg(j._s === 429 ? "Trop de tableaux créés depuis ta connexion. Réessaie dans une heure." : "La création n'a pas marché. Réessaie.");
      await ouvrir(j.liste.id);
    } catch { setMsg("Pas de connexion. Vérifie ton réseau et réessaie."); }
    finally { setEncours(false); }
  }

  async function ajouter(cat: string, label: string) {
    if (!t) return;
    const j = await voeuxAjouter(t.id, cat, label, cles[cat] || "");
    if (j.liste) setT({ ...t, items: j.liste.items });
    setMsg(j.ok ? "✓ Enregistré pour toute la famille" : raison(j));
  }
  async function cestMoi() {
    const p = prenom.trim().slice(0, 30); if (!p || !t) return;
    await garderPrenom(p);
    const j = await voeuxMoi(t.id, p);
    if (j.ok && j.cle) { await garderCleVoeux(t.id, p, j.cle); setCles({ ...cles, [p]: j.cle }); setT({ ...t, items: j.liste.items }); setMsg(""); }
    else setMsg(raison(j));
  }
  async function retirer(i: Item) {
    if (!t) return;
    const j = await voeuxSuppr(t.id, i.id, cles[i.cat] || "");
    if (j.liste) setT({ ...t, items: j.liste.items });
    if (!j.ok) setMsg(raison(j));
  }
  const partager = () => t && Share.share({ message: `${t.titre} : ajoute tes envies de cadeaux ici ${lienVoeux(t.id)}` });

  if (t) {
    const ordre: string[] = []; const par: Record<string, Item[]> = {}; const prot: Record<string, boolean> = {};
    t.items.forEach((i) => { if (!par[i.cat]) { par[i.cat] = []; ordre.push(i.cat); } if (i.prot) prot[i.cat] = true; if ((i.label || "").trim()) par[i.cat].push(i); });
    const aMoi = (c: string) => !!cles[c];
    ordre.sort((a, b) => Number(aMoi(b)) - Number(aMoi(a)));
    const jAiMaPartie = ordre.some(aMoi);
    return (
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1, backgroundColor: C.fond }}>
        <ScrollView contentContainerStyle={{ padding: 16, paddingTop: h + 10, paddingBottom: 60 }} keyboardShouldPersistTaps="handled">
          <Pressable onPress={fermer} style={{ paddingVertical: 6 }}><Text style={{ color: C.vert, fontWeight: "700", fontSize: 15 }}>‹ Retour</Text></Pressable>
          <Text style={s.titre}>{t.titre}</Text>
          <Text style={{ color: C.doux, fontSize: 14, marginTop: 4 }}>Chacun écrit ses envies sous son prénom. Personne ne peut modifier la liste d'un autre.</Text>
          <View style={{ flexDirection: "row", gap: 8, marginVertical: 12 }}>
            <Bouton titre="Inviter la famille" onPress={partager} style={{ flex: 1 }} />
            <Bouton titre="Copier" type="doux" onPress={() => Clipboard.setStringAsync(lienVoeux(t.id)).then(() => setMsg("Lien copié ✓"))} style={{ paddingHorizontal: 16 }} />
          </View>
          {!jAiMaPartie ? (
            <View style={s.carte}>
              <Text style={s.lab}>Ajouter mes envies</Text>
              <Text style={{ color: C.doux, fontSize: 14, marginBottom: 8 }}>Ta liste sera protégée : toi seul pourras la modifier depuis ce téléphone.</Text>
              <View style={{ flexDirection: "row", gap: 8 }}>
                <Champ value={prenom} onChangeText={setPrenom} placeholder="Ton prénom" maxLength={30} style={{ flex: 1, marginBottom: 0 }} onSubmitEditing={cestMoi} returnKeyType="done" />
                <Bouton titre="C'est moi" onPress={cestMoi} style={{ minHeight: 48 }} />
              </View>
            </View>
          ) : null}
          {!ordre.length ? <Text style={{ color: C.doux, textAlign: "center", marginTop: 10 }}>Personne n'a encore ajouté d'envies.</Text> : null}
          {ordre.map((c) => {
            const peut = !prot[c] || aMoi(c);
            return (
              <View key={c} style={[s.carte, aMoi(c) && { borderColor: C.or, borderWidth: 2 }]}>
                <Text style={s.nom}>🎁 {c}{aMoi(c) ? " (moi)" : ""}</Text>
                {par[c].length ? par[c].map((i) => (
                  <View key={i.id} style={s.ligne}>
                    <Text style={{ flex: 1, fontSize: 15, color: C.encre }}>{i.label}</Text>
                    {aMoi(c) || peut ? (
                      <Pressable accessibilityLabel={`Retirer ${i.label}`} onPress={() => retirer(i)} hitSlop={10}><Text style={{ color: C.rouge, fontSize: 18, fontWeight: "800" }}>×</Text></Pressable>
                    ) : null}
                    {!aMoi(c) ? (
                      <Pressable accessibilityRole="link" onPress={() => Linking.openURL(amazon(i.label))} hitSlop={6}><Text style={{ color: C.vert, fontWeight: "800", fontSize: 14 }}>Voir sur Amazon</Text></Pressable>
                    ) : null}
                  </View>
                )) : <Text style={{ color: C.doux, marginBottom: 8 }}>Pas encore d'envie.</Text>}
                {peut ? (
                  <View style={{ flexDirection: "row", gap: 8, marginTop: 8 }}>
                    <TextInput value={nouv[c] || ""} onChangeText={(v) => setNouv({ ...nouv, [c]: v })} placeholder={`Une envie pour ${c}`} placeholderTextColor="#94a39d" maxLength={120} style={s.in}
                      returnKeyType="done" onSubmitEditing={() => { const v = (nouv[c] || "").trim(); if (v) { setNouv({ ...nouv, [c]: "" }); ajouter(c, v); } }} />
                    <Bouton titre="Ajouter" type="doux" onPress={() => { const v = (nouv[c] || "").trim(); if (v) { setNouv({ ...nouv, [c]: "" }); ajouter(c, v); } }} style={{ minHeight: 44, paddingHorizontal: 12 }} />
                  </View>
                ) : <Text style={{ color: C.doux, fontSize: 13, marginTop: 6 }}>🔒 Seul(e) {c} peut modifier sa liste.</Text>}
              </View>
            );
          })}
          {msg ? <Text style={{ color: msg.includes("✓") ? C.vert : C.rouge, fontWeight: "700", textAlign: "center", marginTop: 6 }}>{msg}</Text> : null}
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1, backgroundColor: C.fond }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 50 }} keyboardShouldPersistTaps="handled">
        <Entete titre="Listes d'envies" sous="Ta liste perso à envoyer, ou une liste commune pour toute la famille." />
        <View style={{ padding: 16 }}>
          <Pressable accessibilityRole="button" onPress={() => router.push("/envies")} style={({ pressed }) => [s.carte, { flexDirection: "row", alignItems: "center", borderColor: C.or, borderWidth: 2 }, pressed && { opacity: 0.8 }]}>
            <Text style={{ fontSize: 28, marginRight: 12 }}>💝</Text>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 17, fontWeight: "900", color: C.encre }}>Ma liste d'envies</Text>
              <Text style={{ color: C.doux, fontSize: 14, marginTop: 2 }}>Ta liste perso, à envoyer à qui t'a tiré au sort.</Text>
            </View>
            <Text style={{ color: C.doux, fontSize: 22 }}>›</Text>
          </Pressable>
          <Text style={[s.lab, { fontSize: 18, marginTop: 14 }]}>Liste de vœux en famille</Text>
          <Text style={{ color: C.doux, fontSize: 14, marginBottom: 10 }}>Un seul lien pour toute la famille. Chacun écrit sous son prénom, et lui seul peut modifier sa liste.</Text>
          <View style={s.carte}>
            <Text style={s.lab}>Nom du tableau</Text>
            <Champ value={titre} onChangeText={setTitre} maxLength={80} />
            {encours ? <ActivityIndicator color={C.vert} style={{ marginVertical: 10 }} /> : <Bouton titre="Créer le tableau" onPress={creer} />}
            {msg ? <Text style={{ color: C.rouge, fontWeight: "700", marginTop: 10 }}>{msg}</Text> : null}
          </View>
          {mes.length ? <Text style={[s.lab, { fontSize: 18, marginTop: 8 }]}>Mes tableaux</Text> : null}
          {mes.map((f) => (
            <Pressable key={f.id} onPress={() => ouvrir(f.id)} style={({ pressed }) => [s.carte, { flexDirection: "row", alignItems: "center" }, pressed && { opacity: 0.8 }]}>
              <Text style={{ fontSize: 24, marginRight: 10 }}>📝</Text>
              <Text style={{ flex: 1, fontSize: 16, fontWeight: "800", color: C.encre }} numberOfLines={1}>{f.titre}</Text>
              <Text style={{ color: C.doux, fontSize: 22 }}>›</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  titre: { fontSize: 24, fontWeight: "900", color: C.encre },
  carte: { backgroundColor: C.blanc, borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: C.ligne },
  lab: { fontSize: 15, fontWeight: "800", color: C.encre, marginBottom: 8 },
  nom: { fontSize: 18, fontWeight: "900", color: C.encre, marginBottom: 6 },
  ligne: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: C.ligne },
  in: { flex: 1, backgroundColor: C.panneau, borderRadius: 12, paddingHorizontal: 12, height: 44, fontSize: 15, color: C.encre },
});
