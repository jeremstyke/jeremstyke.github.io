// Qui apporte quoi : un tableau partagé pour le repas (entrée, plat, dessert, boissons...). Chacun choisit ce qu'il apporte depuis le lien.
import * as Clipboard from "expo-clipboard";
import * as Linking from "expo-linking";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, Share, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { lienRepas, repasCase, repasCreer } from "../../lib/api";
import { garderRepas, Repas, repas } from "../../lib/stock";
import { C } from "../../lib/theme";
import { Bouton, Carte, Champ, Etiquette, Puce } from "../../lib/ui";

// Les mêmes modèles que sur le site
const MODELES: Record<string, { n: string; t: string; c: [string, string[]][] }> = {
  noel: { n: "🎄 Noël", t: "Repas de Noël en famille", c: [["Apéritif", ["Biscuits apéro", "Toasts et tartinades"]], ["Entrée", ["Foie gras", "Saumon fumé"]], ["Plat", ["Plat principal", "Accompagnement"]], ["Fromage", ["Plateau de fromages"]], ["Dessert", ["Bûche de Noël", "Chocolats"]], ["Boissons", ["Champagne", "Vin rouge", "Vin blanc", "Jus de fruits et sodas"]], ["Pain et divers", ["Pain", "Glaçons", "Serviettes de table"]]] },
  nouvelan: { n: "🥂 Nouvel An", t: "Réveillon du Nouvel An", c: [["Apéritif", ["Biscuits apéro", "Verrines", "Chips"]], ["Plat", ["Plat principal", "Accompagnement"]], ["Dessert", ["Dessert", "Mignardises"]], ["Boissons", ["Champagne pour minuit", "Vin", "Softs"]], ["Fête", ["Cotillons", "Musique", "Glaçons", "Gobelets"]]] },
  anniv: { n: "🎂 Anniversaire", t: "Anniversaire", c: [["Salé", ["Chips", "Pizzas ou quiches", "Crudités"]], ["Sucré", ["Gâteau d'anniversaire", "Bonbons"]], ["Boissons", ["Jus de fruits", "Sodas", "Eau"]], ["Fête", ["Bougies", "Assiettes et gobelets", "Décoration"]]] },
  pique: { n: "🧺 Pique-nique", t: "Pique-nique entre amis", c: [["Salé", ["Sandwichs", "Salade composée", "Chips"]], ["Barbecue", ["Saucisses", "Brochettes", "Charbon"]], ["Sucré", ["Dessert", "Fruits"]], ["Boissons", ["Eau", "Boissons fraîches"]], ["Matériel", ["Nappe", "Glacière", "Gobelets", "Sacs poubelle"]]] },
  auberge: { n: "🥘 Auberge espagnole", t: "Auberge espagnole", c: [["Salé", ["Plat salé", "Plat salé", "Salade"]], ["Sucré", ["Dessert", "Dessert"]], ["Boissons", ["Boissons", "Boissons"]], ["Divers", ["Pain", "Vaisselle jetable"]]] },
  vide: { n: "📋 Vide", t: "Notre repas", c: [["Entrée", []], ["Plat", []], ["Dessert", []], ["Boissons", []]] },
};

export default function RepasEcran() {
  const h = useSafeAreaInsets().top;
  const [m, setM] = useState("noel");
  const [titre, setTitre] = useState(MODELES.noel.t);
  const [mes, setMes] = useState<Repas[]>([]);
  const [erreur, setErreur] = useState("");
  const [encours, setEncours] = useState(false);
  const [copie, setCopie] = useState("");
  useFocusEffect(useCallback(() => { repas().then(setMes); }, []));

  const choisir = (k: string) => { setM(k); setTitre(MODELES[k].t); };

  async function creer() {
    setErreur(""); setEncours(true);
    try {
      const mod = MODELES[m];
      const items = mod.c.flatMap(([cat, l]) => l.map((label) => ({ cat, label })));
      const t = titre.trim() || mod.t;
      const j = await repasCreer(t, "", items);
      if (!j.ok || !j.liste?.id) return setErreur(j._s === 429 ? "Trop de tableaux créés depuis ta connexion. Réessaie dans une heure." : "La création n'a pas marché. Réessaie.");
      const id: string = j.liste.id;
      if (!items.length) for (const [cat] of mod.c) await repasCase(id, cat);
      await garderRepas({ id, titre: t, ts: Date.now() });
      setMes(await repas());
      Share.share({ message: `${t} : choisis ce que tu apportes ici ${lienRepas(id)}` });
    } catch { setErreur("Pas de connexion. Vérifie ton réseau et réessaie."); }
    finally { setEncours(false); }
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingTop: h + 12, paddingBottom: 50 }} keyboardShouldPersistTaps="handled">
        <Text style={{ fontSize: 26, fontWeight: "900", color: C.nuit, marginBottom: 4 }}>Qui apporte quoi ? 🍽️</Text>
        <Text style={{ color: C.doux, fontSize: 15, lineHeight: 21, marginBottom: 14 }}>Crée le tableau du repas et partage le lien : chacun note ce qu'il apporte, et tout le monde voit la liste à jour. Pas de doublons, pas d'oubli.</Text>
        <Carte>
          <Etiquette>Le repas</Etiquette>
          <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
            {Object.entries(MODELES).map(([k, v]) => <Puce key={k} titre={v.n} actif={m === k} onPress={() => choisir(k)} />)}
          </View>
          <Etiquette>Nom du tableau</Etiquette>
          <Champ value={titre} onChangeText={setTitre} maxLength={80} />
          {erreur ? <Text style={{ color: C.rouge, fontWeight: "700", marginBottom: 10 }}>{erreur}</Text> : null}
          {encours ? <ActivityIndicator color={C.vert} style={{ marginVertical: 12 }} /> : <Bouton titre="Créer et partager le tableau" onPress={creer} />}
        </Carte>

        {mes.length ? <Text style={{ fontSize: 20, fontWeight: "900", color: C.encre, marginBottom: 10 }}>Mes tableaux</Text> : null}
        {mes.map((r) => (
          <Carte key={r.id}>
            <Text style={{ fontSize: 16, fontWeight: "800", color: C.encre, marginBottom: 10 }}>{r.titre}</Text>
            <View style={{ flexDirection: "row", gap: 8 }}>
              <Bouton titre="Ouvrir" style={{ flex: 1 }} onPress={() => Linking.openURL(lienRepas(r.id))} />
              <Bouton titre="Partager" type="doux" style={{ flex: 1 }} onPress={() => Share.share({ message: `${r.titre} : choisis ce que tu apportes ici ${lienRepas(r.id)}` })} />
            </View>
            <Pressable onPress={() => Clipboard.setStringAsync(lienRepas(r.id)).then(() => setCopie(r.id))} style={{ marginTop: 10 }}>
              <Text style={{ color: C.vert, fontWeight: "700" }}>{copie === r.id ? "Lien copié ✓" : "Copier le lien"}</Text>
            </Pressable>
          </Carte>
        ))}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
