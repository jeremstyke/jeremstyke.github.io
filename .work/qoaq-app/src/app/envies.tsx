// Ma liste d'envies : une liste perso à partager par un lien (même liste que qui-offre-a-qui.fr/liste-de-noel-en-ligne/).
// 18 déc 2026 (Jeremy) : remise dans l'appli, à côté de la liste de vœux en famille.
import * as Clipboard from "expo-clipboard";
import { useEffect, useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, Share, StyleSheet, Text, TextInput, View } from "react-native";
import { lienListe, listeCreer, listeMaj, messageErreur } from "../lib/api";
import { garderListe, maListe, MaListe } from "../lib/stock";
import { C } from "../lib/theme";
import { Bouton, Champ } from "../lib/ui";

export default function Envies() {
  const [liste, setListe] = useState<MaListe | null>(null);
  const [prenom, setPrenom] = useState("");
  const [items, setItems] = useState<string[]>([]);
  const [nouv, setNouv] = useState("");
  const [encours, setEncours] = useState(false);
  const [msg, setMsg] = useState("");
  const [copie, setCopie] = useState(false);

  useEffect(() => {
    maListe().then((l) => { if (l) { setListe(l); setPrenom(l.prenom); setItems(l.items); } });
  }, []);

  function ajouter() {
    const v = nouv.trim();
    if (!v) return;
    setItems([...items, v].slice(0, 40)); setNouv(""); setMsg("");
  }

  async function enregistrer() {
    if (!items.length) { setMsg("Écris au moins une envie."); return; }
    setEncours(true); setMsg("");
    try {
      const titre = prenom.trim() ? `Les envies de ${prenom.trim()}` : "Ma liste d'envies";
      const j = liste ? await listeMaj(liste.id, liste.cle, prenom.trim(), titre, items) : await listeCreer(prenom.trim(), titre, items);
      if (!j.ok) { setMsg(messageErreur(j)); return; }
      const l: MaListe = { id: liste ? liste.id : j.id, cle: liste ? liste.cle : j.cle, prenom: prenom.trim(), titre, items };
      await garderListe(l); setListe(l);
      setMsg(liste ? "C'est enregistré. La personne qui a ton lien voit la nouvelle liste." : "Ta liste est prête : envoie-la à la personne qui t'a tiré au sort.");
    } catch { setMsg("Pas de connexion. Vérifie ton réseau et réessaie."); }
    finally { setEncours(false); }
  }

  const envoyer = () => liste && Share.share({ message: `Voici ma liste d'envies 🎁 ${lienListe(liste.id)}` });
  const copier = async () => { if (!liste) return; await Clipboard.setStringAsync(lienListe(liste.id)); setCopie(true); setTimeout(() => setCopie(false), 2000); };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1, backgroundColor: C.fond }}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 50 }} keyboardShouldPersistTaps="handled">
        <View style={s.carte}>
          <Text style={s.lab}>Ton prénom</Text>
          <Champ value={prenom} onChangeText={setPrenom} placeholder="Par exemple : Camille" maxLength={40} />
          <Text style={s.lab}>Tes envies</Text>
          {items.map((it, k) => (
            <View key={k} style={s.ligne}>
              <Text style={{ flex: 1, fontSize: 16, color: C.encre }}>{it}</Text>
              <Pressable accessibilityRole="button" accessibilityLabel={`Retirer ${it}`} hitSlop={10} onPress={() => setItems(items.filter((_, i) => i !== k))}>
                <Text style={{ color: C.rouge, fontSize: 20, fontWeight: "800" }}>×</Text>
              </Pressable>
            </View>
          ))}
          <View style={{ flexDirection: "row", gap: 8, marginTop: 8 }}>
            <TextInput value={nouv} onChangeText={setNouv} onSubmitEditing={ajouter} returnKeyType="done" placeholder="Une envie (livre, plaid, jeu...)" placeholderTextColor="#94a39d" maxLength={120} style={s.champ} />
            <Pressable accessibilityRole="button" onPress={ajouter} style={s.ajout}><Text style={{ color: C.vert, fontWeight: "800", fontSize: 15 }}>Ajouter</Text></Pressable>
          </View>
          <View style={{ height: 14 }} />
          {encours ? <ActivityIndicator color={C.vert} style={{ marginVertical: 10 }} /> : <Bouton titre={liste ? "Enregistrer ma liste" : "Créer ma liste"} onPress={enregistrer} />}
          {msg ? <Text style={{ color: msg.startsWith("C'est") || msg.startsWith("Ta liste") ? C.vert : C.rouge, fontWeight: "700", marginTop: 10 }}>{msg}</Text> : null}
        </View>
        {liste ? (
          <View style={[s.carte, { marginTop: 12 }]}>
            <Text style={s.lab}>Envoyer ma liste</Text>
            <Text style={{ color: C.doux, fontSize: 14, lineHeight: 20, marginBottom: 10 }}>Envoie le lien à la personne qui t'a tiré au sort : elle verra tes envies et saura quoi t'offrir.</Text>
            <Bouton titre="Envoyer le lien" onPress={envoyer} />
            <Bouton titre={copie ? "Lien copié ✓" : "Copier le lien"} type="doux" onPress={copier} style={{ marginTop: 8 }} />
          </View>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  carte: { backgroundColor: C.blanc, borderRadius: 20, padding: 18, borderWidth: 1, borderColor: C.ligne },
  lab: { fontSize: 17, fontWeight: "800", color: C.encre, marginTop: 6, marginBottom: 8 },
  ligne: { flexDirection: "row", alignItems: "center", paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.ligne },
  champ: { flex: 1, backgroundColor: C.panneau, borderRadius: 12, paddingHorizontal: 12, height: 48, fontSize: 16, color: C.encre },
  ajout: { justifyContent: "center", paddingHorizontal: 14, borderRadius: 12, backgroundColor: C.panneau },
});
