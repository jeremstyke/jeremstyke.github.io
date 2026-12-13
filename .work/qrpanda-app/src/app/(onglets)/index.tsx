// Accueil (onglet Créer) : choisir ce qu'on veut partager, le QR code modifiable, et les derniers QR codes.
import React, { useEffect, useState } from "react";
import { ScrollView, View, Text, Pressable, Image, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import QR from "../../composants/QR";
import { Icone, I, Marque, TYPE_DECO } from "../../composants/ui";
import { t, Cle } from "../../lib/i18n";
import { C } from "../../lib/theme";
import { Avis } from "../../composants/avis";
import { Banniere } from "../../lib/pubs";
import { TYPES, codes, abonner, Code, contenu } from "../../lib/qr";

export default function Accueil() {
  const ins = useSafeAreaInsets();
  const [l, setL] = useState<Code[]>([]);
  useEffect(() => { const f = () => codes().then(setL); f(); return abonner(f); }, []);
  const ouvrir = (type: string) => router.push({ pathname: "/creer", params: { type } });
  return (
    <ScrollView style={{ backgroundColor: C.fond }} contentContainerStyle={{ padding: 20, paddingTop: ins.top + 16, paddingBottom: 30 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 8 }}>
        <Image source={require("../../../assets/icon.png")} style={{ width: 48, height: 48, borderRadius: 14 }} accessibilityIgnoresInvertColors />
        <Marque />
      </View>
      <Text style={{ fontSize: 17, color: C.doux, lineHeight: 24, marginBottom: 20 }}>{t("accroche")}</Text>

      <Pressable accessibilityRole="button" onPress={() => ouvrir("lien")} style={({ pressed }) => [st.hero, pressed && { opacity: 0.92 }]}>
        <View style={{ flex: 1 }}>
          <Text style={st.heroSur}>Gratuit</Text>
          <Text style={st.heroT}>{t("titreCreer")}</Text>
          <Text style={st.heroS}>Collez un lien : le logo du réseau social se met tout seul.</Text>
          <View style={st.heroBtn}><Text style={{ color: C.bleu, fontWeight: "800", fontSize: 16 }}>Commencer</Text></View>
        </View>
        <View style={{ backgroundColor: C.blanc, padding: 8, borderRadius: 16, transform: [{ rotate: "4deg" }] }}>
          <QR texte="https://qrcodegratuit.org" style={{ fg: "#2f45e0", bg: "#ffffff", forme: "ronds", logo: null, photo: null } as any} taille={96} />
        </View>
      </Pressable>

      <Text style={st.h2}>{t("quoiPartager")}</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
        {[...TYPES.slice(0, 1), "reseau", ...TYPES.slice(1)].map((k) => { const d = k === "reseau" ? { i: I.coeur, c: "#db2777", f: "#fde7f1" } : TYPE_DECO[k]; return (
          <Pressable key={k} accessibilityRole="button" onPress={() => ouvrir(k === "reseau" ? "lien" : k)} style={({ pressed }) => [st.tuile, pressed && { opacity: 0.85 }]}>
            <View style={[st.bulle, { backgroundColor: d.f }]}><Icone d={d.i} c={d.c} t={22} /></View>
            <Text style={st.tuileT} numberOfLines={1}>{k === "reseau" ? t("reseauSocial") : t(k as Cle)}</Text>
          </Pressable>
        ); })}
      </View>

      <Pressable accessibilityRole="button" onPress={() => router.navigate("/modifiables")} style={({ pressed }) => [st.mod, pressed && { opacity: 0.9 }]}>
        <View style={[st.bulle, { backgroundColor: "#fff4d6" }]}><Icone d={I.crayon} c="#b45309" t={24} /></View>
        <View style={{ flex: 1 }}><Text style={st.tuileT}>{t("modTitre")}</Text><Text style={{ color: C.doux, marginTop: 2, lineHeight: 19 }}>{t("modSous")}</Text></View>
        <Icone d={I.fleche} c={C.doux} />
      </Pressable>

      {l.length ? (<>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "baseline", marginTop: 8 }}>
          <Text style={st.h2}>{t("recents")}</Text>
          <Text style={{ color: C.bleu, fontWeight: "800" }} onPress={() => router.navigate("/codes")}>{t("voirTout")}</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingBottom: 6, paddingRight: 4 }}>
          {l.slice(0, 8).map((c) => (
            <Pressable key={c.id} onPress={() => router.push(`/code/${c.id}`)} style={({ pressed }) => [st.recent, pressed && { opacity: 0.85 }]}>
              <View style={{ backgroundColor: c.style.bg, padding: 4, borderRadius: 10 }}><QR texte={contenu(c.type, c.champs)} style={c.style} taille={96} /></View>
              <Text numberOfLines={1} style={{ fontWeight: "800", color: C.encre, marginTop: 8, width: 104 }}>{c.nom}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </>) : null}
      <Avis />
      <Banniere />
    </ScrollView>
  );
}

const ombre = { shadowColor: "#0b1f5c", shadowOpacity: 0.08, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 3 };
const st = StyleSheet.create({
  hero: { backgroundColor: C.bleu, borderRadius: 22, padding: 18, flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 24, ...ombre },
  heroSur: { color: "#bcc6ff", fontSize: 13, fontWeight: "800", textTransform: "uppercase", letterSpacing: 0.6 },
  heroT: { color: C.blanc, fontSize: 22, fontWeight: "900", marginTop: 4, lineHeight: 27 },
  heroS: { color: "#dbe0ff", fontSize: 14, marginTop: 6, lineHeight: 20 },
  heroBtn: { backgroundColor: C.blanc, borderRadius: 12, paddingVertical: 11, alignItems: "center", marginTop: 14, alignSelf: "flex-start", paddingHorizontal: 22 },
  h2: { fontSize: 20, fontWeight: "900", color: C.nuit, marginBottom: 12 },
  tuile: { width: "47.8%", flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: C.blanc, borderRadius: 16, padding: 10, ...ombre },
  bulle: { width: 42, height: 42, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  tuileT: { flexShrink: 1, fontSize: 15, fontWeight: "800", color: C.encre },
  mod: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: C.blanc, borderRadius: 18, padding: 14, marginTop: 16, marginBottom: 18, ...ombre },
  recent: { backgroundColor: C.blanc, borderRadius: 16, padding: 10, ...ombre },
});
