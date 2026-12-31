// Entraînement à l'entretien (31 déc 2026, Jeremy) : comme sur cvlibre.com/entrainement-entretien/.
// L'IA pose 6 questions pour le poste visé, la personne répond (clavier ou dictée du clavier iOS),
// puis reçoit une note, ce qui va, ce qu'il faut améliorer et un exemple. Rien n'est gardé sur le serveur.
import { L, EN } from "../lib/i18n";
import { useRef, useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { C, surTheme } from "../lib/theme";
import { Bouton, Champ } from "../lib/ui";
import { cvStore } from "../lib/store";
import { stat } from "../lib/stats";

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

  function resumeCv() {
    if (!aCv || !avecCv) return "";
    let t = [cv.title, cv.summary].filter(Boolean).join(". ");
    (cv.exp || []).slice(0, 4).forEach((x) => { if (x && (x.role || x.company)) t += "\n" + [x.role, x.company, x.from, x.to].filter(Boolean).join(", ") + (x.desc ? ": " + String(x.desc).slice(0, 300) : ""); });
    (cv.edu || []).slice(0, 2).forEach((x) => { if (x && x.degree) t += "\n" + x.degree; });
    if (cv.skills) t += "\n" + cv.skills;
    return t.slice(0, 3000);
  }
  async function commencer() {
    if (poste.trim().length < 2) { setMsg(L("Indiquez le poste pour lequel vous vous préparez.", "Enter the job you are preparing for.")); return; }
    setCharge(true); setMsg("");
    const j = await appel({ action: "start", job: poste.trim(), level: niveau, ad: offre.trim(), cv: resumeCv() });
    setCharge(false);
    if (!j || !Array.isArray(j.questions)) { setMsg(erreur(j && j.error)); return; }
    stat("int_start", "/entretien");
    setQs(j.questions); setI(0); setRes([]); setFb(null); setRep(""); setFini(false);
    setTimeout(() => scroll.current?.scrollTo({ y: 0, animated: true }), 50);
  }
  async function valider() {
    if (rep.trim().length < 3) { setMsg(L("Écrivez ou dictez d'abord votre réponse.", "Type or dictate your answer first.")); return; }
    setCharge(true); setMsg("");
    const j = await appel({ action: "feedback", job: poste.trim(), question: qs[i], answer: rep.trim() });
    setCharge(false);
    if (!j || !j.score) { setMsg(erreur(j && j.error)); return; }
    const r: Res = { q: qs[i], score: j.score, good: j.good, improve: j.improve, example: j.example };
    stat("int_answer", "/entretien", String(j.score));
    setFb(r); setRes([...res, r]);
  }
  function suivante(passer?: boolean) {
    const r = passer ? [...res, { q: qs[i], passee: true }] : res;
    if (passer) setRes(r);
    setFb(null); setRep(""); setMsg("");
    if (i + 1 < qs.length) { setI(i + 1); setTimeout(() => scroll.current?.scrollTo({ y: 0, animated: true }), 50); }
    else { setFini(true); stat("int_done", "/entretien"); }
  }
  const notes = res.filter((r) => r.score);
  const moyenne = notes.length ? Math.round(notes.reduce((a, r) => a + (r.score || 0), 0) / notes.length * 10) / 10 : 0;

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
            <Bouton titre={L("Commencer l'entretien", "Start the interview")} onPress={commencer} charge={charge} style={{ marginTop: 10 }} />
            {msg ? <Text style={st.msg}>{msg}</Text> : null}
            <Text style={st.note}>{L("Vos réponses sont envoyées à l'IA pour être évaluées, puis ne sont pas conservées.", "Your answers are sent to the AI to be assessed, then not kept.")}</Text>
          </>
        ) : fini ? (
          <View style={st.carte}>
            <Text style={st.grand}>{L("Note moyenne : ", "Average score: ")}{String(moyenne).replace(".", EN ? "." : ",")}/10</Text>
            <Text style={st.texte}>{moyenne >= 7 ? L("Très bien, vous êtes prêt. Le jour J, gardez des réponses aussi concrètes.", "Great job, you are ready. Keep your answers this concrete on the day.") : moyenne >= 5 ? L("Bon début. Travaillez les points à améliorer, puis recommencez.", "Good start. Work on the points to improve, then practice again.") : L("Continuez à vous entraîner en vous inspirant des exemples.", "Keep practicing, using the example answers.")}</Text>
            {res.map((r, k) => (
              <View key={k} style={st.recap}><Text style={st.recapQ}>{r.q}</Text><Text style={st.recapN}>{r.passee ? L("Passée", "Skipped") : r.score + "/10"}</Text></View>
            ))}
            <Bouton titre={L("Recommencer", "Practice again")} onPress={() => { setQs([]); setFini(false); }} style={{ marginTop: 16 }} />
            <Bouton titre={L("Voir des offres d'emploi", "See jobs")} type="contour" onPress={() => router.push("/offres")} style={{ marginTop: 10 }} />
          </View>
        ) : (
          <View style={st.carte}>
            <View style={st.barre}><View style={[st.barreIn, { width: `${Math.round(i / qs.length * 100)}%` }]} /></View>
            <Text style={st.n}>{L(`Question ${i + 1} sur ${qs.length}`, `Question ${i + 1} of ${qs.length}`)}</Text>
            <Text style={st.q}>{qs[i]}</Text>
            <Champ label={L("Votre réponse", "Your answer")} aide={L("Astuce : touchez le micro du clavier pour répondre à voix haute.", "Tip: tap the keyboard microphone to answer out loud.")} value={rep} onChangeText={setRep} multiline editable={!fb} style={{ minHeight: 130, textAlignVertical: "top" }} />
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
                {fb.example ? <View style={[st.bloc, { backgroundColor: C.bleuPale }]}><Text style={st.blocT}>{L("Une réponse plus forte", "A stronger answer")}</Text><Text style={st.texte}>{fb.example}</Text></View> : null}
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
  carte: { backgroundColor: C.carte, borderRadius: 18, padding: 18, shadowColor: C.ombre, shadowOpacity: 0.08, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 3 },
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
  recapN: { fontSize: 14, fontWeight: "800", color: C.encre },
});
let st = fabrique_st();
surTheme(() => { st = fabrique_st(); });
