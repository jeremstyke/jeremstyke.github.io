// Les 4 défis. Chacun appelle fin(score sur 100).
import { useEffect, useMemo, useRef, useState } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
import * as Haptics from "expo-haptics";
import { C, F } from "../lib/theme";
import { calcul, logique, memoire, mots } from "../lib/gen";

const tap = (ok: boolean) => Haptics.notificationAsync(ok ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error).catch(() => {});
function Dots({ n, i, color }: { n: number; i: number; color: string }) {
  return <View style={g.dots}>{[...Array(n).keys()].map((k) => <View key={k} style={[g.dot, { backgroundColor: k < i ? color : k === i ? color + "66" : C.line }]} />)}</View>;
}
function Opt({ v, onPress, state, color }: { v: string | number; onPress: () => void; state?: "ok" | "ko" | ""; color: string }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} disabled={!!state} style={({ pressed }) => [g.opt, state === "ok" && { backgroundColor: C.w, borderColor: C.w }, state === "ko" && { backgroundColor: "#FF5A5A", borderColor: "#FF5A5A" }, pressed && { borderColor: color, transform: [{ scale: 0.97 }] }]}>
      <Text style={[g.optT, !!state && { color: "#fff" }]}>{v}</Text>
    </Pressable>
  );
}

export function Logique({ day, fin }: { day: string; fin: (n: number) => void }) {
  const qs = useMemo(() => logique(day), [day]);
  const [i, setI] = useState(0); const [ok, setOk] = useState(0); const [rep, setRep] = useState<number | null>(null);
  const q = qs[i];
  const choisir = (v: number) => {
    if (rep !== null) return; setRep(v); const bon = v === q.ok; tap(bon); const n = ok + (bon ? 1 : 0); setOk(n);
    setTimeout(() => { if (i < 2) { setI(i + 1); setRep(null); } else fin(Math.round((n / 3) * 100)); }, 900);
  };
  return (
    <View style={{ flex: 1 }}>
      <Dots n={3} i={i} color={C.l} />
      <Text style={g.ask}>Quel nombre vient ensuite ?</Text>
      <View style={g.seq}>
        {q.terms.map((t, k) => <View key={k} style={g.term}><Text style={g.termT}>{t}</Text></View>)}
        <View style={[g.term, { backgroundColor: C.l, borderColor: C.l }]}><Text style={[g.termT, { color: "#fff" }]}>{rep !== null ? q.ok : "?"}</Text></View>
      </View>
      <View style={g.grid2}>{q.opts.map((o) => <Opt key={o} v={o} color={C.l} onPress={() => choisir(o)} state={rep === null ? "" : o === q.ok ? "ok" : o === rep ? "ko" : ""} />)}</View>
    </View>
  );
}

export function Memoire({ day, fin }: { day: string; fin: (n: number) => void }) {
  const rounds = useMemo(() => memoire(day), [day]);
  const [i, setI] = useState(0); const [phase, setPhase] = useState<"show" | "play" | "res">("show");
  const [pick, setPick] = useState<number[]>([]); const [pts, setPts] = useState(0);
  const r = rounds[i];
  useEffect(() => { setPhase("show"); setPick([]); const t = setTimeout(() => setPhase("play"), 1600 + r.cells.length * 250); return () => clearTimeout(t); }, [i]);
  const touche = (c: number) => {
    if (phase !== "play" || pick.includes(c)) return;
    const p = [...pick, c]; setPick(p); Haptics.selectionAsync().catch(() => {});
    if (p.length === r.cells.length) {
      const bons = p.filter((x) => r.cells.includes(x)).length; tap(bons === r.cells.length);
      const n = pts + bons / r.cells.length; setPts(n); setPhase("res");
      setTimeout(() => { if (i < 2) setI(i + 1); else fin(Math.round((n / 3) * 100)); }, 1100);
    }
  };
  const W = r.size === 4 ? 70 : 56;
  return (
    <View style={{ flex: 1, alignItems: "center" }}>
      <Dots n={3} i={i} color={C.m} />
      <Text style={g.ask}>{phase === "show" ? "Retenez les cases…" : phase === "play" ? `Touchez les ${r.cells.length} cases` : "Voilà !"}</Text>
      <View style={[g.board, { width: r.size * (W + 8) + 8 }]}>
        {[...Array(r.size * r.size).keys()].map((c) => {
          const on = phase === "show" ? r.cells.includes(c) : pick.includes(c);
          const faux = phase === "res" && pick.includes(c) && !r.cells.includes(c);
          const rate = phase === "res" && r.cells.includes(c) && !pick.includes(c);
          return <Pressable key={c} onPress={() => touche(c)} style={[g.cell, { width: W, height: W }, on && { backgroundColor: C.m }, faux && { backgroundColor: "#FF5A5A" }, rate && { borderColor: C.m, borderWidth: 3 }]} />;
        })}
      </View>
    </View>
  );
}

