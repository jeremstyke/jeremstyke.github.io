// Liste de vœux en famille (18 déc 2026, Jeremy) : un seul tableau partagé, chacun écrit ses envies sous son prénom.
// Même tableau que la page du site (qui-offre-a-qui.fr/liste-de-voeux-en-famille/) : on peut le remplir depuis l'appli ou le lien.
import * as Clipboard from "expo-clipboard";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, Share, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { lienVoeux, repasCreer, voeuxAjouter, voeuxLire, voeuxSuppr } from "../../lib/api";
import { Famille, familles, garderFamille, garderPrenom, monPrenom } from "../../lib/stock";
import { C } from "../../lib/theme";
import { Bouton, Champ, Entete } from "../../lib/ui";

type Item = { id: number; cat: string; label: string };
type Tableau = { id: string; titre: string; items: Item[] };

export default function Liste() {
  const h = useSafeAreaInsets().top;
  const [mes, setMes] = useState<Famille[]>([]);
  const [t, setT] = useState<Tableau | null>(null);
  const [titre, setTitre] = useState("Les envies de la famille");
  const [prenom, setPrenom] = useState("");
  const [nouv, setNouv] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");
  const [encours, setEncours] = useState(false);
  const minuteur = useRef<ReturnType<typeof setInterval> | null>(null);

  useFocusEffect(useCallback(() => { familles().then(setMes); monPrenom().then(setPrenom); }, []));
  useEffect(() => () => { if (minuteur.current) clearInterval(minuteur.current); }, []);

  async function ouvrir(id: string) {
    setMsg("");
    try {
      const j = await voeuxLire(id);
      if (!j.ok) return setMsg(j._s === 404 ? "Ce tableau n'existe plus." : "Ça n'a pas marché, réessaie.");
      setT({ id, titre: j.liste.titre, items: j.liste.items });
      await garderFamille({ id, titre: j.liste.titre, ts: Date.now() });
      if (minuteur.current) clearInterval(minuteur.current);
      minuteur.current = setInterval(() => voeuxLire(id).then((r) => { if (r.ok) setT({ id, titre: r.liste.titre, items: r.liste.items }); }).catch(() => {}), 15000);
    } catch { setMsg("Pas de connexion. Vérifie ton réseau et réessaie."); }
  }
  function fermer() { if (minuteur.current) clearInterval(minuteur.current); setT(null); familles().then(setMes); }

  async function creer() {
    setMsg(""); setEncours(true);
    try {
      const j = await repasCreer(titre.trim() || "Les envies de la famille", "", []);
      if (!j.ok || !j.liste?.id) return setMsg(j._s === 429 ? "Trop de tableaux créés depuis ta connexion. Réessaie dans une heure." : "La création n'a pas marché. Réessaie.");
      await ouvrir(j.liste.id);
    } catch { setMsg("Pas de connexion. Vérifie ton réseau et réessaie."); }
    finally { setEncours(false); }
  }

  async function ajouter(cat: string, label: string) {
    if (!t) return;
    const j = await voeuxAjouter(t.id, cat, label);
    if (j.ok) setT({ ...t, items: j.liste.items }); else setMsg(j.raison === "plein" ? "Le tableau est plein." : "Pas enregistré, réessaie.");
  }
  async function cestMoi() {
    const p = prenom.trim(); if (!p || !t) return;
    await garderPrenom(p);
    if (!t.items.some((i) => i.cat.toLowerCase() === p.toLowerCase())) await ajouter(p, "");
  }
  const partager = () => t && Share.share({ message: `${t.titre} : ajoute tes envies de cadeaux ici ${lienVoeux(t.id)}` });

  if (t) {
    const ordre: string[] = []; const par: Record<string, Item[]> = {};
    t.items.forEach((i) => { if (!par[i.cat]) { par[i.cat] = []; ordre.push(i.cat); } if ((i.label || "").trim()) par[i.cat].push(i); });
    const moi = ordre.find((c) => c.toLowerCase() === prenom.trim().toLowerCase());
    return (
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1, backgroundColor: C.fond }}>
        <ScrollView contentContainerStyle={{ padding: 16, paddingTop: h + 10, paddingBottom: 60 }} keyboardShouldPersistTaps="handled">
          <Pressable onPress={fermer} style={{ paddingVertical: 6 }}><Text style={{ color: C.vert, fontWeight: "700", fontSize: 15 }}>‹ Mes tableaux</Text></Pressable>
          <Text style={s.titre}>{t.titre}</Text>
          <View style={{ flexDirection: "row", gap: 8, marginVertical: 12 }}>
            <Bouton titre="Inviter la famille" onPress={partager} style={{ flex: 1 }} />
            <Bouton titre="Copier" type="doux" onPress={() => Clipboard.setStringAsync(lienVoeux(t.id)).then(() => setMsg("Lien copié ✓"))} style={{ paddingHorizontal: 16 }} />
          </View>
          {!moi ? (
            <View style={s.carte}>
              <Text style={s.lab}>Ajouter mes envies</Text>
              <View style={{ flexDirection: "row", gap: 8 }}>
                <Champ value={prenom} onChangeText={setPrenom} placeholder="Ton prénom" maxLength={30} style={{ flex: 1, marginBottom: 0 }} onSubmitEditing={cestMoi} returnKeyType="done" />
                <Bouton titre="C'est moi" onPress={cestMoi} style={{ minHeight: 48 }} />
              </View>
            </View>
          ) : null}
          {!ordre.length ? <Text style={{ color: C.doux, textAlign: "center", marginTop: 10 }}>Personne n'a encore ajouté d'envies.</Text> : null}
          {ordre.map((c) => (
            <View key={c} style={s.carte}>
              <Text style={s.nom}>🎁 {c}{c === moi ? " (moi)" : ""}</Text>
              {par[c].length ? par[c].map((i) => (
                <View key={i.id} style={s.ligne}>
                  <Text style={{ flex: 1, fontSize: 15, color: C.encre }}>{i.label}</Text>
                  <Pressable accessibilityLabel={`Retirer ${i.label}`} onPress={() => voeuxSuppr(t.id, i.id).then((j) => { if (j.ok) setT({ ...t, items: j.liste.items }); })} hitSlop={10}><Text style={{ color: C.rouge, fontSize: 18, fontWeight: "800" }}>×</Text></Pressable>
                </View>
              )) : <Text style={{ color: C.doux, marginBottom: 8 }}>Pas encore d'envie.</Text>}
              <View style={{ flexDirection: "row", gap: 8, marginTop: 8 }}>
                <TextInput value={nouv[c] || ""} onChangeText={(v) => setNouv({ ...nouv, [c]: v })} placeholder={`Une envie pour ${c}`} placeholderTextColor="#94a39d" maxLength={120} style={s.in}
                  returnKeyType="done" onSubmitEditing={() => { const v = (nouv[c] || "").trim(); if (v) { setNouv({ ...nouv, [c]: "" }); ajouter(c, v); } }} />
                <Bouton titre="Ajouter" type="doux" onPress={() => { const v = (nouv[c] || "").trim(); if (v) { setNouv({ ...nouv, [c]: "" }); ajouter(c, v); } }} style={{ minHeight: 44, paddingHorizontal: 12 }} />
              </View>
            </View>
          ))}
          {msg ? <Text style={{ color: msg.includes("✓") ? C.vert : C.rouge, fontWeight: "700", textAlign: "center", marginTop: 6 }}>{msg}</Text> : null}
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1, backgroundColor: C.fond }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 50 }} keyboardShouldPersistTaps="handled">
        <Entete titre="Listes d'envies" sous="Une liste perso à envoyer, ou un tableau commun pour toute la famille." />
        <View style={{ padding: 16 }}>
        <Pressable accessibilityRole="button" onPress={() => router.push("/envies")} style={({ pressed }) => [s.carte, { flexDirection: "row", alignItems: "center", borderColor: C.or, borderWidth: 2 }, pressed && { opacity: 0.8 }]}>
          <Text style={{ fontSize: 28, marginRight: 12 }}>💝</Text>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 17, fontWeight: "900", color: C.encre }}>Ma liste d'envies</Text>
            <Text style={{ color: C.doux, fontSize: 14, marginTop: 2 }}>Ta liste perso, à envoyer à qui t'a tiré au sort.</Text>
          </View>
          <Text style={{ color: C.doux, fontSize: 22 }}>›</Text>
        </Pressable>
        <Text style={[s.lab, { fontSize: 18, marginTop: 12 }]}>Liste de vœux en famille</Text>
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
  titre: { fontSize: 26, fontWeight: "900", color: C.nuit },
  lab: { fontSize: 15, fontWeight: "800", color: C.encre, marginBottom: 8 },
  carte: { backgroundColor: C.blanc, borderRadius: 16, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: C.ligne },
  nom: { fontSize: 18, fontWeight: "900", color: C.encre, marginBottom: 6 },
  ligne: { flexDirection: "row", alignItems: "center", paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: C.ligne },
  in: { flex: 1, minWidth: 0, backgroundColor: C.panneau, borderRadius: 12, paddingHorizontal: 12, minHeight: 44, fontSize: 15, color: C.encre },
});
