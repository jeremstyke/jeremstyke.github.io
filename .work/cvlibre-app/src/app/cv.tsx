// Le formulaire du CV : import d'un ancien CV, coordonnées, expériences, diplômes, compétences, langues, loisirs
import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { File } from "expo-file-system";
import { router } from "expo-router";
import { useRef, useState } from "react";
import { Alert, Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { TEMPLATES, TEMPLATES_TOUS } from "../lib/cvgen";
import { debloquer, useDebloques } from "../lib/premium";
import { lireAncienCV } from "../lib/ia";
import { blankEdu, blankExp, blankLang, cvStore, type CV } from "../lib/store";
import { C, COULEURS, COULEURS_TOUTES } from "../lib/theme";
import { Aide, Bouton, Carte, Champ, Section } from "../lib/ui";

async function reduire(uri: string, w?: number) {
  const ctx = ImageManipulator.manipulate(uri);
  if ((w || 9999) > 1600) ctx.resize({ width: 1600 });
  const img = await ctx.renderAsync();
  return (await img.saveAsync({ format: SaveFormat.JPEG, compress: 0.82, base64: true })).base64 || "";
}

// Niveaux de langue proposés (choix en un geste au lieu d'un texte libre).
const NIVEAUX = ["Langue maternelle", "Bilingue", "Courant", "Intermédiaire", "Notions"];

export default function EcranCV() {
  const ins = useSafeAreaInsets();
  const [cv, maj] = cvStore.use();
  const debloques = useDebloques();
  const [lecture, setLecture] = useState(false);
  const [msg, setMsg] = useState("");
  const avant = useRef<CV | null>(null);
  const [annulable, setAnnulable] = useState(false);

  async function importer(source: "fichier" | "photo") {
    try {
      let file: { type: string; data: string } | null = null;
      if (source === "fichier") {
        const r = await DocumentPicker.getDocumentAsync({ type: ["application/pdf", "image/*"], copyToCacheDirectory: true });
        if (r.canceled || !r.assets?.[0]) return;
        const a = r.assets[0];
        if ((a.mimeType || "").includes("pdf") || a.name.toLowerCase().endsWith(".pdf")) {
          if ((a.size || 0) > 4_000_000) { setMsg("Ce PDF est trop lourd (4 Mo au maximum)."); return; }
          file = { type: "application/pdf", data: await new File(a.uri).base64() };
        } else file = { type: "image/jpeg", data: await reduire(a.uri) };
      } else {
        const p = await ImagePicker.requestCameraPermissionsAsync();
        if (!p.granted) { setMsg("Autorisez l'appareil photo dans les Réglages pour photographier votre CV."); return; }
        const r = await ImagePicker.launchCameraAsync({ mediaTypes: ["images"], quality: 1 });
        if (r.canceled || !r.assets?.[0]) return;
        file = { type: "image/jpeg", data: await reduire(r.assets[0].uri, r.assets[0].width) };
      }
      setLecture(true); setMsg("Lecture de votre CV, 5 à 15 secondes...");
      const res = await lireAncienCV(file, cvStore.get());
      setLecture(false);
      if (res.error || !res.cv) { setMsg(res.error || "La lecture n'a pas marché."); return; }
      avant.current = cvStore.get(); cvStore.set(res.cv); setAnnulable(true);
      setMsg("C'est rempli. Relisez tout et corrigez : la lecture automatique peut se tromper." + (typeof res.left === "number" ? ` Il vous reste ${res.left} essai${res.left > 1 ? "s" : ""} aujourd'hui.` : ""));
    } catch { setLecture(false); setMsg("Impossible de lire ce fichier. Essayez un PDF ou une photo nette."); }
  }

  async function photoProfil() {
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], allowsEditing: true, aspect: [1, 1], quality: 1 });
    if (r.canceled || !r.assets?.[0]) return;
    const ctx = ImageManipulator.manipulate(r.assets[0].uri); ctx.resize({ width: 400 });
    const img = await ctx.renderAsync(); const sv = await img.saveAsync({ format: SaveFormat.JPEG, compress: 0.8, base64: true });
    maj({ photo: "data:image/jpeg;base64," + sv.base64 });
  }

  const majListe = <K extends "exp" | "edu" | "langs">(k: K, i: number, champ: string, v: string) => { const l: any[] = [...(cv as any)[k]]; l[i] = { ...l[i], [champ]: v }; maj({ [k]: l } as any); };
  const ajouter = (k: "exp" | "edu" | "langs") => maj({ [k]: [...(cv as any)[k], k === "exp" ? blankExp() : k === "edu" ? blankEdu() : blankLang()] } as any);
  const retirer = (k: "exp" | "edu" | "langs", i: number) => { const l = [...(cv as any)[k]]; l.splice(i, 1); maj({ [k]: l.length ? l : [k === "exp" ? blankExp() : k === "edu" ? blankEdu() : blankLang()] } as any); };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined} keyboardVerticalOffset={90}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: ins.bottom + 110 }} keyboardShouldPersistTaps="handled">
        <Carte style={{ borderColor: C.bleu, backgroundColor: C.bleuPale }}>
          <Text style={{ fontSize: 19, fontWeight: "800", color: C.encre }}>Vous avez déjà un CV ? Importez-le</Text>
          <Aide style={{ marginBottom: 12 }}>Il est lu automatiquement et remplit les cases. Gratuit, 10 fois par jour. Votre ancien CV est lu par une IA, puis il n'est pas conservé.</Aide>
          <Bouton titre="Choisir un PDF ou une image" onPress={() => importer("fichier")} charge={lecture} />
          <Bouton titre="Photographier mon CV" type="contour" onPress={() => importer("photo")} desactive={lecture} style={{ marginTop: 10 }} />
          {msg ? <Aide style={{ marginTop: 10, color: C.encre }}>{msg}</Aide> : null}
          {annulable ? <Bouton titre="Annuler l'import" type="lien" onPress={() => { if (avant.current) cvStore.set(avant.current); setAnnulable(false); setMsg("Votre CV d'avant est de retour."); }} /> : null}
        </Carte>

        <Carte>
          <Text style={{ fontSize: 17, fontWeight: "800", color: C.encre, marginBottom: 10 }}>Modèle</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
            {TEMPLATES_TOUS.map(([k, n]) => { const verrou = !debloques.has("tpl:" + k) && !TEMPLATES.some(([g]) => g === k); return (
              <Pressable key={k} accessibilityRole="button" accessibilityLabel={n + (verrou ? ", premium, se débloque avec une vidéo" : "")} accessibilityState={{ selected: cv.tpl === k }} onPress={async () => { if (!verrou || (await debloquer("tpl:" + k, "Modèle " + n))) maj({ tpl: k }); }} style={{ paddingHorizontal: 16, minHeight: 42, justifyContent: "center", borderRadius: 21, marginRight: 8, borderWidth: 2, borderColor: C.bleu, backgroundColor: cv.tpl === k ? C.bleu : C.blanc }}>
                <Text style={{ color: cv.tpl === k ? C.blanc : C.bleu, fontWeight: "700", fontSize: 15 }}>{verrou ? "🔒 " : ""}{n}</Text>
              </Pressable>
            ); })}
          </ScrollView>
          <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
            {COULEURS_TOUTES.map(([c, n]) => { const verrou = !debloques.has("couleur:" + c) && !COULEURS.some(([g]) => g === c); return (
              <Pressable key={c} accessibilityRole="button" accessibilityLabel={"Couleur " + n + (verrou ? ", premium, se débloque avec une vidéo" : "")} accessibilityState={{ selected: cv.accent === c }} onPress={async () => { if (!verrou || (await debloquer("couleur:" + c, "Couleur " + n))) maj({ accent: c }); }} style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: c, borderWidth: cv.accent === c ? 3 : 0, borderColor: C.encre, alignItems: "center", justifyContent: "center", opacity: verrou ? 0.55 : 1 }}>{verrou ? <Text style={{ fontSize: 12 }}>🔒</Text> : null}</Pressable>
            ); })}
          </View>
        </Carte>

        <Section titre="1. Vos coordonnées" ouvert>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 14, marginBottom: 14 }}>
            {cv.photo ? <Image source={{ uri: cv.photo }} style={{ width: 64, height: 64, borderRadius: 32 }} /> : <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: "#eef1f6" }} />}
            <Bouton titre={cv.photo ? "Changer la photo" : "Ajouter une photo"} type="contour" onPress={photoProfil} style={{ flex: 1, minHeight: 44 }} />
          </View>
          {cv.photo ? <Bouton titre="Retirer la photo" type="lien" onPress={() => maj({ photo: "" })} /> : null}
          <Champ label="Prénom et nom" value={cv.name} onChangeText={(v) => maj({ name: v })} placeholder="Ex. Camille Martin" textContentType="name" />
          <Champ label="Poste visé" value={cv.title} onChangeText={(v) => maj({ title: v })} placeholder="Ex. Vendeuse, Comptable, Cariste" />
          <Champ label="E-mail" value={cv.email} onChangeText={(v) => maj({ email: v })} placeholder="Ex. camille.martin@gmail.com" keyboardType="email-address" autoCapitalize="none" textContentType="emailAddress" />
          <Champ label="Téléphone" value={cv.phone} onChangeText={(v) => maj({ phone: v })} placeholder="Ex. 06 12 34 56 78" keyboardType="phone-pad" textContentType="telephoneNumber" />
          <Champ label="Ville" value={cv.city} onChangeText={(v) => maj({ city: v })} placeholder="Ex. Lyon" aide="Inutile de mettre votre adresse complète." />
          <Champ label="Lien LinkedIn (facultatif)" value={cv.link} onChangeText={(v) => maj({ link: v })} placeholder="Ex. linkedin.com/in/camille-martin" autoCapitalize="none" />
        </Section>

        <Section titre="2. En quelques mots" ouvert>
          <Champ label="Présentez-vous en 2 ou 3 phrases" value={cv.summary} onChangeText={(v) => maj({ summary: v })} multiline placeholder="Ex. Vendeuse depuis 3 ans, j'aime le contact client. Je cherche un CDI dans le commerce." />
        </Section>

        <Section titre="3. Vos expériences" ouvert>
          {cv.exp.map((e, i) => (
            <View key={i} style={{ borderTopWidth: i ? 1 : 0, borderColor: C.trait, paddingTop: i ? 14 : 0 }}>
              <Champ label="Poste" value={e.role} onChangeText={(v) => majListe("exp", i, "role", v)} placeholder="Ex. Vendeur, Serveuse" />
              <Champ label="Entreprise" value={e.company} onChangeText={(v) => majListe("exp", i, "company", v)} placeholder="Ex. Carrefour" />
              <Champ label="Ville" value={e.city} onChangeText={(v) => majListe("exp", i, "city", v)} placeholder="Ex. Lyon" />
              <View style={{ flexDirection: "row", gap: 10 }}>
                <View style={{ flex: 1 }}><Champ label="Début" value={e.from} onChangeText={(v) => majListe("exp", i, "from", v)} placeholder="Ex. 2022" /></View>
                <View style={{ flex: 1 }}><Champ label="Fin" value={e.to} onChangeText={(v) => majListe("exp", i, "to", v)} placeholder="Ex. Aujourd'hui" /></View>
              </View>
              <Champ label="Missions (facultatif)" value={e.desc} onChangeText={(v) => majListe("exp", i, "desc", v)} multiline placeholder="Une mission par ligne, par exemple : Accueil et conseil des clients" />
              {cv.exp.length > 1 ? <Bouton titre="Retirer cette expérience" type="lien" onPress={() => retirer("exp", i)} /> : null}
            </View>
          ))}
          <Bouton titre="+ Ajouter une expérience" type="contour" onPress={() => ajouter("exp")} />
        </Section>

        <Section titre="4. Vos diplômes" ouvert>
          {cv.edu.map((e, i) => (
            <View key={i} style={{ borderTopWidth: i ? 1 : 0, borderColor: C.trait, paddingTop: i ? 14 : 0 }}>
              <Champ label="Diplôme ou formation" value={e.degree} onChangeText={(v) => majListe("edu", i, "degree", v)} placeholder="Ex. Bac pro commerce, BTS" />
              <Champ label="École" value={e.school} onChangeText={(v) => majListe("edu", i, "school", v)} placeholder="Ex. Lycée Jean Moulin, Lyon" />
              <View style={{ flexDirection: "row", gap: 10 }}>
                <View style={{ flex: 1 }}><Champ label="Début" value={e.from} onChangeText={(v) => majListe("edu", i, "from", v)} placeholder="Ex. 2021" /></View>
                <View style={{ flex: 1 }}><Champ label="Fin" value={e.to} onChangeText={(v) => majListe("edu", i, "to", v)} placeholder="Ex. 2023" /></View>
              </View>
              {cv.edu.length > 1 ? <Bouton titre="Retirer ce diplôme" type="lien" onPress={() => retirer("edu", i)} /> : null}
            </View>
          ))}
          <Bouton titre="+ Ajouter un diplôme" type="contour" onPress={() => ajouter("edu")} />
        </Section>

        <Section titre="5. Ce que vous savez faire" ouvert>
          <Champ label="Vos compétences, séparées par des virgules" value={cv.skills} onChangeText={(v) => maj({ skills: v })} multiline placeholder="Ex. Accueil client, Caisse, Excel, Permis B" />
        </Section>

        <Section titre="6. Langues (facultatif)">
          {cv.langs.map((l, i) => (
            <View key={i} style={{ marginBottom: 14 }}>
              <Champ label="Langue" value={l.name} onChangeText={(v) => majListe("langs", i, "name", v)} placeholder="Ex. Anglais" />
              <Text style={{ fontSize: 15, fontWeight: "700", color: C.encre, marginBottom: 8 }}>Niveau</Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                {NIVEAUX.map((n) => {
                  const on = l.level === n;
                  return <Pressable key={n} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => majListe("langs", i, "level", on ? "" : n)} style={{ paddingHorizontal: 14, minHeight: 40, justifyContent: "center", borderRadius: 20, borderWidth: 2, borderColor: C.bleu, backgroundColor: on ? C.bleu : C.blanc }}><Text style={{ color: on ? C.blanc : C.bleu, fontWeight: "700" }}>{n}</Text></Pressable>;
                })}
              </View>
              {cv.langs.length > 1 ? <Bouton titre="Retirer cette langue" type="lien" couleurTexte={C.rouge} onPress={() => retirer("langs", i)} style={{ alignSelf: "flex-start", marginTop: 4 }} /> : null}
            </View>
          ))}
          <Bouton titre="+ Ajouter une langue" type="contour" onPress={() => ajouter("langs")} />
        </Section>

        <Section titre="7. Loisirs (facultatif)">
          <Champ label="Vos loisirs" value={cv.hobbies} onChangeText={(v) => maj({ hobbies: v })} multiline placeholder="Ex. Football, cuisine, bénévolat" />
        </Section>

        <Bouton titre="Tout effacer et recommencer" type="danger" onPress={() => Alert.alert("Tout effacer ?", "Votre CV sera vidé sur ce téléphone.", [{ text: "Annuler", style: "cancel" }, { text: "Effacer", style: "destructive", onPress: () => cvStore.remplacer({ ...cvStore.get(), name: "", title: "", email: "", phone: "", city: "", link: "", summary: "", photo: "", exp: [blankExp()], edu: [blankEdu()], skills: "", langs: [blankLang()], hobbies: "" }) }])} style={{ marginTop: 6 }} />
      </ScrollView>
      <View style={{ position: "absolute", left: 16, right: 16, bottom: ins.bottom + 12 }}>
        <Bouton titre="Voir l'aperçu et le PDF" onPress={() => router.push("/apercu")} />
      </View>
    </KeyboardAvoidingView>
  );
}