export function Calcul({ day, fin }: { day: string; fin: (n: number) => void }) {
  const qs = useMemo(() => calcul(day), [day]);
  const [i, setI] = useState(0); const [ok, setOk] = useState(0); const [left, setLeft] = useState(45); const [flash, setFlash] = useState<"" | "ok" | "ko">("");
  const okRef = useRef(0); const ended = useRef(false);
  useEffect(() => {
    const t = setInterval(() => setLeft((l) => { if (l <= 1) { clearInterval(t); if (!ended.current) { ended.current = true; fin(Math.min(100, Math.round((okRef.current / 15) * 100))); } return 0; } return l - 1; }), 1000);
    return () => clearInterval(t);
  }, []);
  const q = qs[Math.min(i, qs.length - 1)];
  const choisir = (v: number) => {
    if (ended.current) return; const bon = v === q.ok; tap(bon); setFlash(bon ? "ok" : "ko"); setTimeout(() => setFlash(""), 250);
    if (bon) { okRef.current += 1; setOk(okRef.current); }
    if (i + 1 >= qs.length) { ended.current = true; fin(100); } else setI(i + 1);
  };
  return (
    <View style={{ flex: 1 }}>
      <View style={g.timer}><View style={[g.timerBar, { width: `${(left / 45) * 100}%`, backgroundColor: left < 10 ? "#FF5A5A" : C.c }]} /></View>
      <View style={g.calcTop}><Text style={g.small}>{left} s</Text><Text style={g.small}>{ok} bonne{ok > 1 ? "s" : ""} réponse{ok > 1 ? "s" : ""}</Text></View>
      <View style={[g.calcBox, flash === "ok" && { backgroundColor: C.w }, flash === "ko" && { backgroundColor: "#FF5A5A" }]}><Text style={g.calcQ}>{q.q}</Text></View>
      <View style={g.grid2}>{q.opts.map((o) => <Opt key={i + "-" + o} v={o} color={C.c} onPress={() => choisir(o)} />)}</View>
    </View>
  );
}

export function Mots({ day, fin }: { day: string; fin: (n: number) => void }) {
  const ms = useMemo(() => mots(day), [day]);
  const [i, setI] = useState(0); const [pris, setPris] = useState<number[]>([]); const [pts, setPts] = useState(0); const [etat, setEtat] = useState<"" | "ok" | "ko">("");
  const shake = useRef(new Animated.Value(0)).current;
  const m = ms[i]; const mot = pris.map((k) => m.lettres[k]).join("");
  const suivant = (gain: number) => { const n = pts + gain; setPts(n); setTimeout(() => { if (i < 2) { setI(i + 1); setPris([]); setEtat(""); } else fin(Math.round((n / 3) * 100)); }, 900); };
  const touche = (k: number) => {
    if (etat || pris.includes(k)) return; const p = [...pris, k]; setPris(p); Haptics.selectionAsync().catch(() => {});
    if (p.length === m.lettres.length) {
      const w = p.map((x) => m.lettres[x]).join("");
      if (w === m.mot) { tap(true); setEtat("ok"); suivant(1); }
      else { tap(false); Animated.sequence([10, -10, 8, -8, 0].map((v) => Animated.timing(shake, { toValue: v, duration: 50, useNativeDriver: true }))).start(); setTimeout(() => setPris([]), 350); }
    }
  };
  return (
    <View style={{ flex: 1 }}>
      <Dots n={3} i={i} color={C.w} />
      <Text style={g.ask}>Retrouvez le mot de {m.lettres.length} lettres</Text>
      <Animated.View style={[g.slots, { transform: [{ translateX: shake }] }]}>
        {m.lettres.map((_, k) => <View key={k} style={[g.slot, etat === "ok" && { backgroundColor: C.w, borderColor: C.w }, etat === "ko" && { borderColor: "#FF5A5A" }]}><Text style={[g.slotT, etat && { color: "#fff" }]}>{etat === "ko" ? m.mot[k].toUpperCase() : (mot[k] || "").toUpperCase()}</Text></View>)}
      </Animated.View>
      <View style={g.letters}>
        {m.lettres.map((l, k) => <Pressable key={k} onPress={() => touche(k)} style={({ pressed }) => [g.letter, pris.includes(k) && { opacity: 0.25 }, pressed && { transform: [{ scale: 0.94 }] }]}><Text style={g.letterT}>{l.toUpperCase()}</Text></Pressable>)}
      </View>
      <View style={g.wordBtns}>
        <Pressable onPress={() => setPris(pris.slice(0, -1))} style={g.link}><Text style={g.linkT}>Effacer</Text></Pressable>
        <Pressable onPress={() => { if (etat) return; setEtat("ko"); tap(false); suivant(0); }} style={g.link}><Text style={[g.linkT, { color: C.soft }]}>Je passe</Text></Pressable>
      </View>
    </View>
  );
}

