// Éditeur d'un QR code (ouvert depuis l'accueil avec un type, ou depuis « Modifier » avec un id).
import React, { useEffect, useRef, useState } from "react";
import { ScrollView, View, Text, Pressable, Image, Platform, KeyboardAvoidingView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useLocalSearchParams, router, Stack } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import * as Haptics from "expo-haptics";
import QR from "../composants/QR";
import { Bouton, Champ, Puce, Onglets, Icone, s, I } from "../composants/ui";
import { t, Cle } from "../lib/i18n";
import { C, PALETTE, FONDS } from "../lib/theme";
import { TYPES, TypeQR, Champs, Style, STYLE_DEFAUT, contenu, reseau, RESEAUX, LOGOS, CATEGORIES_LOGOS, code, enregistrer, nouvelId } from "../lib/qr";
import { partager, dansPhotos } from "../lib/export";
import { interstitielApresAction } from "../lib/pubs";
import { ICONES, CATEGORIES_ICONES } from "../lib/icones";
import Svg, { Path } from "react-native-svg";

const CHAMPS: Record<TypeQR, [string, Cle, object?][]> = {
  lien: [["url", "lien", { placeholder: "https://", keyboardType: "url", autoCapitalize: "none", autoCorrect: false }]],
  texte: [["texte", "texte", { multiline: true }]],
  wifi: [["ssid", "reseau", { autoCapitalize: "none" }], ["mdp", "motDePasse", { autoCapitalize: "none", autoCorrect: false }]],
  contact: [["prenom", "prenom"], ["nom", "nom"], ["tel", "telephone", { keyboardType: "phone-pad" }], ["email", "adresseEmail", { keyboardType: "email-address", autoCapitalize: "none" }], ["societe", "societe"]],
  email: [["email", "adresseEmail", { keyboardType: "email-address", autoCapitalize: "none" }], ["objet", "objet"], ["message", "message", { multiline: true }]],
  sms: [["numero", "numero", { keyboardType: "phone-pad" }], ["message", "message", { multiline: true }]],
  tel: [["numero", "numero", { keyboardType: "phone-pad" }]],
};

