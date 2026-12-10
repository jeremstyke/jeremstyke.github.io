// Fiche d'un achat : droits, dates, photos, panne, dossier SAV
import { useCallback, useState } from "react";
import { Image, Modal, Pressable, ScrollView, Text, View } from "react-native";
import { router, Stack, useFocusEffect, useLocalSearchParams } from "expo-router";
import { type Achat, CATEGORIES, aujourdhui, dateLongue, droits, jours, lire, prixTexte, resumeStatut, supprimer } from "../../lib/achats";
import { partagerDossier } from "../../lib/dossier";
import { effacer } from "../../lib/photos";
import { C } from "../../lib/theme";
import { Bouton, Puce, s, alerte } from "../../lib/ui";

export default function Fiche() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [a, setA] = useState<Achat | null | undefined>(undefined);
  const [zoom, setZoom] = useState<string | null>(null);
  const [pdf, setPdf] = useState(false);
  useFocusEffect(useCallback(() => { lire(id).then(setA); }, [id]));

  if (a === undefined) return null;
  if (a === null) return <View style={{ padding: 24 }}><Text style={{ color: C.doux }}>Cet achat n'existe plus.</Text></View>;
  const d = droits(a);
  const t = aujourdhui();

  const ligneDate = (titre: string, fin: Date, aide: string) => {
    const n = jours(t, fin);
    const passe = n < 0;
    return (
      <View style={{ paddingVertical: 12, borderTopWidth: 1, borderTopColor: C.trait }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 10 }}>
          <Text style={{ fontSize: 16, fontWeight: "600", color: C.encre, flex: 1 }}>{titre}</Text>
          <Text style={{ fontSize: 15, fontWeight: "700", color: passe ? C.gris : n <= 30 ? C.rouge : C.vert }}>{passe ? "Terminé" : n === 0 ? "Aujourd'hui" : "J-" + n}</Text>
        </View>
        <Text style={{ fontSize: 14, color: C.doux, marginTop: 2 }}>{(passe ? "Jusqu'au " : "Jusqu'au ") + dateLongue(fin)}. {aide}</Text>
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
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 50 }}>
      <Stack.Screen options={{ headerRight: () => (
        <Pressable onPress={() => router.push({ pathname: "/ajouter", params: { id: a.id } })} hitSlop={12}><Text style={{ color: C.vert, fontSize: 16, fontWeight: "600" }}>Modifier</Text></Pressable>
      ) }} />
      <Text style={{ fontSize: 28, fontWeight: "800", color: C.encre }}>{a.produit}</Text>
      <Text style={{ fontSize: 15, color: C.doux, marginTop: 4, marginBottom: 10 }}>
        {[a.marque, a.modele].filter(Boolean).join(" ") || CATEGORIES[a.categorie || "autre"]}
      </Text>
      <Puce statut={d.statut} texte={resumeStatut(d)} />

      <View style={[s.carte, { marginTop: 16, paddingVertical: 4 }]}>
        <View style={{ paddingVertical: 12 }}>
          <Text style={{ fontSize: 16, fontWeight: "600", color: C.encre }}>Acheté le {dateLongue(d.achat)}</Text>
          <Text style={{ fontSize: 14, color: C.doux, marginTop: 2 }}>{[a.magasin, prixTexte(a.prix, a.devise), a.enLigne ? "en ligne" : "en magasin"].filter(Boolean).join(" · ")}</Text>
        </View>
        {d.finRetour ? ligneDate("Délai de retour", d.finRetour, "14 jours pour renvoyer le produit sans raison, à compter de la réception.") : null}
        {ligneDate("Garantie légale", d.finLegale, "Réparation ou remplacement gratuits si le produit tombe en panne ou ne marche pas comme prévu.")}
        {d.finCommerciale ? ligneDate("Garantie du fabricant", d.finCommerciale, "Selon les conditions écrites par le fabricant ou le vendeur.") : null}
      </View>

      <View style={{ gap: 10, marginTop: 16 }}>
        <Bouton titre="J'ai une panne" onPress={() => router.push({ pathname: "/panne/[id]", params: { id: a.id } })} />
        <Bouton titre="Préparer le dossier SAV (PDF)" type="contour" charge={pdf}
          onPress={async () => { setPdf(true); try { await partagerDossier(a); } catch { alerte("PDF impossible", "Le dossier n'a pas pu être créé. Réessayez."); } setPdf(false); }} />
      </View>

      {a.photos.length ? (
        <>
          <Text style={s.titreSection}>PREUVE D'ACHAT</Text>
          <ScrollView horizontal contentContainerStyle={{ gap: 10 }}>
            {a.photos.map((u) => (
              <Pressable key={u} onPress={() => setZoom(u)} accessibilityLabel="Agrandir la photo">
                <Image source={{ uri: u }} style={{ width: 110, height: 150, borderRadius: 10, backgroundColor: C.grisClair }} />
              </Pressable>
            ))}
          </ScrollView>
        </>
      ) : (
        <View style={[s.carte, { marginTop: 22, backgroundColor: C.ambreClair, borderColor: C.ambreClair }]}>
          <Text style={{ color: C.ambre, fontSize: 15, lineHeight: 21 }}>Pas de photo du ticket. Sans preuve d'achat, le vendeur peut refuser la garantie : ajoutez-en une avec « Modifier ».</Text>
        </View>
      )}

      {a.serie || a.notes ? (
        <>
          <Text style={s.titreSection}>INFOS</Text>
          <View style={s.carte}>
            {a.serie ? <Text style={{ fontSize: 15, color: C.encre, marginBottom: a.notes ? 8 : 0 }}>N° de série : <Text style={{ fontWeight: "700" }}>{a.serie}</Text></Text> : null}
            {a.notes ? <Text style={{ fontSize: 15, color: C.encre, lineHeight: 21 }}>{a.notes}</Text> : null}
          </View>
        </>
      ) : null}

      <Bouton titre="Supprimer cet achat" type="danger" onPress={effacerAchat} style={{ marginTop: 26 }} />

      <Modal visible={!!zoom} transparent animationType="fade" onRequestClose={() => setZoom(null)}>
        <Pressable onPress={() => setZoom(null)} style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.92)", justifyContent: "center" }} accessibilityLabel="Fermer">
          {zoom ? <Image source={{ uri: zoom }} style={{ width: "100%", height: "85%" }} resizeMode="contain" /> : null}
          <Text style={{ color: "#fff", textAlign: "center", marginTop: 12 }}>Touchez pour fermer</Text>
        </Pressable>
      </Modal>
    </ScrollView>
  );
}
