// Le formulaire du CV : import d'un ancien CV, coordonnées, expériences, diplômes, compétences, langues, loisirs
import { L, EN, PAYS, PAGE } from "../lib/i18n";
import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { File } from "expo-file-system";
import { router } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { Alert, Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View, useColorScheme } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { TEMPLATES, TEMPLATES_TOUS } from "../lib/cvgen";
import { lireAncienCV } from "../lib/ia";
import { blankEdu, blankExp, blankLang, cvStore, type CV } from "../lib/store";
import { useBanniereVisible } from "../lib/pub";
import { C, COULEURS, COULEURS_TOUTES } from "../lib/theme";
import { Aide, Bouton, Carte, Champ, Section } from "../lib/ui";
import { noterCV, type Zone } from "../lib/score";
import { stat } from "../lib/stats";

async function reduire(uri: string, w?: number) {
  const ctx = ImageManipulator.manipulate(uri);
  if ((w || 9999) > 1600) ctx.resize({ width: 1600 });
  const img = await ctx.renderAsync();
  return (await img.saveAsync({ format: SaveFormat.JPEG, compress: 0.82, base64: true })).base64 || "";
}

// Niveaux de langue proposés (choix en un geste au lieu d'un texte libre).
const NIVEAUX = EN ? ["Native", "Bilingual", "Fluent", "Intermediate", "Basic"] : ["Langue maternelle", "Bilingue", "Courant", "Intermédiaire", "Notions"];

