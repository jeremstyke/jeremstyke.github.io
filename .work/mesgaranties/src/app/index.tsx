// Accueil : la liste des achats, ce qui arrive à échéance en premier
import { useCallback, useEffect, useMemo, useState } from "react";
import { FlatList, Image, Pressable, Text, TextInput, View } from "react-native";
import { router, Stack, useFocusEffect } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Achat, abonner, dateCourte, droits, lister, prixTexte, resumeStatut, trier } from "../lib/achats";
import { C } from "../lib/theme";
import { Bouton, Puce, s } from "../lib/ui";

export default function Accueil() {
  const [achats, setAchats] = useState<Achat[] | null>(null);
  const [q, setQ] = useState("");
  const bas = useSafeAreaInsets().bottom;
  const charger = useCallback(() => { lister().then((l) => setAchats(trier(l))); }, []);
  useFocusEffect(charger);
  useEffect(() => abonner(charger), [charger]);

  const liste = useMemo(() => {
    const t = q.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    if (!t || !achats) return achats || [];
    return achats.filter((a) => [a.produit, a.marque, a.modele, a.magasin, a.notes].join(" ").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").includes(t));
  }, [achats, q]);

  const nbRetour = achats?.filter((a) => droits(a).statut === "retour").length || 0;
  const nbBientot = achats?.filter((a) => droits(a).statut === "bientot").length || 0;
  const nbGaranti = achats?.filter((a) => droits(a).statut !== "finie").length || 0;

  return (
    <View style={{ flex: 1 }}>
      <Stack.Screen options={{ headerRight: () => (
        <Pressable onPress={() => router.push("/reglages")} hitSlop={12} accessibilityLabel="Réglages">
          <Text style={{ color: C.vert, fontSize: 16, fontWeight: "600" }}>Réglages</Text>
        </Pressable>
      ) }} />
      {achats && achats.length === 0 ? (
        <Vide />
      ) : (
        <FlatList
          data={liste}
          keyExtractor={(a) => a.id}
          contentInsetAdjustmentBehavior="automatic"
          contentContainerStyle={{ padding: 16, paddingBottom: 110 + bas }}
          ListHeaderComponent={achats ? (
            <View>
              <View style={{ flexDirection: "row", gap: 10, marginBottom: 14 }}>
                <Compteur n={nbGaranti} t={nbGaranti > 1 ? "achats garantis" : "achat garanti"} />
                {nbRetour ? <Compteur n={nbRetour} t="retour possible" couleur={C.ambre} /> : null}
                {nbBientot ? <Compteur n={nbBientot} t="bientôt fini" couleur={C.rouge} /> : null}
              </View>
              {achats.length > 4 ? (
                <TextInput value={q} onChangeText={setQ} placeholder="Rechercher un produit, un magasin…" placeholderTextColor={C.gris}
                  style={[s.champ, { marginBottom: 14 }]} clearButtonMode="while-editing" returnKeyType="search" />
              ) : null}
            </View>
          ) : undefined}
          ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
          renderItem={({ item }) => <Ligne a={item} />}
          ListEmptyComponent={q ? <Text style={{ color: C.doux, textAlign: "center", marginTop: 30 }}>Aucun achat ne correspond à « {q} ».</Text> : undefined}
        />
      )}
      <View style={{ position: "absolute", left: 16, right: 16, bottom: 16 + bas }}>
        <Bouton titre="+ Ajouter un achat" onPress={() => router.push("/ajouter")} style={{ shadowColor: "#000", shadowOpacity: 0.15, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } }} />
      </View>
    </View>
  );
}

function Compteur({ n, t, couleur = C.vert }: { n: number; t: string; couleur?: string }) {
  return (
    <View style={[s.carte, { flex: 1, paddingVertical: 12 }]}>
      <Text style={{ fontSize: 24, fontWeight: "800", color: couleur }}>{n}</Text>
      <Text style={{ fontSize: 13, color: C.doux }}>{t}</Text>
    </View>
  );
}

function Ligne({ a }: { a: Achat }) {
  const d = droits(a);
  return (
    <Pressable onPress={() => router.push({ pathname: "/achat/[id]", params: { id: a.id } })} style={({ pressed }) => [s.carte, { flexDirection: "row", gap: 12, alignItems: "center" }, pressed && { opacity: 0.85 }]}>
      {a.photos[0] ? (
        <Image source={{ uri: a.photos[0] }} style={{ width: 52, height: 64, borderRadius: 8, backgroundColor: C.grisClair }} />
      ) : (
        <View style={{ width: 52, height: 64, borderRadius: 8, backgroundColor: C.grisClair, alignItems: "center", justifyContent: "center" }}>
          <Text style={{ fontSize: 22 }}>🧾</Text>
        </View>
      )}
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={{ fontSize: 17, fontWeight: "700", color: C.encre }} numberOfLines={1}>{a.produit}</Text>
        <Text style={{ fontSize: 14, color: C.doux }} numberOfLines={1}>
          {[a.magasin, dateCourte(a.date), prixTexte(a.prix, a.devise)].filter(Boolean).join(" · ")}
        </Text>
        <Puce statut={d.statut} texte={resumeStatut(d)} />
      </View>
    </Pressable>
  );
}

function Vide() {
  return (
    <View style={{ flex: 1, padding: 24, justifyContent: "center" }}>
      <Text style={{ fontSize: 44, marginBottom: 12 }}>🧾</Text>
      <Text style={{ fontSize: 26, fontWeight: "800", color: C.encre, marginBottom: 10 }}>Ne perdez plus jamais une garantie</Text>
      <Text style={{ fontSize: 17, color: C.doux, lineHeight: 25, marginBottom: 8 }}>
        Photographiez le ticket de caisse ou la facture d'un achat. L'app lit le produit, le magasin, la date et le prix, puis calcule vos garanties.
      </Text>
      <Text style={{ fontSize: 17, color: C.doux, lineHeight: 25, marginBottom: 120 }}>
        Elle vous prévient avant la fin du délai de retour et avant la fin de la garantie. En cas de panne, elle rédige la lettre pour le vendeur.
      </Text>
    </View>
  );
}
