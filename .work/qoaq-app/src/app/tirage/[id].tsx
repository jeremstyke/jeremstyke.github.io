// Suivi d'un tirage : un lien privé par participant à envoyer (WhatsApp, SMS...), et qui a déjà ouvert son résultat.
import { router, useLocalSearchParams, useNavigation } from "expo-router";
import * as Clipboard from "expo-clipboard";
import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { ActivityIndicator, Alert, Linking, RefreshControl, ScrollView, Share, Text, View } from "react-native";
import { etat, Participant } from "../../lib/api";
import { nomType, oublier, Tirage, tirages } from "../../lib/stock";
import { C } from "../../lib/theme";
import { Bouton, Carte, Titre } from "../../lib/ui";

export default function Suivi() {
  const { id, neuf } = useLocalSearchParams<{ id: string; neuf?: string }>();
  const nav = useNavigation();
  const [t, setT] = useState<Tirage | null>(null);
  const [parts, setParts] = useState<Participant[] | null>(null);
  const [erreur, setErreur] = useState("");
  const [charge, setCharge] = useState(false);
  const [copie, setCopie] = useState(-1);

  const charger = useCallback(async () => {
    const x = (await tirages()).find((y) => String(y.id) === id) || null;
    setT(x); if (!x) return;
    setCharge(true);
    try { const j = await etat(x.id, x.g); if (j.ok) { setParts(j.participants); setErreur(""); } else setErreur("Impossible de charger ce tirage."); }
    catch { setErreur("Pas de connexion. Tire vers le bas pour réessayer."); }
    finally { setCharge(false); }
  }, [id]);
  useEffect(() => { charger(); }, [charger]);
  useLayoutEffect(() => { if (t) nav.setOptions({ title: t.ev || nomType(t.t) }); }, [t, nav]);

  if (!t) return <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}><ActivityIndicator color={C.vert} /></View>;

  const texte = (p: Participant) => `${p.nom}, voici ton lien pour le tirage « ${t.ev} » : tu es le seul à voir à qui tu offres un cadeau. ${p.url}`;
  const envoyer = (p: Participant, app: "wa" | "sms" | "autre") => {
    const m = texte(p);
    if (app === "wa") Linking.openURL("whatsapp://send?text=" + encodeURIComponent(m)).catch(() => Alert.alert("WhatsApp n'est pas installé", "Choisis « Autre » pour l'envoyer autrement."));
    else if (app === "sms") Linking.openURL("sms:&body=" + encodeURIComponent(m));
    else Share.share({ message: m });
  };
  const vus = parts ? parts.filter((p) => p.vu).length : 0;

  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 50 }} refreshControl={<RefreshControl refreshing={charge} onRefresh={charger} tintColor={C.vert} />}>
      {neuf ? (
        <Carte style={{ backgroundColor: C.creme, borderColor: C.or }}>
          <Text style={{ fontSize: 17, fontWeight: "800", color: C.encre, marginBottom: 4 }}>Le tirage est fait 🎉</Text>
          <Text style={{ fontSize: 15, color: C.encre, lineHeight: 21 }}>Envoie à chaque personne son lien privé, sans l'ouvrir toi-même : il dévoile son résultat.</Text>
        </Carte>
      ) : null}
      <Text style={{ color: C.doux, fontSize: 15, marginBottom: 12 }}>
        {t.n} participants{t.b ? ` · ${t.b} € par cadeau` : ""}{t.d ? ` · le ${t.d.split("-").reverse().join("/")}` : ""}{parts ? ` · ${vus} sur ${parts.length} ${vus > 1 ? "ont" : "a"} ouvert leur lien` : ""}
      </Text>
      {erreur ? <Text style={{ color: C.rouge, fontWeight: "700", marginBottom: 12 }}>{erreur}</Text> : null}
      {!parts && !erreur ? <ActivityIndicator color={C.vert} /> : null}
      {parts?.map((p) => (
        <Carte key={p.i}>
          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: p.url ? 12 : 0 }}>
            <Text style={{ flex: 1, fontSize: 17, fontWeight: "800", color: C.encre }}>{p.nom}</Text>
            <Text style={{ fontSize: 13, fontWeight: "700", color: p.vu ? C.vert : C.doux }}>{p.vu ? "✓ A ouvert son lien" : "Pas encore ouvert"}</Text>
          </View>
          {p.url ? (
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
              <Bouton titre="WhatsApp" onPress={() => envoyer(p, "wa")} style={{ flexGrow: 1, minHeight: 44 }} />
              <Bouton titre="SMS" type="bord" onPress={() => envoyer(p, "sms")} style={{ flexGrow: 1, minHeight: 44 }} />
              <Bouton titre="Autre" type="bord" onPress={() => envoyer(p, "autre")} style={{ flexGrow: 1, minHeight: 44 }} />
              <Bouton titre={copie === p.i ? "Lien copié ✓" : "Copier le lien"} type="doux" onPress={async () => { await Clipboard.setStringAsync(texte(p)); setCopie(p.i); }} style={{ flexBasis: "100%", minHeight: 44 }} />
            </View>
          ) : null}
        </Carte>
      ))}
      {parts ? (
        <Carte>
          <Titre>Et ensuite ?</Titre>
          <Text style={{ color: C.doux, fontSize: 15, lineHeight: 21, marginBottom: 12 }}>Chaque participant peut écrire sa liste d'envies depuis son lien. Celui qui lui offre un cadeau la verra.</Text>
          <Bouton titre="Refaire ce tirage (l'an prochain)" type="bord" onPress={() => router.push(`/nouveau?prev=${t.id}.${t.g}`)} />
          <Bouton titre="Retirer de mes tirages" type="doux" style={{ marginTop: 10 }} onPress={() => Alert.alert("Retirer ce tirage ?", "Il disparaîtra de ton téléphone. Les participants garderont leur lien.", [{ text: "Annuler", style: "cancel" }, { text: "Retirer", style: "destructive", onPress: async () => { await oublier(t.id); router.back(); } }])} />
        </Carte>
      ) : null}
    </ScrollView>
  );
}
