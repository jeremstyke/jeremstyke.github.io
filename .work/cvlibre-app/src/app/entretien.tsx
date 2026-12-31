// Entraînement à l'entretien (31 déc 2026, Jeremy) : comme sur cvlibre.com/entrainement-entretien/.
// L'IA pose 6 questions pour le poste visé, la personne répond (gros micro, clavier ou dictée), l'IA lit les questions et ses conseils à voix haute,
// puis reçoit une note, ce qui va, ce qu'il faut améliorer et un exemple. Rien n'est gardé sur le serveur.
import { L, EN } from "../lib/i18n";
import { useEffect, useRef, useState } from "react";
import * as Speech from "expo-speech";
import { ExpoSpeechRecognitionModule, useSpeechRecognitionEvent } from "expo-speech-recognition";
import * as Haptics from "expo-haptics";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { C, surTheme } from "../lib/theme";
import { Bouton, Champ } from "../lib/ui";
import { cvStore } from "../lib/store";
import { stat } from "../lib/stats";
import Svg, { Path } from "react-native-svg";
import { entretienAccès, entretienCommence, videoEntretien } from "../lib/pub";
import { Seance, ajouterSeance, lireSeances, supprimerSeance } from "../lib/historiqueEntretien";

const API = "https://cvlibre-ai-production.up.railway.app/interview";
const NIVEAUX: [string, string][] = EN ? [["entry level", "Entry-level"], ["a few years", "A few years"], ["experienced", "Experienced"]] : [["debutant", "Débutant"], ["quelques annees", "Quelques années"], ["experimente", "Expérimenté"]];
type Res = { q: string; score?: number; good?: string; improve?: string; example?: string; passee?: boolean };

async function appel(b: any) {
  try {
    const r = await fetch(API, { method: "POST", headers: { "content-type": "application/json", Origin: "https://cvlibre.com" }, body: JSON.stringify({ lang: EN ? "en" : "fr", ...b }) });
    return await r.json();
  } catch { return { error: "net" }; }
}
function erreur(e?: string) {
  if (e === "limit") return L("Vous vous êtes beaucoup entraîné aujourd'hui. Revenez demain.", "You have practiced a lot today. Come back tomorrow.");
  if (e === "busy") return L("L'entraînement est très demandé en ce moment. Réessayez un peu plus tard.", "Practice is very busy right now. Try again in a little while.");
  if (e === "net") return L("Pas de connexion. Vérifiez votre connexion et réessayez.", "No connection. Check your connection and try again.");
  return L("Un problème est survenu. Réessayez.", "Something went wrong. Try again.");
}

