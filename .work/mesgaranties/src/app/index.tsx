// Accueil : la valeur protégée, puis les achats comme des tickets, ce qui arrive à échéance en premier
import { useCallback, useEffect, useMemo, useState } from "react";
import { FlatList, Image, Pressable, Text, TextInput, View } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { type Achat, abonner, dateCourte, droits, lister, partRestante, prixTexte, resumeStatut, trier, valeurProtegee } from "../lib/achats";
import { IcoAppareil, IcoBouclier, IcoCategorie, IcoCloche, IcoEtincelle, IcoLoupe, IcoReglages } from "../lib/icones";
import { C } from "../lib/theme";
import { Barre, Bouton, Puce, Ticket, couleurStatut, s } from "../lib/ui";

export default function Accueil() {
  const [achats, setAchats] = useState<Achat[] | null>(null);
  const [q, setQ] = useState("");
  const { top, bottom } = useSafeAreaInsets();
  const charger = useCallback(() => { lister().then((l) => setAchats(trier(l))); }, []);
  useFocusEffect(charger);
  useEffect(() => abonner(charger), [charger]);

  const liste = useMemo(() => {
    const norm = (x: string) => x.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    const t = norm(q.trim());
    if (!t || !achats) return achats || [];
    return achats.filter((a) => norm([a.produit, a.marque, a.modele, a.magasin, a.notes].join(" ")).includes(t));
  }, [achats, q]);

  const vide = achats !== null && achats.length === 0;
  const valeur = achats ? valeurProtegee(achats) : 0;
  const nbRetour = achats?.filter((a) => droits(a).statut === "retour").length || 0;
  const nbBientot = achats?.filter((a) => droits(a).statut === "bientot").length || 0;
  const nbGaranti = achats?.filter((a) => droits(a).statut !== "finie").length || 0;

  const entete = (
    <View style={{ paddingTop: top + 10 }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: vide ? 0 : 22 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <IcoBouclier taille={26} couleur={C.menthe} epais={2.2} />
          <Text style={{ fontSize: 22, fontWeight: "800", color: C.blanc, letterSpacing: -0.3 }}>Mes garanties</Text>
        </View>
        <Pressable onPress={() => router.push("/reglages")} hitSlop={12} accessibilityLabel="Réglages"
          style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: C.fond2, alignItems: "center", justifyContent: "center" }}>
          <IcoReglages taille={22} couleur={C.pale} />
        </Pressable>
      </View>
      {achats && !vide ? (
        <View>
          <Text style={{ fontSize: 15, color: C.pale, fontWeight: "600" }}>Achats encore garantis</Text>
          <Text style={{ fontSize: 44, fontWeight: "800", color: C.blanc, letterSpacing: -1, marginTop: 2 }}>{prixTexte(valeur) || "0 €"}</Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 10, marginBottom: 22 }}>
            <Pastille couleur={C.menthe} texte={nbGaranti + " garanti" + (nbGaranti > 1 ? "s" : "")} />
            {nbRetour ? <Pastille couleur={C.ambre} texte={nbRetour + " retour possible"} /> : null}
            {nbBientot ? <Pastille couleur={C.corail} texte={nbBientot + " bientôt fini" + (nbBientot > 1 ? "s" : "")} /> : null}
          </View>
          {achats.length > 4 ? (
            <View style={{ flexDirection: "row", alignItems: "center", backgroundColor: C.fond2, borderRadius: 14, paddingHorizontal: 12, marginBottom: 16, borderWidth: 1, borderColor: C.bord }}>
              <IcoLoupe taille={19} couleur={C.pale} />
              <TextInput value={q} onChangeText={setQ} placeholder="Rechercher un produit, un magasin" placeholderTextColor="#6F7D92"
                style={{ flex: 1, fontSize: 16, color: C.blanc, paddingVertical: 12, paddingHorizontal: 10 }} clearButtonMode="while-editing" returnKeyType="search" />
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: C.fond }}>
      {vide ? (
        <View style={{ flex: 1, paddingHorizontal: 20 }}>{entete}<Vide /></View>
      ) : (
        <FlatList
          data={liste}
          keyExtractor={(a) => a.id}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 120 + bottom }}
          ListHeaderComponent={<View style={{ paddingHorizontal: 4 }}>{entete}</View>}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          renderItem={({ item }) => <Ligne a={item} />}
          ListEmptyComponent={q ? <Text style={{ color: C.pale, textAlign: "center", marginTop: 30 }}>Aucun achat ne correspond à « {q} ».</Text> : undefined}
        />
      )}
      <View style={{ position: "absolute", left: 16, right: 16, bottom: 14 + bottom }}>
        <Bouton titre="Ajouter un ticket" icone={<IcoAppareil taille={22} couleur={C.fond} epais={2.2} />} onPress={() => router.push("/ajouter")}
          style={{ shadowColor: C.menthe, shadowOpacity: 0.35, shadowRadius: 16, shadowOffset: { width: 0, height: 6 } }} />
      </View>
    </View>
  );
}