export default function EcranCV() {
  useColorScheme(); // redessine l'écran quand le mode sombre change
  const ins = useSafeAreaInsets();
  const ban = useBanniereVisible();
  const [cv, maj] = cvStore.use();
  const [lecture, setLecture] = useState(false);
  const [msg, setMsg] = useState("");
  const avant = useRef<CV | null>(null);
  const [annulable, setAnnulable] = useState(false);
  // 1.5 (21 déc 2026, Jeremy) : note du CV sur 100 et 3 conseils, comme sur cvlibre.com. Toucher un conseil ouvre la bonne section.
  const scroll = useRef<any>(null);
  const posY = useRef<Record<string, number>>({});
  const [signaux, setSignaux] = useState<Record<string, number>>({});
  const note = useMemo(() => noterCV(cv), [cv]);
  const noteVue = useRef(false);
  const [conseilsOuverts, setConseilsOuverts] = useState(false);
  useEffect(() => { if (note && !noteVue.current) { noteVue.current = true; stat("score_vu", "/cv", String(note.n)); } }, [note]);
  function allerA(z: Zone) {
    stat("score_conseil", "/cv"); setConseilsOuverts(false);
    setSignaux((x) => ({ ...x, [z]: (x[z] || 0) + 1 }));
    setTimeout(() => { const y = posY.current[z]; if (y != null) scroll.current?.scrollTo({ y: Math.max(0, y - 8), animated: true }); }, 120);
  }
  const zone = (z: Zone) => ({ signal: signaux[z], onLayout: (y: number) => { posY.current[z] = y; } });

  async function importer(source: "fichier" | "photo") {
    try {
      let file: { type: string; data: string } | null = null;
      if (source === "fichier") {
        const r = await DocumentPicker.getDocumentAsync({ type: ["application/pdf", "image/*"], copyToCacheDirectory: true });
        if (r.canceled || !r.assets?.[0]) return;
        const a = r.assets[0];
        if ((a.mimeType || "").includes("pdf") || a.name.toLowerCase().endsWith(".pdf")) {
          if ((a.size || 0) > 4_000_000) { setMsg(L("Ce PDF est trop lourd (4 Mo au maximum).", "This PDF is too large (4 MB maximum).")); return; }
          file = { type: "application/pdf", data: await new File(a.uri).base64() };
        } else file = { type: "image/jpeg", data: await reduire(a.uri) };
      } else {
        const p = await ImagePicker.requestCameraPermissionsAsync();
        if (!p.granted) { setMsg(L("Autorisez l'appareil photo dans les Réglages pour photographier votre CV.", "Allow the camera in Settings to take a photo of your resume.")); return; }
        const r = await ImagePicker.launchCameraAsync({ mediaTypes: ["images"], quality: 1 });
        if (r.canceled || !r.assets?.[0]) return;
        file = { type: "image/jpeg", data: await reduire(r.assets[0].uri, r.assets[0].width) };
      }
      setLecture(true); setMsg(L("Lecture de votre CV, 5 à 15 secondes...", "Reading your resume, 5 to 15 seconds..."));
      const res = await lireAncienCV(file, cvStore.get());
      setLecture(false);
      if (res.error || !res.cv) { setMsg(res.error || L("La lecture n'a pas marché.", "Reading failed.")); return; }
      avant.current = cvStore.get(); cvStore.set(res.cv); setAnnulable(true);
      setMsg(L("C'est rempli. Relisez tout et corrigez : la lecture automatique peut se tromper.", "Done. Read everything and fix it: automatic reading can make mistakes.") + (typeof res.left === "number" ? L(` Il vous reste ${res.left} essai${res.left > 1 ? "s" : ""} aujourd'hui.`, ` You have ${res.left} ${res.left > 1 ? "tries" : "try"} left today.`) : ""));
    } catch { setLecture(false); setMsg(L("Impossible de lire ce fichier. Essayez un PDF ou une photo nette.", "Unable to read this file. Try a PDF or a sharp photo.")); }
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
      <ScrollView ref={scroll} contentContainerStyle={{ padding: 16, paddingBottom: 24 }} keyboardShouldPersistTaps="handled">
        <Carte style={{ borderColor: C.bleu, backgroundColor: C.bleuPale }}>
          <Text style={{ fontSize: 19, fontWeight: "800", color: C.encre }}>{L("Vous avez déjà un CV ? Importez-le", "Already have a resume? Import it")}</Text>
          <Aide style={{ marginBottom: 12 }}>{L("Il est lu automatiquement et remplit les cases. Gratuit, 10 fois par jour. Votre ancien CV est lu par une IA, puis il n'est pas conservé.", "It is read automatically and fills in the form. Free, 10 times a day. Your old resume is read by an AI, then it is not kept.")}</Aide>
          <Bouton titre={L("Choisir un PDF ou une image", "Choose a PDF or an image")} onPress={() => importer("fichier")} charge={lecture} />
          <Bouton titre={L("Photographier mon CV", "Take a photo of my resume")} type="contour" onPress={() => importer("photo")} desactive={lecture} style={{ marginTop: 10 }} />
          {msg ? <Aide style={{ marginTop: 10, color: C.encre }}>{msg}</Aide> : null}
          {annulable ? <Bouton titre={L("Annuler l'import", "Undo the import")} type="lien" onPress={() => { if (avant.current) cvStore.set(avant.current); setAnnulable(false); setMsg(L("Votre CV d'avant est de retour.", "Your previous resume is back.")); }} /> : null}
        </Carte>

        <Carte>
          <Text style={{ fontSize: 17, fontWeight: "800", color: C.encre, marginBottom: 10 }}>{L("Modèle", "Template")}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
            {TEMPLATES.map(([k, n0]) => { const verrou = false; const n = EN ? ({ classique: "Classic", moderne: "Modern", sobre: "Simple", chrono: "Timeline" } as Record<string, string>)[k] || n0 : n0; return (
              <Pressable key={k} accessibilityRole="button" accessibilityLabel={n + (verrou ? ", premium, se débloque avec une vidéo" : "")} accessibilityState={{ selected: cv.tpl === k }} onPress={() => maj({ tpl: k })} style={{ paddingHorizontal: 16, minHeight: 42, justifyContent: "center", borderRadius: 21, marginRight: 8, borderWidth: 2, borderColor: C.bleu, backgroundColor: cv.tpl === k ? C.bleuFond : C.carte }}>
                <Text style={{ color: cv.tpl === k ? C.blanc : C.bleu, fontWeight: "700", fontSize: 15 }}>{verrou ? "🔒 " : ""}{n}</Text>
              </Pressable>
            ); })}
          </ScrollView>
          <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
            {COULEURS.map(([c, n]) => { const verrou = false; return (
              <Pressable key={c} accessibilityRole="button" accessibilityLabel={L("Couleur ", "Color ") + n + (verrou ? ", premium, se débloque avec une vidéo" : "")} accessibilityState={{ selected: cv.accent === c }} onPress={() => maj({ accent: c })} style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: c, borderWidth: cv.accent === c ? 3 : 0, borderColor: C.encre, alignItems: "center", justifyContent: "center", opacity: verrou ? 0.55 : 1 }}>{verrou ? <Text style={{ fontSize: 12 }}>🔒</Text> : null}</Pressable>
            ); })}
          </View>
        </Carte>

        <Section titre={L("1. Vos coordonnées", "1. Contact details")} ouvert {...zone("coord")}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 14, marginBottom: 14 }}>
            {cv.photo ? <Image source={{ uri: cv.photo }} style={{ width: 64, height: 64, borderRadius: 32 }} /> : <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: C.champ }} />}
            <Bouton titre={cv.photo ? L("Changer la photo", "Change photo") : L("Ajouter une photo", "Add a photo")} type="contour" onPress={photoProfil} style={{ flex: 1, minHeight: 44 }} />
          </View>
          {cv.photo ? <Bouton titre={L("Retirer la photo", "Remove photo")} type="lien" onPress={() => maj({ photo: "" })} /> : null}
          <Champ label={L("Prénom et nom", "Full name")} value={cv.name} onChangeText={(v) => maj({ name: v })} placeholder={L("Ex. Camille Martin", "E.g. Jordan Taylor")} textContentType="name" />
          <Champ label={L("Poste visé", "Target job title")} value={cv.title} onChangeText={(v) => maj({ title: v })} placeholder={L("Ex. Vendeuse, Comptable, Cariste", "E.g. Cashier, Accountant, Forklift Operator")} />
          <Champ label={L("E-mail", "Email")} value={cv.email} onChangeText={(v) => maj({ email: v })} placeholder={L("Ex. camille.martin@gmail.com", "E.g. jordan.taylor@gmail.com")} keyboardType="email-address" autoCapitalize="none" textContentType="emailAddress" />
          <Champ label={L("Téléphone", "Phone")} value={cv.phone} onChangeText={(v) => maj({ phone: v })} placeholder={L("Ex. 06 12 34 56 78", "E.g. (555) 123-4567")} keyboardType="phone-pad" textContentType="telephoneNumber" />
          <Champ label={L("Ville", "City and state")} value={cv.city} onChangeText={(v) => maj({ city: v })} placeholder={L("Ex. Lyon", "E.g. Austin, TX")} aide={L("Inutile de mettre votre adresse complète.", "No need for your full street address.")} />
          <Champ label={L("Lien LinkedIn (facultatif)", "LinkedIn link (optional)")} value={cv.link} onChangeText={(v) => maj({ link: v })} placeholder={L("Ex. linkedin.com/in/camille-martin", "E.g. linkedin.com/in/jordan-taylor")} autoCapitalize="none" />
        </Section>

        <Section titre={L("2. En quelques mots", "2. Summary")} ouvert {...zone("resume")}>
          <Champ label={L("Présentez-vous en 2 ou 3 phrases", "Describe yourself in 2 or 3 sentences")} value={cv.summary} onChangeText={(v) => maj({ summary: v })} multiline placeholder={L("Ex. Vendeuse depuis 3 ans, j'aime le contact client. Je cherche un CDI dans le commerce.", "E.g. Sales associate with 3 years of experience who enjoys helping customers. Looking for a full-time retail job.")} />
        </Section>

        <Section titre={L("3. Vos expériences", "3. Work experience")} ouvert {...zone("exp")}>
          {cv.exp.map((e, i) => (
            <View key={i} style={{ borderTopWidth: i ? 1 : 0, borderColor: C.trait, paddingTop: i ? 14 : 0 }}>
              <Champ label={L("Poste", "Job title")} value={e.role} onChangeText={(v) => majListe("exp", i, "role", v)} placeholder={L("Ex. Vendeur, Serveuse", "E.g. Sales Associate, Server")} />
              <Champ label={L("Entreprise", "Company")} value={e.company} onChangeText={(v) => majListe("exp", i, "company", v)} placeholder={L("Ex. Carrefour", "E.g. Riverside Market")} />
              <Champ label={L("Ville", "City")} value={e.city} onChangeText={(v) => majListe("exp", i, "city", v)} placeholder={L("Ex. Lyon", "E.g. Austin, TX")} />
              <View style={{ flexDirection: "row", gap: 10 }}>
                <View style={{ flex: 1 }}><Champ label={L("Début", "Start")} value={e.from} onChangeText={(v) => majListe("exp", i, "from", v)} placeholder={L("Ex. 2022", "E.g. Sep 2022")} /></View>
                <View style={{ flex: 1 }}><Champ label={L("Fin", "End")} value={e.to} onChangeText={(v) => majListe("exp", i, "to", v)} placeholder={L("Ex. Aujourd'hui", "E.g. Present")} /></View>
              </View>
              <Champ label={L("Missions (facultatif)", "Duties and achievements (optional)")} value={e.desc} onChangeText={(v) => majListe("exp", i, "desc", v)} multiline placeholder={L("Une mission par ligne, par exemple : Accueil et conseil des clients", "One per line, for example: Helped customers find products")} />
              {cv.exp.length > 1 ? <Bouton titre={L("Retirer cette expérience", "Remove this job")} type="lien" onPress={() => retirer("exp", i)} /> : null}
            </View>
          ))}
          <Bouton titre={L("+ Ajouter une expérience", "+ Add a job")} type="contour" onPress={() => ajouter("exp")} />
        </Section>

        <Section titre={L("4. Vos diplômes", "4. Education")} ouvert {...zone("edu")}>
          {cv.edu.map((e, i) => (
            <View key={i} style={{ borderTopWidth: i ? 1 : 0, borderColor: C.trait, paddingTop: i ? 14 : 0 }}>
              <Champ label={L("Diplôme ou formation", "Degree or diploma")} value={e.degree} onChangeText={(v) => majListe("edu", i, "degree", v)} placeholder={L("Ex. Bac pro commerce, BTS", "E.g. High School Diploma, Associate Degree")} />
              <Champ label={L("École", "School")} value={e.school} onChangeText={(v) => majListe("edu", i, "school", v)} placeholder={L("Ex. Lycée Jean Moulin, Lyon", "E.g. Lincoln High School, Austin, TX")} />
              <View style={{ flexDirection: "row", gap: 10 }}>
                <View style={{ flex: 1 }}><Champ label={L("Début", "Start")} value={e.from} onChangeText={(v) => majListe("edu", i, "from", v)} placeholder={L("Ex. 2021", "E.g. 2021")} /></View>
                <View style={{ flex: 1 }}><Champ label={L("Fin", "End")} value={e.to} onChangeText={(v) => majListe("edu", i, "to", v)} placeholder={L("Ex. 2023", "E.g. 2023")} /></View>
              </View>
              {cv.edu.length > 1 ? <Bouton titre={L("Retirer ce diplôme", "Remove this degree")} type="lien" onPress={() => retirer("edu", i)} /> : null}
            </View>
          ))}
          <Bouton titre={L("+ Ajouter un diplôme", "+ Add a degree")} type="contour" onPress={() => ajouter("edu")} />
        </Section>

        <Section titre={L("5. Ce que vous savez faire", "5. Skills")} ouvert {...zone("skills")}>
          <Champ label={L("Vos compétences, séparées par des virgules", "Your skills, separated by commas")} value={cv.skills} onChangeText={(v) => maj({ skills: v })} multiline placeholder={L("Ex. Accueil client, Caisse, Excel, Permis B", "E.g. Customer service, Cash handling, Excel, Bilingual Spanish")} />
        </Section>

        <Section titre={L("6. Langues (facultatif)", "6. Languages (optional)")} {...zone("langs")}>
          {cv.langs.map((l, i) => (
            <View key={i} style={{ marginBottom: 14 }}>
              <Champ label={L("Langue", "Language")} value={l.name} onChangeText={(v) => majListe("langs", i, "name", v)} placeholder={L("Ex. Anglais", "E.g. Spanish")} />
              <Text style={{ fontSize: 15, fontWeight: "700", color: C.encre, marginBottom: 8 }}>{L("Niveau", "Level")}</Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                {NIVEAUX.map((n) => {
                  const on = l.level === n;
                  return <Pressable key={n} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => majListe("langs", i, "level", on ? "" : n)} style={{ paddingHorizontal: 14, minHeight: 40, justifyContent: "center", borderRadius: 20, borderWidth: 2, borderColor: C.bleu, backgroundColor: on ? C.bleuFond : C.carte }}><Text style={{ color: on ? C.blanc : C.bleu, fontWeight: "700" }}>{n}</Text></Pressable>;
                })}
              </View>
              {cv.langs.length > 1 ? <Bouton titre={L("Retirer cette langue", "Remove this language")} type="lien" couleurTexte={C.rouge} onPress={() => retirer("langs", i)} style={{ alignSelf: "flex-start", marginTop: 4 }} /> : null}
            </View>
          ))}
          <Bouton titre={L("+ Ajouter une langue", "+ Add a language")} type="contour" onPress={() => ajouter("langs")} />
        </Section>

        <Section titre={L("7. Loisirs (facultatif)", "7. Interests (optional)")}>
          <Champ label={L("Vos loisirs", "Your interests")} value={cv.hobbies} onChangeText={(v) => maj({ hobbies: v })} multiline placeholder={L("Ex. Football, cuisine, bénévolat", "E.g. Soccer, cooking, volunteering")} />
        </Section>

        <Bouton titre={L("Tout effacer et recommencer", "Clear everything and start over")} type="danger" onPress={() => Alert.alert(L("Tout effacer ?", "Clear everything?"), L("Votre CV sera vidé sur ce téléphone.", "Your resume will be cleared on this phone."), [{ text: L("Annuler", "Cancel"), style: "cancel" }, { text: L("Effacer", "Clear"), style: "destructive", onPress: () => cvStore.remplacer({ ...cvStore.get(), name: "", title: "", email: "", phone: "", city: "", link: "", summary: "", photo: "", exp: [blankExp()], edu: [blankEdu()], skills: "", langs: [blankLang()], hobbies: "" }) }])} style={{ marginTop: 6 }} />
      </ScrollView>
      <View style={{ paddingHorizontal: 16, paddingTop: 10, paddingBottom: ban ? 10 : ins.bottom + 10, backgroundColor: C.fond, borderTopWidth: 1, borderTopColor: C.traitFort }}>
        {/* 1.5 (21 déc 2026, Jeremy) : la note reste visible en bas, au-dessus du bouton ; toucher ouvre les conseils. */}
        {note ? (
          <View style={{ marginBottom: 10 }}>
            <Pressable accessibilityRole="button" accessibilityState={{ expanded: conseilsOuverts }} accessibilityLabel={L("Note de votre CV : ", "Your resume score: ") + note.n + L(" sur 100. ", " out of 100. ") + note.avis} onPress={() => setConseilsOuverts(!conseilsOuverts)} style={{ flexDirection: "row", alignItems: "center", gap: 10, minHeight: 40 }}>
              <View style={{ width: 40, height: 40, borderRadius: 20, borderWidth: 4, borderColor: note.n >= 80 ? C.vert : note.n >= 55 ? C.alerte : C.rouge, alignItems: "center", justifyContent: "center" }}>
                <Text style={{ fontSize: 14, fontWeight: "800", color: C.encre }}>{note.n}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 15, fontWeight: "800", color: C.encre }} numberOfLines={1}>{L("Note du CV : ", "Resume score: ") + note.n + "/100"}</Text>
                <Text style={{ fontSize: 13, color: C.encre2 }} numberOfLines={1}>{note.conseils.length ? (note.conseils.length + L(note.conseils.length > 1 ? " conseils pour l'améliorer" : " conseil pour l'améliorer", note.conseils.length > 1 ? " tips to improve it" : " tip to improve it")) : note.avis}</Text>
              </View>
              {note.conseils.length ? <Text style={{ fontSize: 20, color: C.bleu, fontWeight: "700" }}>{conseilsOuverts ? "▾" : "▴"}</Text> : null}
            </Pressable>
            {conseilsOuverts ? note.conseils.map((c, i) => (
              <Pressable key={i} accessibilityRole="button" accessibilityHint={L("Ouvre la partie à compléter", "Opens the part to complete")} onPress={() => allerA(c.zone)} style={({ pressed }) => ({ flexDirection: "row", gap: 8, marginTop: 6, padding: 10, borderRadius: 10, backgroundColor: pressed ? C.bleuPale : C.appui })}>
                <Text style={{ fontWeight: "800", color: C.alerte, fontSize: 15 }}>{i + 1}.</Text>
                <Text style={{ flex: 1, fontSize: 15, lineHeight: 21, color: C.encre }}>{c.texte}</Text>
              </Pressable>
            )) : null}
          </View>
        ) : null}
        <Bouton titre={L("Voir l'aperçu et le PDF", "Preview and download")} onPress={() => router.push("/apercu")} />
      </View>
    </KeyboardAvoidingView>
  );
}