export default function Entretien() {
  const ins = useSafeAreaInsets();
  const [cv] = cvStore.use();
  const aCv = !!(cv.title || cv.summary || (cv.exp || []).some((x) => x && (x.role || x.desc)));
  const [poste, setPoste] = useState(cv.title || "");
  const [niveau, setNiveau] = useState(NIVEAUX[1][0]);
  const [offre, setOffre] = useState("");
  const [avecCv, setAvecCv] = useState(true);
  const [qs, setQs] = useState<string[]>([]);
  const [i, setI] = useState(0);
  const [rep, setRep] = useState("");
  const [res, setRes] = useState<Res[]>([]);
  const [fb, setFb] = useState<Res | null>(null);
  const [charge, setCharge] = useState(false);
  const [msg, setMsg] = useState("");
  const [fini, setFini] = useState(false);
  const scroll = useRef<any>(null);
  // 31 déc 2026 (Jeremy) : « Mes entraînements », historique sur le téléphone
  const [seances, setSeances] = useState<Seance[]>([]);
  const [vue, setVue] = useState<Seance | null>(null);
  useEffect(() => { lireSeances().then(setSeances); }, [fini]);
  // 31 déc 2026 (Jeremy) : gros micro pour répondre à voix haute, et l'IA lit les questions et ses conseils
  const LANGUE = EN ? "en-US" : "fr-FR";
  const [ecoute, setEcoute] = useState(false);
  const [voix, setVoix] = useState(true);
  const [parle, setParle] = useState(false);
  const base = useRef("");
  useSpeechRecognitionEvent("start", () => setEcoute(true));
  useSpeechRecognitionEvent("end", () => setEcoute(false));
  useSpeechRecognitionEvent("result", (e) => { const t = e.results[0]?.transcript || ""; setRep((base.current ? base.current + " " : "") + t); });
  useSpeechRecognitionEvent("error", (e) => { setEcoute(false); if (e.error === "not-allowed") setMsg(L("Autorisez le micro et la reconnaissance vocale pour CVLibre dans Réglages.", "Allow the microphone and speech recognition for CVLibre in Settings.")); });
  function lire(t: string) {
    if (!t) return;
    Speech.stop(); setParle(true);
    Speech.speak(t, { language: LANGUE, rate: 0.98, onDone: () => setParle(false), onStopped: () => setParle(false), onError: () => setParle(false) });
  }
  function silence() { Speech.stop(); setParle(false); }
  async function micro() {
    if (ecoute) { ExpoSpeechRecognitionModule.stop(); return; }
    silence(); setMsg("");
    const p = await ExpoSpeechRecognitionModule.requestPermissionsAsync().catch(() => ({ granted: false }));
    if (!p.granted) { setMsg(L("Autorisez le micro et la reconnaissance vocale pour CVLibre dans Réglages.", "Allow the microphone and speech recognition for CVLibre in Settings.")); return; }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    base.current = rep.trim();
    ExpoSpeechRecognitionModule.start({ lang: LANGUE, interimResults: true, continuous: true, addsPunctuation: true });
  }
  // La question est lue à voix haute quand elle s'affiche
  useEffect(() => { if (voix && qs[i] && !fini) lire(qs[i]); }, [qs, i]);
  useEffect(() => () => { Speech.stop(); try { ExpoSpeechRecognitionModule.abort(); } catch {} }, []);

  function resumeCv() {
    if (!aCv || !avecCv) return "";
    let t = [cv.title, cv.summary].filter(Boolean).join(". ");
    (cv.exp || []).slice(0, 4).forEach((x) => { if (x && (x.role || x.company)) t += "\n" + [x.role, x.company, x.from, x.to].filter(Boolean).join(", ") + (x.desc ? ": " + String(x.desc).slice(0, 300) : ""); });
    (cv.edu || []).slice(0, 2).forEach((x) => { if (x && x.degree) t += "\n" + x.degree; });
    if (cv.skills) t += "\n" + cv.skills;
    return t.slice(0, 3000);
  }
  const [acces, setAcces] = useState<"libre" | "video">("libre");
  useEffect(() => { entretienAccès().then(setAcces); }, [qs.length, fini]);
  async function commencer() {
    if (poste.trim().length < 2) { setMsg(L("Indiquez le poste pour lequel vous vous préparez.", "Enter the job you are preparing for.")); return; }
    if ((await entretienAccès()) === "video") {
      setMsg(L("Chargement de la vidéo…", "Loading the video…"));
      const r = await videoEntretien();
      if (r === "pasfini") { setMsg(L("Regardez la vidéo jusqu'au bout pour débloquer l'entraînement.", "Watch the video to the end to unlock practice.")); return; }
      setAcces("libre");
    }
    setCharge(true); setMsg("");
    const j = await appel({ action: "start", job: poste.trim(), level: niveau, ad: offre.trim(), cv: resumeCv() });
    setCharge(false);
    if (!j || !Array.isArray(j.questions)) { setMsg(erreur(j && j.error)); return; }
    stat("int_start", "/entretien"); entretienCommence();
    setQs(j.questions); setI(0); setRes([]); setFb(null); setRep(""); setFini(false);
    setTimeout(() => scroll.current?.scrollTo({ y: 0, animated: true }), 50);
  }
  async function valider() {
    if (ecoute) { try { ExpoSpeechRecognitionModule.stop(); } catch {} }
    if (rep.trim().length < 3) { setMsg(L("Écrivez ou dictez d'abord votre réponse.", "Type or dictate your answer first.")); return; }
    setCharge(true); setMsg("");
    const j = await appel({ action: "feedback", job: poste.trim(), question: qs[i], answer: rep.trim() });
    setCharge(false);
    if (!j || !j.score) { setMsg(erreur(j && j.error)); return; }
    const r: Res = { q: qs[i], score: j.score, good: j.good, improve: j.improve, example: j.example };
    stat("int_answer", "/entretien", String(j.score));
    setFb(r); setRes([...res, r]);
    if (voix) lire([r.good, r.improve].filter(Boolean).join(" "));
  }
  function suivante(passer?: boolean) {
    const r = passer ? [...res, { q: qs[i], passee: true }] : res;
    if (passer) setRes(r);
    setFb(null); setRep(""); setMsg(""); silence();
    if (i + 1 < qs.length) { setI(i + 1); setTimeout(() => scroll.current?.scrollTo({ y: 0, animated: true }), 50); }
    else {
      setFini(true); stat("int_done", "/entretien");
      const n = r.filter((x) => x.score);
      if (n.length) ajouterSeance({ poste: poste.trim(), niveau, moyenne: Math.round(n.reduce((a, x) => a + (x.score || 0), 0) / n.length * 10) / 10, items: r }).then(() => lireSeances().then(setSeances));
    }
  }
  const notes = res.filter((r) => r.score);
  const moyenne = notes.length ? Math.round(notes.reduce((a, r) => a + (r.score || 0), 0) / notes.length * 10) / 10 : 0;

  if (vue) return (
    <ScrollView style={{ flex: 1, backgroundColor: C.fond }} contentContainerStyle={{ padding: 20, paddingBottom: ins.bottom + 60 }}>
      <Pressable accessibilityRole="button" onPress={() => setVue(null)} hitSlop={8}><Text style={[st.ecouter, { marginBottom: 14 }]}>{L("‹ Mes entraînements", "‹ My practice sessions")}</Text></Pressable>
      <View style={st.carte}>
        <Text style={st.petit}>{dateCourte(vue.d)}</Text>
        <Text style={[st.grand, { marginTop: 4 }]}>{vue.poste}</Text>
        <Text style={st.texte}>{L("Note moyenne : ", "Average score: ")}<Text style={{ fontWeight: "800" }}>{String(vue.moyenne).replace(".", EN ? "." : ",")}/10</Text></Text>
        {vue.items.map((r, k) => (
          <View key={k} style={{ marginTop: 16, paddingTop: 14, borderTopWidth: 1, borderTopColor: C.trait }}>
            <View style={{ flexDirection: "row", gap: 10 }}><Text style={[st.recapQ, { fontWeight: "700" }]}>{r.q}</Text><Text style={st.recapN}>{r.passee ? L("Passée", "Skipped") : r.score + "/10"}</Text></View>
            {r.good ? <View style={[st.bloc, { marginTop: 10 }]}><Text style={st.blocT}>{L("Ce qui va", "What works")}</Text><Text style={st.texte}>{r.good}</Text></View> : null}
            {r.improve ? <View style={st.bloc}><Text style={st.blocT}>{L("À améliorer", "To improve")}</Text><Text style={st.texte}>{r.improve}</Text></View> : null}
          </View>
        ))}
        <Bouton titre={L("Refaire cet entretien", "Practice this interview again")} onPress={() => { setPoste(vue.poste); if (NIVEAUX.some(([v]) => v === vue.niveau)) setNiveau(vue.niveau); setQs([]); setFini(false); setVue(null); stat("int_redo", "/entretien"); }} style={{ marginTop: 16 }} />
        <Bouton titre={L("Supprimer", "Delete")} type="contour" onPress={() => { supprimerSeance(vue.id).then(() => lireSeances().then(setSeances)); setVue(null); }} style={{ marginTop: 10 }} />
      </View>
    </ScrollView>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.fond }} behavior={Platform.OS === "ios" ? "padding" : undefined} keyboardVerticalOffset={90}>
      <ScrollView ref={scroll} contentContainerStyle={{ padding: 20, paddingBottom: ins.bottom + 60 }} keyboardShouldPersistTaps="handled">
        {!qs.length ? (
          <>
            <Text style={st.intro}>{L("L'IA joue le recruteur : elle vous pose les vraies questions d'un entretien pour votre poste. Pour chaque réponse, vous recevez une note, des conseils et un exemple.", "AI plays the recruiter: it asks you the real questions of an interview for your job. For each answer, you get a score, tips and an example.")}</Text>
            <Champ label={L("Poste visé", "Job you are applying for")} placeholder={L("Ex. Vendeur, Aide-soignant, Comptable", "E.g. Cashier, CNA, Accountant")} value={poste} onChangeText={setPoste} returnKeyType="done" />
            <Text style={st.label}>{L("Votre niveau", "Your level")}</Text>
            <View style={st.puces}>
              {NIVEAUX.map(([v, l]) => (
                <Pressable key={v} accessibilityRole="button" accessibilityState={{ selected: niveau === v }} onPress={() => setNiveau(v)} style={[st.puce, niveau === v && st.puceOn]}>
                  <Text style={[st.puceT, niveau === v && { color: C.blanc }]}>{l}</Text>
                </Pressable>
              ))}
            </View>
            <Champ label={L("Texte de l'offre (facultatif)", "Job posting text (optional)")} placeholder={L("Collez l'annonce pour des questions plus précises", "Paste the posting for more precise questions")} value={offre} onChangeText={setOffre} multiline />
            {aCv ? (
              <View style={st.ligne}>
                <Text style={st.ligneT}>{L("Adapter les questions à mon CV", "Tailor questions to my resume")}</Text>
                <Switch value={avecCv} onValueChange={setAvecCv} trackColor={{ true: C.bleu }} />
              </View>
            ) : null}
            <Bouton titre={acces === "video" ? L("▶ Regarder une courte vidéo et commencer", "▶ Watch a short video and start") : L("Commencer l'entretien", "Start the interview")} onPress={commencer} charge={charge} style={{ marginTop: 10 }} />
            <Text style={st.note}>{acces === "video" ? L("Votre entraînement gratuit du jour est utilisé. Une courte vidéo débloque les entraînements pendant 24 h.", "Your free practice for today is used. A short video unlocks practice for 24 hours.") : L("Un entraînement gratuit par jour. Ensuite, une courte vidéo débloque 24 h d'entraînements.", "One free practice a day. After that, a short video unlocks 24 hours of practice.")}</Text>
            {msg ? <Text style={st.msg}>{msg}</Text> : null}
            <Text style={st.note}>{L("Vos réponses sont envoyées à l'IA pour être évaluées, puis ne sont pas conservées.", "Your answers are sent to the AI to be assessed, then not kept.")}</Text>
            {seances.length ? <MesEntrainements seances={seances} ouvrir={setVue} /> : null}
          </>
        ) : fini ? (
          <View style={st.carte}>
            <Text style={st.grand}>{L("Note moyenne : ", "Average score: ")}{String(moyenne).replace(".", EN ? "." : ",")}/10</Text>
            <Text style={st.texte}>{moyenne >= 7 ? L("Très bien, vous êtes prêt. Le jour J, gardez des réponses aussi concrètes.", "Great job, you are ready. Keep your answers this concrete on the day.") : moyenne >= 5 ? L("Bon début. Travaillez les points à améliorer, puis recommencez.", "Good start. Work on the points to improve, then practice again.") : L("Continuez à vous entraîner en vous inspirant des exemples.", "Keep practicing, using the example answers.")}</Text>
            {res.map((r, k) => (
              <View key={k} style={st.recap}><View style={{ flex: 1 }}><Text style={st.recapQ}>{r.q}</Text>{r.improve ? <Text style={st.recapA}>{L("À travailler : ", "To work on: ")}{r.improve}</Text> : null}</View><Text style={st.recapN}>{r.passee ? L("Passée", "Skipped") : r.score + "/10"}</Text></View>
            ))}
            <Text style={st.note}>{L("Ce bilan est enregistré dans « Mes entraînements », sur ce téléphone.", "This summary is saved in “My practice sessions”, on this phone.")}</Text>
            <Bouton titre={L("Recommencer", "Practice again")} onPress={() => { setQs([]); setFini(false); }} style={{ marginTop: 16 }} />
            <Bouton titre={L("Voir des offres d'emploi", "See jobs")} type="contour" onPress={() => router.push("/offres")} style={{ marginTop: 10 }} />
          </View>
        ) : (
          <View style={st.carte}>
            <View style={st.barre}><View style={[st.barreIn, { width: `${Math.round(i / qs.length * 100)}%` }]} /></View>
            <Text style={st.n}>{L(`Question ${i + 1} sur ${qs.length}`, `Question ${i + 1} of ${qs.length}`)}</Text>
            <Text style={st.q}>{qs[i]}</Text>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: -6, marginBottom: 14 }}>
              <Pressable accessibilityRole="button" onPress={() => (parle ? silence() : lire(qs[i]))} hitSlop={8}><Text style={st.ecouter}>{parle ? L("■ Arrêter la lecture", "■ Stop reading") : L("🔊 Écouter la question", "🔊 Listen to the question")}</Text></Pressable>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                <Text style={st.petit}>{L("Voix de l'IA", "AI voice")}</Text>
                <Switch value={voix} onValueChange={(v) => { setVoix(v); if (!v) silence(); }} trackColor={{ true: C.bleu }} style={{ transform: [{ scale: 0.8 }] }} accessibilityLabel={L("Voix de l'IA", "AI voice")} />
              </View>
            </View>
            {!fb ? (
              <View style={{ alignItems: "center", marginBottom: 16 }}>
                <Pressable accessibilityRole="button" accessibilityLabel={ecoute ? L("Arrêter l'enregistrement", "Stop recording") : L("Répondre à voix haute", "Answer out loud")} onPress={micro}
                  style={({ pressed }) => [st.micro, ecoute && st.microOn, pressed && { transform: [{ scale: 0.95 }] }]}>
                  <Svg width={36} height={36} viewBox="0 0 24 24" fill="none"><Path d="M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 17v4M9 21h6" stroke="#fff" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></Svg>
                </Pressable>
                <Text style={[st.petit, { marginTop: 10, fontWeight: "700", color: ecoute ? "#c2410c" : C.encre2 }]}>{ecoute ? L("Je vous écoute… touchez pour arrêter", "Listening… tap to stop") : L("Touchez le micro et répondez à voix haute", "Tap the mic and answer out loud")}</Text>
              </View>
            ) : null}
            <Champ label={L("Votre réponse", "Your answer")} aide={L("Vous pouvez aussi écrire ou corriger votre réponse ici.", "You can also type or edit your answer here.")} value={rep} onChangeText={setRep} multiline editable={!fb} style={{ minHeight: 110, textAlignVertical: "top" }} />
            {!fb ? (
              <View style={{ flexDirection: "row", gap: 10 }}>
                <Bouton titre={L("Valider", "Check")} onPress={valider} charge={charge} style={{ flex: 2 }} />
                <Bouton titre={L("Passer", "Skip")} type="contour" onPress={() => suivante(true)} desactive={charge} style={{ flex: 1 }} />
              </View>
            ) : (
              <View>
                <Text style={[st.score, (fb.score || 0) >= 7 ? st.ok : (fb.score || 0) >= 5 ? st.moy : st.bas]}>{fb.score}/10</Text>
                {fb.good ? <View style={st.bloc}><Text style={st.blocT}>{L("Ce qui va", "What works")}</Text><Text style={st.texte}>{fb.good}</Text></View> : null}
                {fb.improve ? <View style={st.bloc}><Text style={st.blocT}>{L("À améliorer", "To improve")}</Text><Text style={st.texte}>{fb.improve}</Text></View> : null}
                {fb.example ? <View style={[st.bloc, { backgroundColor: C.bleuPale }]}><Text style={st.blocT}>{L("Une réponse plus forte", "A stronger answer")}</Text><Text style={st.texte}>{fb.example}</Text>
                  <Pressable onPress={() => lire(fb.example || "")} hitSlop={6}><Text style={[st.ecouter, { marginTop: 8 }]}>{L("🔊 Écouter cet exemple", "🔊 Listen to this example")}</Text></Pressable></View> : null}
                <Bouton titre={i + 1 < qs.length ? L("Question suivante", "Next question") : L("Voir mon résultat", "See my results")} onPress={() => suivante()} style={{ marginTop: 6 }} />
              </View>
            )}
            {charge ? <ActivityIndicator style={{ marginTop: 10 }} color={C.bleu} /> : null}
            {msg ? <Text style={st.msg}>{msg}</Text> : null}
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function dateCourte(t: number) {
  try { return new Date(t).toLocaleDateString(EN ? "en-US" : "fr-FR", { day: "numeric", month: "long", year: "numeric" }); } catch { return ""; }
}
function MesEntrainements({ seances, ouvrir }: { seances: Seance[]; ouvrir: (s: Seance) => void }) {
  const notes = seances.slice(0, 8).reverse();
  const prem = notes[0]?.moyenne || 0, der = notes[notes.length - 1]?.moyenne || 0, ecart = Math.round((der - prem) * 10) / 10;
  return (
    <View style={{ marginTop: 26 }}>
      <Text style={st.grand}>{L("Mes entraînements", "My practice sessions")}</Text>
      {notes.length > 1 ? (
        <View style={[st.carte, { marginBottom: 12 }]}>
          <Text style={st.blocT}>{L("Votre progression", "Your progress")}</Text>
          <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 6, height: 70, marginTop: 8 }}>
            {notes.map((x) => <View key={x.id} style={{ flex: 1, height: Math.max(6, x.moyenne * 7), borderRadius: 4, backgroundColor: x.moyenne >= 7 ? "#16a34a" : x.moyenne >= 5 ? "#f59e0b" : "#dc2626" }} />)}
          </View>
          <Text style={[st.petit, { marginTop: 8 }]}>{ecart > 0 ? L(`+${String(ecart).replace(".", ",")} point depuis vos premiers entraînements. Continuez !`, `+${ecart} since your first sessions. Keep going!`) : L(`Vos ${notes.length} derniers entraînements.`, `Your last ${notes.length} sessions.`)}</Text>
        </View>
      ) : null}
      {seances.map((x) => (
        <Pressable key={x.id} accessibilityRole="button" onPress={() => ouvrir(x)} style={({ pressed }) => [st.carte, { marginBottom: 10, flexDirection: "row", alignItems: "center", gap: 12 }, pressed && { opacity: 0.7 }]}>
          <View style={{ flex: 1 }}>
            <Text style={st.blocT} numberOfLines={1}>{x.poste}</Text>
            <Text style={st.petit}>{dateCourte(x.d)}</Text>
          </View>
          <Text style={[st.recapN, { fontSize: 17 }]}>{String(x.moyenne).replace(".", EN ? "." : ",")}/10</Text>
          <Text style={{ fontSize: 20, color: C.gris }}>›</Text>
        </Pressable>
      ))}
    </View>
  );
}

