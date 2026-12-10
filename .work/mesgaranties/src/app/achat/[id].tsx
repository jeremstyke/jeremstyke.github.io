// Fiche d'un achat : le ticket, les échéances, la panne, le dossier SAV
import { useCallback, useState } from "react";
import { Image, Modal, Pressable, ScrollView, Text, View } from "react-native";
import { router, Stack, useFocusEffect, useLocalSearchParams } from "expo-router";
import { type Achat, CATEGORIES, aujourdhui, dateLongue, droits, jours, lire, prixTexte, resumeStatut, supprimer } from "../../lib/achats";
import { partagerDossier } from "../../lib/dossier";
import { IcoCategorie, IcoDoc, IcoOutil } from "../../lib/icones";
import { effacer } from "../../lib/photos";
import { C } from "../../lib/theme";
import { Barre, Bouton, Pointilles, Puce, Ticket, alerte, s } from "../../lib/ui";

export default function Fiche() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [a, setA] = useState<Achat | null | undefined>(undefined);
  const [zoom, setZoom] = useState<string | null>(null);
  const [pdf, setPdf] = useState(false);
  useFocusEffect(useCallback(() => { lire(id).then(setA); }, [id]));

  if (a === undefined) return null;
  if (a === null) return <View style={{ padding: 24 }}><Text style={{ color: C.pale }}>Cet achat n'existe plus.</Text></View>;
  const d = droits(a);
  const t = aujourdhui();

  const echeance = (titre: string, debut: Date, fin: Date, aide: string, couleur: string) => {
    const n = jours(t, fin);
    const total = Math.max(1, jours(debut, fin));
    const passe = n < 0;
    return (
      <View style={{ paddingVertical: 10 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "baseline", gap: 10 }}>
          <Text style={{ fontSize: 16, fontWeight: "700", color: C.encre, flex: 1 }}>{titre}</Text>
          <Text style={{ fontSize: 15, fontWeight: "800", color: passe ? C.gris : n <= 30 ? C.corailTexte : C.mentheTexte, fontVariant: ["tabular-nums"] }}>
            {passe ? "Terminé" : n === 0 ? "Aujourd'hui" : n + " j restants"}
          </Text>
        </View>
        <View style={{ marginVertical: 8 }}><Barre reste={passe ? 0 : n / total} couleur={passe ? C.gris : couleur} /></View>
        <Text style={{ fontSize: 14, color: C.doux, lineHeight: 20 }}>Jusqu'au {dateLongue(fin)}. {aide}</Text>
      </View>
    );
  };

  function effacerAchat() {
    alerte("Supprimer cet achat ?", a!.produit + " et ses photos seront effacés de votre téléphone. Cette action est définitive.", [
      { text: "Annuler", style: "cancel" },
      { text: "Supprimer", style: "destructive", onPress: async () => { const x = await supprimer(a!.id); if (x) effacer(x.photos); router.back(); } },
    ]);
  }

  return (
    <ScrollView style={{ backgroundColor: C.fond }} contentContainerStyle={{ padding: 16, paddingBottom: 50 }}>
      <Stack.Screen options={{ headerRight: () => (
        <Pressable onPress={() => router.push({ pathname: "/ajouter", params: { id: a.id } })} hitSlop={12} style={{ paddingHorizontal: 6 }}><Text style={{ color: C.menthe, fontSize: 16, fontWeight: "700" }}>Modifier</Text></Pressable>
      ) }} />
      <Ticket>
        <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
          <View style={{ width: 50, height: 50, borderRadius: 14, backgroundColor: C.grisClair, alignItems: "center", justifyContent: "center" }}>
            <IcoCategorie cat={a.categorie} taille={26} couleur={C.encre} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 22, fontWeight: "800", color: C.encre, letterSpacing: -0.3 }}>{a.produit}</Text>
            <Text style={{ fontSize: 14, color: C.doux, marginTop: 2 }}>{[a.marque, a.modele].filter(Boolean).join(" ") || CATEGORIES[a.categorie || "autre"]}</Text>
          </View>
        </View>
        <View style={{ marginTop: 14 }}><Puce statut={d.statut} texte={resumeStatut(d)} /></View>
        <Pointilles />
        <Info k="Acheté le" v={dateLongue(d.achat)} />
        {a.magasin ? <Info k="Chez" v={a.magasin + (a.enLigne ? " (en ligne)" : "")} /> : null}
        {a.prix != null ? <Info k="Prix" v={prixTexte(a.prix, a.devise)} /> : null}
        {a.serie ? <Info k="N° de série" v={a.serie} /> : null}
        <Pointilles />
        {d.finRetour ? echeance("Délai de retour", d.achat, d.finRetour, "14 jours pour renvoyer le produit sans raison, à compter de la réception.", C.ambre) : null}
        {echeance("Garantie légale", d.achat, d.finLegale, "Réparation ou remplacement gratuits par le vendeur.", C.menthe)}
        {d.finCommerciale ? echeance("Garantie du fabricant", d.achat, d.finCommerciale, "Selon les conditions écrites par la marque ou le vendeur.", C.menthe) : null}
        {a.notes ? (<><Pointilles /><Text style={{ fontSize: 15, color: C.encre, lineHeight: 21 }}>{a.notes}</Text></>) : null}
      </Ticket>

      <View style={{ gap: 10, marginTop: 20 }}>
        <Bouton titre="J'ai une panne" icone={<IcoOutil taille={20} couleur={C.fond} />} onPress={() => router.push({ pathname: "/panne/[id]", params: { id: a.id } })} />
        <Bouton titre="Dossier SAV en PDF" type="contour" icone={<IcoDoc taille={20} couleur={C.menthe} />} charge={pdf}
          onPress={async () => { setPdf(true); try { await partagerDossier(a); } catch { alerte("PDF impossible", "Le dossier n'a pas pu être créé. Réessayez."); } setPdf(false); }} />
      </View>

      {a.photos.length ? (
        <>
          <Text style={s.titreSection}>PREUVE D'ACHAT</Text>
          <ScrollView horizontal contentContainerStyle={{ gap: 10 }}>
            {a.photos.map((u) => (
              <Pressable key={u} onPress={() => setZoom(u)} accessibilityLabel="Agrandir la photo">
                <Image source={{ uri: u }} style={{ width: 110, height: 150, borderRadius: 12, backgroundColor: C.fond2 }} />
              </Pressable>
            ))}
          </ScrollView>
        </>
      ) : (
        <View style={[s.carte, { marginTop: 20, borderColor: "rgba(245,165,36,0.4)" }]}>
          <Text style={{ color: C.ambre, fontSize: 15, lineHeight: 21, fontWeight: "600" }}>Pas de photo du ticket</Text>
          <Text style={{ color: C.pale, fontSize: 14, lineHeight: 20, marginTop: 4 }}>Sans preuve d'achat, le vendeur peut refuser la garantie. Ajoutez-en une avec « Modifier ».</Text>
        </View>
      )}

      <Bouton titre="Supprimer cet achat" type="lien" onPress={effacerAchat} style={{ marginTop: 26 }} />

      <Modal visible={!!zoom} transparent animationType="fade" onRequestClose={() => setZoom(null)}>
        <Pressable onPress={() => setZoom(null)} style={{ flex: 1, backgroundColor: "rgba(5,10,18,0.95)", justifyContent: "center" }} accessibilityLabel="Fermer">
          {zoom ? <Image source={{ uri: zoom }} style={{ width: "100%", height: "85%" }} resizeMode="contain" /> : null}
          <Text style={{ color: C.pale, textAlign: "center", marginTop: 12 }}>Touchez pour fermer</Text>
        </Pressable>
      </Modal>
    </ScrollView>
  );
}

function Info({ k, v }: { k: string; v: string }) {
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 12, paddingVertical: 4 }}>
      <Text style={{ fontSize: 15, color: C.doux }}>{k}</Text>
      <Text style={{ fontSize: 15, color: C.encre, fontWeight: "700", flexShrink: 1, textAlign: "right" }}>{v}</Text>
    </View>
  );
}