const g = StyleSheet.create({
  dots: { flexDirection: "row", gap: 6, justifyContent: "center", marginBottom: 18 },
  dot: { width: 34, height: 6, borderRadius: 3 },
  ask: { fontFamily: F.title, fontSize: 24, color: C.ink, textAlign: "center", marginBottom: 22 },
  seq: { flexDirection: "row", flexWrap: "nowrap", justifyContent: "center", gap: 5, marginBottom: 30 },
  term: { minWidth: 46, height: 56, paddingHorizontal: 5, borderRadius: 16, backgroundColor: C.card, borderWidth: 2, borderColor: C.line, alignItems: "center", justifyContent: "center" },
  termT: { fontFamily: F.bold, fontSize: 18, color: C.ink },
  grid2: { flexDirection: "row", flexWrap: "wrap", gap: 12, justifyContent: "space-between" },
  opt: { width: "48%", height: 72, borderRadius: 20, backgroundColor: C.card, borderWidth: 2, borderColor: C.line, alignItems: "center", justifyContent: "center" },
  optT: { fontFamily: F.bold, fontSize: 26, color: C.ink },
  board: { flexDirection: "row", flexWrap: "wrap", gap: 8, padding: 8, backgroundColor: C.card, borderRadius: 24 },
  cell: { borderRadius: 14, backgroundColor: C.bg, borderWidth: 0, borderColor: "transparent" },
  timer: { height: 10, borderRadius: 5, backgroundColor: C.line, overflow: "hidden" },
  timerBar: { height: 10, borderRadius: 5 },
  calcTop: { flexDirection: "row", justifyContent: "space-between", marginTop: 10, marginBottom: 22 },
  small: { fontFamily: F.semi, color: C.soft, fontSize: 15 },
  calcBox: { height: 150, borderRadius: 28, backgroundColor: C.night, alignItems: "center", justifyContent: "center", marginBottom: 22 },
  calcQ: { fontFamily: F.title, fontSize: 54, color: "#fff", letterSpacing: -1 },
  slots: { flexDirection: "row", justifyContent: "center", gap: 6, marginBottom: 30 },
  slot: { width: 40, height: 52, borderRadius: 12, borderWidth: 2, borderColor: C.line, backgroundColor: C.card, alignItems: "center", justifyContent: "center" },
  slotT: { fontFamily: F.bold, fontSize: 24, color: C.ink },
  letters: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 10 },
  letter: { width: 58, height: 58, borderRadius: 18, backgroundColor: C.w, alignItems: "center", justifyContent: "center" },
  letterT: { fontFamily: F.bold, fontSize: 26, color: "#fff" },
  wordBtns: { flexDirection: "row", justifyContent: "center", gap: 28, marginTop: 26 },
  link: { padding: 8 }, linkT: { fontFamily: F.semi, fontSize: 16, color: C.ink, textDecorationLine: "underline" },
});