function Pastille({ couleur, texte }: { couleur: string; texte: string }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 7, backgroundColor: C.fond2, borderRadius: 999, paddingHorizontal: 11, paddingVertical: 6 }}>
      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: couleur }} />
      <Text style={{ color: C.blanc, fontSize: 14, fontWeight: "600" }}>{texte}</Text>
    </View>
  );
}

function Ligne({ a }: { a: Achat }) {
  const d = droits(a);
  const coul = couleurStatut(d.statut);
  return (
    <Pressable onPress={() => router.push({ pathname: "/achat/[id]", params: { id: a.id } })} style={({ pressed }) => pressed && { opacity: 0.9, transform: [{ scale: 0.995 }] }}>
      <Ticket>
        <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
          {a.photos[0] ? (
            <Image source={{ uri: a.photos[0] }} style={{ width: 46, height: 46, borderRadius: 12, backgroundColor: C.grisClair }} />
          ) : (
            <View style={{ width: 46, height: 46, borderRadius: 12, backgroundColor: C.grisClair, alignItems: "center", justifyContent: "center" }}>
              <IcoCategorie cat={a.categorie} couleur={C.encre} />
            </View>
          )}
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 17, fontWeight: "800", color: C.encre }} numberOfLines={1}>{a.produit}</Text>
            <Text style={{ fontSize: 14, color: C.doux, marginTop: 2 }} numberOfLines={1}>{[a.magasin, dateCourte(a.date)].filter(Boolean).join(" · ")}</Text>
          </View>
          {a.prix != null ? <Text style={{ fontSize: 16, fontWeight: "800", color: C.encre, fontVariant: ["tabular-nums"] }}>{prixTexte(a.prix, a.devise)}</Text> : null}
        </View>
        <View style={{ marginTop: 14, gap: 8 }}>
          <Barre reste={d.statut === "finie" ? 0 : partRestante(d)} couleur={coul} />
          <Puce statut={d.statut} texte={resumeStatut(d)} />
        </View>
      </Ticket>
    </Pressable>
  );
}

// Écran d'accueil vide : une illustration et les trois étapes
function Vide() {
  return (
    <View style={{ flex: 1, justifyContent: "center", paddingBottom: 90 }}>
      <View style={{ alignItems: "center", marginBottom: 26 }}>
        <Svg width={170} height={150} viewBox="0 0 170 150">
          <Rect x="38" y="20" width="84" height="112" rx="6" fill="#22385A" transform="rotate(-8 80 76)" />
          <Path d="M50 14h70v116l-7-5-7 5-7-5-7 5-7-5-7 5-7-5-7 5-7-5-7 5V14z" fill={C.papier} />
          <Rect x="60" y="30" width="38" height="6" rx="3" fill="#D9D3C5" />
          <Rect x="60" y="46" width="50" height="4" rx="2" fill="#E6E1D6" />
          <Rect x="60" y="58" width="44" height="4" rx="2" fill="#E6E1D6" />
          <Rect x="60" y="70" width="50" height="4" rx="2" fill="#E6E1D6" />
          <Rect x="60" y="88" width="24" height="6" rx="3" fill="#D9D3C5" />
          <Circle cx="122" cy="102" r="28" fill={C.menthe} />
          <Path d="M122 84l13 5.5v9c0 9-5.5 15.5-13 18.5-7.5-3-13-9.5-13-18.5v-9L122 84z" fill={C.fond} />
          <Path d="M115.5 100.5l4.5 4.5 8.5-8.5" stroke={C.menthe} strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </Svg>
      </View>
      <Text style={{ fontSize: 30, fontWeight: "800", color: C.blanc, textAlign: "center", letterSpacing: -0.5, lineHeight: 36 }}>Ne perdez plus{"\n"}jamais une garantie</Text>
      <View style={{ gap: 14, marginTop: 26 }}>
        <Etape icone={<IcoAppareil taille={22} couleur={C.menthe} />} titre="Photographiez le ticket" texte="Ou la facture, ou la confirmation de commande." />
        <Etape icone={<IcoEtincelle taille={22} couleur={C.menthe} />} titre="L'IA remplit tout" texte="Produit, magasin, date, prix et durée de garantie." />
        <Etape icone={<IcoCloche taille={22} couleur={C.menthe} />} titre="On vous prévient à temps" texte="Avant la fin du délai de retour et de la garantie." />
      </View>
    </View>
  );
}

function Etape({ icone, titre, texte }: { icone: React.ReactNode; titre: string; texte: string }) {
  return (
    <View style={[s.carte, { flexDirection: "row", alignItems: "center", gap: 14, paddingVertical: 14 }]}>
      <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: "rgba(47,208,140,0.12)", alignItems: "center", justifyContent: "center" }}>{icone}</View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 16, fontWeight: "700", color: C.blanc }}>{titre}</Text>
        <Text style={{ fontSize: 14, color: C.pale, marginTop: 2 }}>{texte}</Text>
      </View>
    </View>
  );
}