const fabrique_st = () => StyleSheet.create({
  intro: { fontSize: 16, color: C.encre2, marginBottom: 16, lineHeight: 22 },
  label: { fontSize: 15, fontWeight: "700", color: C.encre, marginBottom: 8 },
  puces: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 14 },
  puce: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1.5, borderColor: C.trait, backgroundColor: C.carte },
  puceOn: { backgroundColor: C.bleuFond, borderColor: C.bleuFond },
  puceT: { fontSize: 15, fontWeight: "600", color: C.encre },
  ligne: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12, backgroundColor: C.carte, borderRadius: 14, padding: 14, marginBottom: 8 },
  ligneT: { flex: 1, fontSize: 15, fontWeight: "600", color: C.encre },
  msg: { marginTop: 12, fontSize: 15, color: C.encre2, lineHeight: 21 },
  note: { marginTop: 16, fontSize: 13, color: C.gris, lineHeight: 18 },
  carte: { backgroundColor: C.carte, borderRadius: 14, padding: 18, borderWidth: 1, borderColor: C.trait },
  barre: { height: 6, borderRadius: 6, backgroundColor: C.bleuPale, overflow: "hidden", marginBottom: 12 },
  barreIn: { height: 6, backgroundColor: C.bleu },
  n: { fontSize: 14, fontWeight: "700", color: C.encre2 },
  q: { fontSize: 20, fontWeight: "800", color: C.encre, lineHeight: 26, marginTop: 4, marginBottom: 14 },
  score: { alignSelf: "flex-start", fontSize: 20, fontWeight: "800", paddingHorizontal: 14, paddingVertical: 6, borderRadius: 999, overflow: "hidden", marginBottom: 10 },
  ok: { color: "#166534", backgroundColor: "#dff3e6" }, moy: { color: "#9a3412", backgroundColor: "#fdeede" }, bas: { color: "#9b1c1c", backgroundColor: "#fde8e8" },
  bloc: { backgroundColor: C.fond, borderRadius: 12, padding: 12, marginBottom: 10 },
  blocT: { fontSize: 15, fontWeight: "800", color: C.encre, marginBottom: 4 },
  texte: { fontSize: 15, color: C.encre, lineHeight: 21 },
  grand: { fontSize: 22, fontWeight: "800", color: C.encre, marginBottom: 8 },
  recap: { flexDirection: "row", justifyContent: "space-between", gap: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.trait },
  recapQ: { flex: 1, fontSize: 14, color: C.encre, lineHeight: 19 },
  micro: { width: 84, height: 84, borderRadius: 42, backgroundColor: C.bleuFond, alignItems: "center", justifyContent: "center", shadowColor: "#1f4fd8", shadowOpacity: 0.3, shadowRadius: 12, shadowOffset: { width: 0, height: 6 } },
  microOn: { backgroundColor: "#dc2626", shadowColor: "#dc2626" },
  ecouter: { fontSize: 14.5, fontWeight: "700", color: C.bleu },
  petit: { fontSize: 13.5, color: C.encre2 },
  recapA: { fontSize: 13.5, color: C.encre2, lineHeight: 18, marginTop: 4 },
  recapN: { fontSize: 14, fontWeight: "800", color: C.encre },
});
let st = fabrique_st();
surTheme(() => { st = fabrique_st(); });
