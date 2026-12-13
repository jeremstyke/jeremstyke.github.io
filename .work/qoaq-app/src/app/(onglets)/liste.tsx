// Ma liste de souhaits : une liste de cadeaux à partager avec un lien (gardée sur le site, la clé de modification reste sur le téléphone).
import * as Clipboard from "expo-clipboard";
import { useEffect, useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, Share, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { lienListe, listeCreer, listeMaj } from "../../lib/api";
import { garderListe, MaListe, maListe } from "../../lib/stock";
import { C } from "../../lib/theme";
import { Bouton, Carte, Champ, Etiquette } from "../../lib/ui";

export default function Liste() {
  const h = useSafeAreaInsets().top;
  const [l, setL] = useState<MaListe | null>(null);
  const [prenom, setPrenom] = useState("");
  const [items, setItems] = useState<string[]>([]);
  const [nouveau, setNouveau] = useState("");
  const [etat, setEtat] = useState("");
  const [encours, setEncours] = useState(false);

  useEffect(() => { maListe().then((x) => { if (x) { setL(x); setPrenom(x.prenom); setItems(x.items); } }); }, []);

  async function enregistrer(lst = items) {
    setEncours(true); setEtat("");
    try {
      const titre = prenom.trim() ? `La liste de ${prenom.trim()}` : "Ma liste de souhaits";
      if (l) {
        const j = await listeMaj(l.id, l.cle, prenom.trim(), titre, lst);
        if (!j.ok) return setEtat("Ça n'a pas marché, réessaie.");
        const n = { ...l, prenom: prenom.trim(), titre, items: lst }; setL(n); await garderListe(n);
      } else {
        const j = await listeCreer(prenom.trim(), titre, lst);
        if (!j.id) return setEtat(j._s === 429 ? "Trop de listes créées depuis ta connexion. Réessaie dans une heure." : "Ça n'a pas marché, réessaie.");
        const n = { id: j.id, cle: j.cle, prenom: prenom.trim(), titre, items: lst }; setL(n); await garderListe(n);
      }
      setEtat("Enregistré ✓");
    } catch { setEtat("Pas de connexion. Vérifie ton réseau et réessaie."); }
    finally { setEncours(false); }
  }
  const ajouter = () => { const v = nouveau.trim(); if (!v) return; const n = [...items, v].slice(0, 30); setItems(n); setNouveau(""); };
  const partager = () => l && Share.share({ message: `${l.titre} : ${lienListe(l.id)}` });

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingTop: h + 12, paddingBottom: 50 }} keyboardShouldPersistTaps="handled">
        <Text style={{ fontSize: 26, fontWeight: "900", color: C.nuit, marginBottom: 4 }}>Ma liste de souhaits 📝</Text>
        <Text style={{ color: C.doux, fontSize: 15, lineHeight: 21, marginBottom: 14 }}>Note ce qui te ferait plaisir et partage le lien : ta famille et tes amis sauront quoi t'offrir.</Text>
        <Carte>
          <Etiquette>Ton prénom</Etiquette>
          <Champ value={prenom} onChangeText={setPrenom} placeholder="Par exemple : Camille" maxLength={40} />
          <Etiquette>Tes envies</Etiquette>
          {items.map((it, k) => (
            <View key={k} style={{ flexDirection: "row", alignItems: "center", backgroundColor: C.panneau, borderRadius: 12, padding: 12, marginBottom: 8 }}>
              <Text style={{ flex: 1, fontSize: 15, color: C.encre }}>🎁 {it}</Text>
              <Pressable accessibilityLabel={`Retirer ${it}`} onPress={() => setItems(items.filter((_, x) => x !== k))}><Text style={{ color: C.rouge, fontWeight: "800", fontSize: 18 }}>×</Text></Pressable>
            </View>
          ))}
          <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 8 }}>
            <Champ value={nouveau} onChangeText={setNouveau} placeholder="Par exemple : un livre de cuisine" maxLength={120} style={{ flex: 1 }} onSubmitEditing={ajouter} returnKeyType="done" />
            <Bouton titre="Ajouter" type="doux" onPress={ajouter} style={{ minHeight: 48, paddingHorizontal: 12 }} />
          </View>
          {encours ? <ActivityIndicator color={C.vert} style={{ marginVertical: 12 }} /> : <Bouton titre={l ? "Enregistrer" : "Créer ma liste"} onPress={() => enregistrer()} desactive={!items.length} />}
          {etat ? <Text style={{ color: etat.includes("✓") ? C.vert : C.rouge, fontWeight: "700", marginTop: 10 }}>{etat}</Text> : null}
        </Carte>
        {l ? (
          <Carte>
            <Text style={{ fontSize: 17, fontWeight: "800", color: C.encre, marginBottom: 8 }}>Partager ma liste</Text>
            <Text style={{ fontSize: 15, color: C.doux, lineHeight: 21, marginBottom: 12 }}>Ceux qui ont le lien voient ta liste. Toi seul peux la modifier, depuis ce téléphone.</Text>
            <Bouton titre="Envoyer le lien" onPress={partager} />
            <Bouton titre="Copier le lien" type="doux" style={{ marginTop: 10 }} onPress={() => Clipboard.setStringAsync(lienListe(l.id)).then(() => setEtat("Lien copié ✓"))} />
          </Carte>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
