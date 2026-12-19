// Résultat d'un tirage reçu par un lien (WhatsApp, SMS, e-mail) : on ouvre le paquet et on découvre à qui on offre.
// Même lien et même serveur que le site : « vu » est envoyé à l'ouverture, les envies se lisent et s'écrivent pareil.
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { IDEES } from "../lib/idees";
import { decoderResultat, enviesLire, enviesMaj, partenairesEnvies, Produit, vu } from "../lib/api";
import { CarteEnvie } from "../lib/envie";
import { garderPrenom } from "../lib/stock";
import { C } from "../lib/theme";
import { Bouton } from "../lib/ui";

export default function Resultat() {
  const { r, p } = useLocalSearchParams<{ r: string; p?: string }>();
  const router = useRouter();
  const o = r ? decoderResultat(String(r)) : null;
  const [ouvert, setOuvert] = useState(false);
  const [siennes, setSiennes] = useState<string[]>([]);
  const [prods, setProds] = useState<(Produit | null)[]>([]);
  const [mes, setMes] = useState("");
  const [msg, setMsg] = useState("");
  const [encours, setEncours] = useState(false);
  const ange = o?.t === "ange";
  const avecEnvies = false; // 19 déc 2026 (Jeremy) : liste d'envies retirée

  function lire() {
    if (!p) return;
    enviesLire(String(p)).then((j) => {
      if (!j.ok) return;
      const l: string[] = j.siennes || [];
      setSiennes(l);
      partenairesEnvies(l).then(setProds).catch(() => {});
      if (j.mes && j.mes.length) setMes((m) => m || j.mes.join("\n"));
    }).catch(() => {});
  }

  useEffect(() => { if (o?.de) garderPrenom(o.de).catch(() => {}); }, [r]);

  function ouvrir() {
    if (ouvert) return;
    setOuvert(true);
    if (p) vu(String(p)).catch(() => {});
    if (avecEnvies) lire();
  }

  async function enregistrer() {
    if (!p) return;
    const it = mes.split("\n").map((x) => x.trim()).filter(Boolean).slice(0, 12);
    setEncours(true); setMsg("");
    try {
      const j = await enviesMaj(String(p), it);
      setMsg(j.ok ? (it.length ? "C'est enregistré. La personne qui t'offre un cadeau voit tes envies." : "Liste vidée.") : "Oups, réessaie dans un instant.");
      if (j.ok) lire();
    } catch { setMsg("Pas de connexion. Vérifie ton réseau et réessaie."); }
    finally { setEncours(false); }
  }

  if (!o) return (
    <View style={[s.centre, { padding: 24 }]}>
      <Text style={s.titre2}>Ce lien ne marche pas.</Text>
      <Text style={s.sous}>Demande à l'organisateur de te le renvoyer.</Text>
      <Bouton titre="Retour à l'accueil" onPress={() => router.replace("/")} style={{ marginTop: 16 }} />
    </View>
  );

  const date = o.d ? new Date(o.d + "T12:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long" }) : "";

  const bud = parseInt((o && o.b) || "", 10) || 20;
  const cle = IDEES[String(bud)] ? String(bud) : String(Object.keys(IDEES).map(Number).sort((a, c) => a - c).reduce((acc, x) => (x <= bud ? x : acc), 5));
  const idees = (IDEES[cle] || []).slice(0, 3);
  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1, backgroundColor: C.fond }}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 50 }} keyboardShouldPersistTaps="handled">
        <View style={s.haut}>
          <Text style={s.bonjour}>Bonjour {o.de}</Text>
          <Text style={s.ev}>{o.e}{date ? `, échange le ${date}` : ""}</Text>
        </View>

        {!ouvert ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Ouvrir le paquet" onPress={ouvrir} style={s.paquet}>
            <Text style={{ fontSize: 84 }}>🎁</Text>
            <Text style={s.titre2}>{ange ? "Appuie sur le paquet pour découvrir de qui tu es l'ange gardien." : "Appuie sur le paquet pour découvrir à qui tu offres un cadeau."}</Text>
          </Pressable>
        ) : (
          <View style={s.carte}>
            <Text style={s.qui}>{ange ? "Tu es l'ange gardien de" : "Tu offres un cadeau à"}</Text>
            <Text style={s.nom}>{o.a}</Text>
            {ange
              ? <Text style={s.sous}>Fais-lui de petites attentions en secret, sans te faire démasquer 😇{o.b ? ` (budget : ${o.b} € environ)` : ""}</Text>
              : o.b ? <Text style={s.sous}>Budget : {o.b} € environ</Text> : null}
            <Text style={[s.sous, { marginTop: 6 }]}>Garde le secret 🤫</Text>
          </View>
        )}

        {ouvert && avecEnvies ? (
          <View style={[s.carte, { marginTop: 14, alignItems: "stretch" }]}>
            <Text style={s.lab}>{siennes.length ? `${o.a} aimerait :` : `${o.a} n'a pas encore écrit ses envies.`}</Text>
            {siennes.map((x, k) => <CarteEnvie key={k} envie={x} produit={prods[k] || null} />)}
          </View>
        ) : null}

        {ouvert && !ange ? (
          <View style={[s.carte, { marginTop: 14, alignItems: "stretch" }]}>
            <Text style={[s.lab, { fontSize: 18 }]}>Des idées autour de {bud} €</Text>
            {idees.map((x, k) => (
              <View key={k} style={{ flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 10, borderTopWidth: k ? 1 : 0, borderTopColor: "#edf0ee" }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 16, fontWeight: "800", color: C.encre }}>{x[0]}</Text>
                  <Text style={{ fontSize: 14, color: C.doux }}>{x[1]}</Text>
                </View>
                <Pressable accessibilityRole="link" onPress={() => Linking.openURL(`https://www.amazon.fr/s?k=${encodeURIComponent(x[2])}&tag=quioffreaqui-21`)} style={{ backgroundColor: "#eef3f0", paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 }}>
                  <Text style={{ fontWeight: "800", color: C.encre }}>Amazon</Text>
                </Pressable>
              </View>
            ))}
            <Pressable accessibilityRole="link" onPress={() => Linking.openURL(`https://www.amazon.fr/s?k=${encodeURIComponent("idée cadeau")}&rh=p_36%3A${Math.max(1, Math.round(bud * 0.6)) * 100}-${bud * 100}&tag=quioffreaqui-21`)} style={{ marginTop: 8 }}>
              <Text style={{ color: C.vert, fontWeight: "700", textDecorationLine: "underline" }}>Voir plus d'idées à {bud} € sur Amazon</Text>
            </Pressable>
          </View>
        ) : null}


        {ouvert && avecEnvies ? (
          <View style={[s.carte, { marginTop: 14, alignItems: "stretch" }]}>
            <Text style={s.lab}>Mes envies</Text>
            <Text style={[s.sous, { textAlign: "left", marginBottom: 8 }]}>Une envie par ligne. La personne qui t'a tiré au sort les verra.</Text>
            <TextInput value={mes} onChangeText={setMes} multiline placeholder={"Par exemple :\nUn livre de cuisine\nDes chaussettes rigolotes"} placeholderTextColor="#94a39d" style={s.zone} />
            <Bouton titre={encours ? "Un instant..." : "Enregistrer mes envies"} desactive={encours} onPress={enregistrer} style={{ marginTop: 10 }} />
            {msg ? <Text style={[s.sous, { marginTop: 8 }]}>{msg}</Text> : null}
          </View>
        ) : null}

        {ouvert ? <Text style={{ color: C.doux, fontSize: 12, marginTop: 12, textAlign: "center" }}>Les liens vers Amazon et nos boutiques partenaires sont des liens affiliés.</Text> : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  centre: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: C.fond },
  haut: { alignItems: "center", marginBottom: 14 },
  bonjour: { fontSize: 26, fontWeight: "800", color: C.encre, textAlign: "center" },
  ev: { fontSize: 15, color: C.doux, marginTop: 4, textAlign: "center" },
  paquet: { backgroundColor: C.blanc, borderRadius: 20, padding: 28, borderWidth: 1, borderColor: C.ligne, alignItems: "center", gap: 10 },
  carte: { backgroundColor: C.blanc, borderRadius: 20, padding: 18, borderWidth: 1, borderColor: C.ligne, alignItems: "center" },
  qui: { fontSize: 16, color: C.doux, fontWeight: "700" },
  nom: { fontSize: 38, fontWeight: "900", color: C.rouge, marginVertical: 6, textAlign: "center" },
  titre2: { fontSize: 17, fontWeight: "800", color: C.encre, textAlign: "center" },
  sous: { fontSize: 15, color: C.doux, textAlign: "center" },
  lab: { fontSize: 17, fontWeight: "800", color: C.encre, marginBottom: 4 },
  zone: { minHeight: 110, backgroundColor: C.panneau, borderRadius: 12, padding: 12, fontSize: 16, color: C.encre, textAlignVertical: "top" },
});
