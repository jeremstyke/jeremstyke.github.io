// Ajouter un souvenir au livre de bébé : photo du jour ou grande première (2 janv. 2027).
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Alert, Image, Linking, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useBebe } from "../composants/bebes";
import { Bouton, Champ, Puce, T, vibrer } from "../composants/ui";
import { nouvellePhoto, supprimerPhoto } from "../lib/photos";
import { interstitiel } from "../lib/pub";
import { PREMIERES } from "../lib/souvenirs";
import { ajouter, liste, supprimer, useStore } from "../lib/store";
import { debutJour } from "../lib/calc";
import { C } from "../lib/theme";
import { peutProposer, plusTard } from "../lib/compte";

export default function Souvenir() {
  const ins = useSafeAreaInsets();
  const q = useLocalSearchParams<{ premiere?: string; notif?: string }>();
  const bb = useBebe();
  const events = useStore((e) => e.events);
  const bebeActif = useStore((e) => e.bebeActif);
  const faites = useMemo(() => new Set(liste(events, bebeActif).filter((e) => e.kind === "souvenir" && e.data?.premiere).map((e) => e.data.premiere)), [events, bebeActif]);
  const [premiere, setPremiere] = useState<string | undefined>(q.premiere);
  // 2 janv. 2027 (Jeremy : « la photo du jour, on doit mettre qu'une seule photo ») : une seule photo du jour par bébé ; en ajouter une autre la remplace
  const dejaJour = useMemo(() => { const d = debutJour(new Date()); return liste(events, bebeActif).find((e) => e.kind === "souvenir" && e.data?.photo && !e.data?.premiere && new Date(e.t) >= d); }, [events, bebeActif]);
  const [legende, setLegende] = useState("");
  const [photo, setPhoto] = useState<{ id: string; local: string } | null>(null);
  const [envoi, setEnvoi] = useState(false);
  // Ouverture depuis la notification « photo du jour » : un plein écran possible (limité à 1 par heure, jamais la nuit)
  useEffect(() => { if (q.notif) interstitiel(); }, []);

  const choisir = async (src: "camera" | "galerie") => {
    vibrer(); setEnvoi(true);
    try { const p = await nouvellePhoto(src); if (p) setPhoto(p); }
    catch (e: any) {
      if (String(e?.message) === "permission") Alert.alert("Accès refusé", src === "camera" ? "Autorise l'appareil photo pour Tibou : suivi bébé dans les Réglages." : "Autorise l'accès aux photos pour Tibou : suivi bébé dans les Réglages.", [{ text: "Plus tard" }, { text: "Réglages", onPress: () => Linking.openSettings() }]);
      else Alert.alert("Photo non envoyée", "Vérifie ta connexion et réessaie.");
    }
    setEnvoi(false);
  };
  const p = PREMIERES.find((x) => x.id === premiere);
  const enregistrer = () => {
    vibrer();
    if (photo && !p && dejaJour) { supprimer(dejaJour.id); supprimerPhoto(dejaJour.data.photo); }
    ajouter("souvenir", { photo: photo?.id, premiere: p?.id, premiereNom: p ? p.emoji + " " + p.nom : undefined, legende: legende.trim() || undefined });
    // 2 janv. 2027 : après une photo, proposer le compte pour la garder pour toujours (au plus une fois par semaine)
    if (photo) peutProposer(7).then((oui) => { if (oui) { plusTard(); router.replace({ pathname: "/compte", params: { raison: "photo" } }); } else router.back(); });
    else router.back();
  };

  return (
    <ScrollView style={{ backgroundColor: C.fond }} contentContainerStyle={{ padding: 20, paddingBottom: ins.bottom + 40 }} keyboardShouldPersistTaps="handled">
      <T f="titre" style={{ fontSize: 26 }}>{p ? p.emoji + " " + p.nom : "La photo du jour"}</T>
      <T style={{ color: C.doux, marginTop: 4, marginBottom: 16 }}>Pour le livre de {bb.prenom}. Visible seulement par ta famille.</T>
      {!p && dejaJour && (
        <View style={{ backgroundColor: C.jaune, borderRadius: 20, padding: 14, marginBottom: 14, gap: 8 }}>
          <T f="gras" style={{ color: C.jauneEncre }}>La photo du jour est déjà faite ✓</T>
          <T style={{ color: C.jauneEncre, fontSize: 14 }}>Une seule photo par jour : si tu en ajoutes une nouvelle, elle remplacera celle d'aujourd'hui. Pour un grand moment, choisis plutôt une grande première plus bas.</T>
          <Pressable accessibilityRole="button" onPress={() => router.replace({ pathname: "/photo", params: { id: dejaJour.id } })} style={{ minHeight: 44, justifyContent: "center" }}><T f="gras" style={{ color: C.jauneEncre }}>Voir la photo du jour ›</T></Pressable>
        </View>
      )}

      {photo ? (
        <View style={{ borderRadius: 24, overflow: "hidden", marginBottom: 12 }}>
          <Image source={{ uri: photo.local }} style={{ width: "100%", aspectRatio: 1 }} resizeMode="cover" />
          <Pressable onPress={() => setPhoto(null)} style={{ position: "absolute", top: 10, right: 10, backgroundColor: "#0008", borderRadius: 16, paddingHorizontal: 12, paddingVertical: 6 }}><T f="gras" style={{ color: "#fff" }}>Changer</T></Pressable>
        </View>
      ) : (
        <View style={{ flexDirection: "row", gap: 10, marginBottom: 12 }}>
          {([["camera", "📷", "Prendre une photo"], ["galerie", "🖼️", "Choisir dans mes photos"]] as const).map(([s, e, t]) => (
            <Pressable key={s} accessibilityRole="button" disabled={envoi} onPress={() => choisir(s)} style={{ flex: 1, backgroundColor: C.blanc, borderRadius: 22, paddingVertical: 26, alignItems: "center", gap: 8 }}>
              <T style={{ fontSize: 34, lineHeight: 42 }}>{e}</T><T f="gras" style={{ textAlign: "center" }}>{t}</T>
            </Pressable>
          ))}
        </View>
      )}
      {envoi && <View style={{ flexDirection: "row", gap: 8, alignItems: "center", marginBottom: 10 }}><ActivityIndicator color={C.violet} /><T style={{ color: C.doux }}>Envoi de la photo...</T></View>}

      <T f="gras" style={{ marginTop: 8, marginBottom: 6 }}>Un petit mot (facultatif)</T>
      <Champ valeur={legende} onChange={setLegende} placeholder={p ? "Ex. en regardant son papa" : "Ex. première balade au parc"} />

      <T f="gras" style={{ marginTop: 18, marginBottom: 6 }}>C'est une grande première ?</T>
      <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
        {PREMIERES.filter((x) => !faites.has(x.id) || x.id === premiere).map((x) => <Puce key={x.id} titre={x.emoji + " " + x.nom} actif={premiere === x.id} couleur={C.jauneEncre} onPress={() => setPremiere(premiere === x.id ? undefined : x.id)} />)}
      </View>

      <Bouton titre={photo && !p && dejaJour ? "Remplacer la photo du jour" : "Ajouter au livre"} style={{ marginTop: 22 }} desactive={envoi || (!photo && !p && !legende.trim())} onPress={enregistrer} />
    </ScrollView>
  );
}