export default function Creer() {
  const { id, type: typeP } = useLocalSearchParams<{ id?: string; type?: string }>();
  const ins = useSafeAreaInsets();
  const [onglet, setOnglet] = useState<"couleurs" | "logo" | "forme">("couleurs");
  const [cid, setCid] = useState<string | null>(null);
  const [type, setType] = useState<TypeQR>(((TYPES as string[]).includes(String(typeP)) ? typeP : "lien") as TypeQR);
  const [champs, setChamps] = useState<Champs>({ secu: "WPA" });
  const [style, setStyle] = useState<Style>(STYLE_DEFAUT);
  const [nom, setNom] = useState("");
  const [auto, setAuto] = useState<string | null>(null);
  const [retire, setRetire] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const ref = useRef<any>(null);

  useEffect(() => { if (id) code(String(id)).then((c) => { if (c) { setCid(c.id); setType(c.type); setChamps(c.champs); setStyle(c.style); setNom(c.nom); } }); }, [id]);
  const texte = contenu(type, champs);
  useEffect(() => { // Style automatique des réseaux sociaux
    const r = type === "lien" ? reseau(champs.url || "") : null;
    if (r && r !== retire && r !== auto && !style.photo) { setAuto(r); setStyle((s0) => ({ ...s0, logo: r, fg: RESEAUX[r].couleur })); }
    if (!r && auto) { setStyle((s0) => ({ ...s0, logo: s0.logo === auto ? null : s0.logo, fg: s0.fg === RESEAUX[auto].couleur ? STYLE_DEFAUT.fg : s0.fg })); setAuto(null); }
  }, [champs.url, type]);
  const set = (k: string, v: string) => setChamps((c) => ({ ...c, [k]: v }));
  const flash = (m: string) => { setMsg(m); setTimeout(() => setMsg(""), 2500); };

  async function garder() {
    if (!texte) { flash(t("remplir")); return null; }
    const now = Date.now(), nid = cid || nouvelId();
    await enregistrer({ id: nid, nom: nom.trim() || (type === "lien" ? (champs.url || "").replace(/^https?:\/\//, "").slice(0, 40) : t(type as Cle)), type, champs, style, cree: now, maj: now });
    setCid(nid); return nid;
  }
  async function action(a: "garder" | "partager" | "photos") {
    const nid = await garder(); if (!nid) return;
    try { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); } catch {}
    if (a === "garder") flash(t("enregistre"));
    if (a === "partager") { await partager(ref, t("titreCreer")); interstitielApresAction(); }
    if (a === "photos") { flash((await dansPhotos(ref)) ? t("dansPhotos") : t("enregistre")); interstitielApresAction(); }
  }
  async function photo() {
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], allowsEditing: true, aspect: [1, 1], quality: 0.8 });
    if (!r.canceled && r.assets[0]) setStyle((s0) => ({ ...s0, photo: r.assets[0].uri, logo: null }));
  }
  function nouveau() { setCid(null); setChamps({ secu: "WPA" }); setStyle(STYLE_DEFAUT); setNom(""); setAuto(null); setRetire(null); router.setParams({ id: "" }); }

  const pastille = (c: string, actif: boolean, bord?: boolean) => ({ width: 40, height: 40, borderRadius: 20, backgroundColor: c, borderWidth: actif ? 3 : bord ? 1 : 0, borderColor: actif ? C.bleu : C.ligne, alignItems: "center" as const, justifyContent: "center" as const });
  const couleurLogo = style.logo && ICONES[style.logo] ? (
                <View style={{ backgroundColor: C.fond, borderRadius: 14, padding: 12, marginTop: 6 }}>
                  <Text style={s.lab}>Couleur du logo</Text>
                  <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>{[style.fg, ...PALETTE.filter((c) => c !== style.fg), "#f5a623", "#db2777"].map((c, i) => <Pressable key={c + i} accessibilityLabel={c} onPress={() => setStyle((s0) => ({ ...s0, logoCouleur: c }))} style={pastille(c, (style.logoCouleur || style.fg) === c)}>{(style.logoCouleur || style.fg) === c ? <Text style={{ color: "#fff", fontWeight: "900" }}>✓</Text> : null}</Pressable>)}</View>
                </View>
              ) : null;
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.fond }} behavior={Platform.OS === "ios" ? "padding" : undefined} keyboardVerticalOffset={90}>
      <Stack.Screen options={{ title: cid ? t("modifier") : t(type as Cle), headerShadowVisible: false, headerStyle: { backgroundColor: C.bleu }, headerTintColor: C.blanc, headerTitleStyle: { color: C.blanc, fontWeight: "800" } }} />
      <ScrollView contentContainerStyle={{ paddingBottom: 30 }} keyboardShouldPersistTaps="handled">
        <View style={{ backgroundColor: C.bleu, paddingTop: 6, paddingBottom: 26, alignItems: "center", borderBottomLeftRadius: 28, borderBottomRightRadius: 28 }}>
          <View ref={ref} collapsable={false} style={{ backgroundColor: style.bg, padding: 10, borderRadius: 22, shadowColor: "#000", shadowOpacity: 0.18, shadowRadius: 18, shadowOffset: { width: 0, height: 8 }, elevation: 6 }}>
            {texte ? <QR texte={texte} style={style} taille={220} /> : <View style={{ width: 220, height: 220, alignItems: "center", justifyContent: "center", padding: 20 }}><Icone d={I.qr} c="#c9cfe0" t={64} /><Text style={{ color: C.doux, textAlign: "center", marginTop: 10 }}>{t("remplir")}</Text></View>}
          </View>
          {auto && style.logo === auto ? <Text style={{ color: "#dbe3ff", marginTop: 14, textAlign: "center", paddingHorizontal: 20 }}>{t("styleReseau", { r: RESEAUX[auto].nom })} <Text style={{ color: "#ffffff", fontWeight: "800", textDecorationLine: "underline" }} onPress={() => { setRetire(auto); setStyle((s0) => ({ ...s0, logo: null, fg: STYLE_DEFAUT.fg })); }}>{t("retirer")}</Text></Text> : <Text style={{ color: "#c7d2fe", fontSize: 13, marginTop: 14 }}>{t("testerAvant")}</Text>}
        </View>

        <View style={{ padding: 16 }}>
          <View style={s.carte}>
            {CHAMPS[type].map(([k, l, o]) => <Champ key={type + k} label={t(l)} value={champs[k] || ""} onChangeText={(v) => set(k, v)} {...(o || {})} placeholder={(o as any)?.placeholder || (k === "url" ? t("phLien") : "")} />)}
            {type === "wifi" ? <><Text style={s.lab}>{t("securite")}</Text><View style={{ flexDirection: "row", flexWrap: "wrap" }}>{["WPA", "WEP", "nopass"].map((k) => <Puce key={k} titre={k === "nopass" ? t("sansMdp") : k} actif={(champs.secu || "WPA") === k} onPress={() => set("secu", k)} />)}</View></> : null}
            <Champ label={t("nomCode")} value={nom} onChangeText={setNom} />
          </View>

          {type === "lien" && !cid ? (
            <Pressable onPress={() => router.navigate("/modifiables")} style={({ pressed }) => [s.carte, { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: C.pale, opacity: pressed ? 0.85 : 1 }]}>
              <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: C.blanc, alignItems: "center", justifyContent: "center" }}><Icone d={I.crayon} c={C.bleu} /></View>
              <View style={{ flex: 1 }}><Text style={{ fontWeight: "800", color: C.nuit, fontSize: 15 }}>Votre lien changera un jour ?</Text><Text style={{ color: C.doux, marginTop: 2, lineHeight: 19 }}>Faites plutôt un QR code modifiable, avec les scans.</Text></View>
              <Icone d={I.fleche} c={C.bleu} />
            </Pressable>
          ) : null}

          <View style={s.carte}>
            <Text style={s.h2}>{t("styleQR")}</Text>
            <Onglets choix={[["couleurs", t("couleurs")], ["logo", t("tabLogo")], ["forme", t("tabForme")]]} actif={onglet} onChange={setOnglet} />
            {onglet === "couleurs" ? (<>
              <Text style={s.lab}>{t("couleurQR")}</Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12, marginBottom: 16 }}>{PALETTE.map((c) => <Pressable key={c} accessibilityLabel={c} onPress={() => setStyle((s0) => ({ ...s0, fg: c }))} style={pastille(c, style.fg === c)}>{style.fg === c ? <Text style={{ color: "#fff", fontWeight: "900" }}>✓</Text> : null}</Pressable>)}</View>
              <Text style={s.lab}>{t("fondQR")}</Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12, marginBottom: couleurLogo ? 14 : 0 }}>{FONDS.map((c) => <Pressable key={c} accessibilityLabel={c} onPress={() => setStyle((s0) => ({ ...s0, bg: c }))} style={pastille(c, style.bg === c, true)}>{style.bg === c ? <Text style={{ color: C.bleu, fontWeight: "900" }}>✓</Text> : null}</Pressable>)}</View>
              {couleurLogo}
            </>) : null}
            {onglet === "logo" ? (<>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 6 }}>
                <Pressable onPress={() => setStyle((s0) => ({ ...s0, logo: null, photo: null }))} style={[log, !style.logo && !style.photo && logOn]}><Text style={{ fontSize: 12, fontWeight: "800", color: C.doux }}>{t("aucun")}</Text></Pressable>
                {Platform.OS !== "web" ? <Pressable onPress={photo} accessibilityLabel={t("maPhoto")} style={[log, !!style.photo && logOn]}>{style.photo ? <Image source={{ uri: style.photo }} style={{ width: 36, height: 36, borderRadius: 8 }} /> : <Icone d={I.photoSeule} c={C.bleu} t={26} />}</Pressable> : null}
              </View>
              {couleurLogo}
              <Text style={[s.lab, { marginTop: 14 }]}>Réseaux sociaux</Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
                {CATEGORIES_LOGOS[0].logos.map((k) => <Pressable key={k} accessibilityRole="button" accessibilityLabel={RESEAUX[k]?.nom || k} onPress={() => setStyle((s0) => ({ ...s0, logo: k, photo: null }))} style={[log, style.logo === k && logOn]}><Image source={LOGOS[k]} style={{ width: 32, height: 32 }} resizeMode="contain" /></Pressable>)}
              </View>
              {CATEGORIES_ICONES.map((cat) => (
                <View key={cat.cle}>
                  <Text style={[s.lab, { marginTop: 16 }]}>{cat.nom}</Text>
                  <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
                    {cat.logos.map((k) => <Pressable key={k} accessibilityRole="button" accessibilityLabel={k.slice(2)} onPress={() => setStyle((s0) => ({ ...s0, logo: k, photo: null }))} style={[log, style.logo === k && logOn]}>
                      <Svg width={28} height={28} viewBox="0 0 24 24"><Path d={ICONES[k]} fill="none" stroke={style.logo === k ? (style.logoCouleur || style.fg) : C.encre} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></Svg>
                    </Pressable>)}
                  </View>
                </View>
              ))}
            </>) : null}
            {onglet === "forme" ? (
              <View style={{ flexDirection: "row", gap: 12 }}>
                {(["carres", "ronds"] as const).map((f) => (
                  <Pressable key={f} onPress={() => setStyle((s0) => ({ ...s0, forme: f }))} style={[{ flex: 1, alignItems: "center", padding: 12, borderRadius: 16, borderWidth: 2, borderColor: style.forme === f ? C.bleu : C.ligne, backgroundColor: C.blanc }]}>
                    <QR texte="https://qrcodegratuit.org" style={{ ...STYLE_DEFAUT, forme: f }} taille={86} />
                    <Text style={{ marginTop: 8, fontWeight: "800", color: style.forme === f ? C.bleu : C.encre }}>{t(f)}</Text>
                  </Pressable>
                ))}
              </View>
            ) : null}
          </View>
          <Text style={{ color: C.doux, textAlign: "center", fontSize: 13 }}>{t("toutGratuit")}</Text>
        </View>
      </ScrollView>
      <View style={{ backgroundColor: C.blanc, paddingHorizontal: 16, paddingTop: 12, paddingBottom: Math.max(ins.bottom, 12), shadowColor: "#0b1f5c", shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: -4 }, elevation: 8 }}>
        {msg ? <Text style={{ color: C.ok, fontWeight: "800", textAlign: "center", marginBottom: 8 }}>{msg}</Text> : null}
        <View style={{ flexDirection: "row", gap: 8 }}>
          <Bouton titre={t("partager")} icone={I.partager} onPress={() => action("partager")} />
          <Pressable accessibilityLabel={t("photos")} onPress={() => action("photos")} style={({ pressed }) => [carre, pressed && { opacity: 0.8 }]}><Icone d={I.photo} c={C.bleu} t={24} /></Pressable>
          <Pressable accessibilityLabel={t("enregistrer")} onPress={() => action("garder")} style={({ pressed }) => [carre, pressed && { opacity: 0.8 }]}><Icone d={I.enregistrer} c={C.bleu} t={24} /></Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
const carre = { width: 52, height: 52, borderRadius: 14, backgroundColor: C.pale, alignItems: "center" as const, justifyContent: "center" as const };
const log = { width: 54, height: 54, borderRadius: 14, borderWidth: 2, borderColor: C.ligne, backgroundColor: C.blanc, alignItems: "center" as const, justifyContent: "center" as const };
const logOn = { borderColor: C.bleu };
