// Écran principal : compte à rebours et calendrier des vacances de la zone.
import { useEffect, useMemo, useState } from "react";
import { View, ScrollView, Pressable, Share, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import * as StoreReview from "expo-store-review";
import { useApp } from "../../lib/ctx";
import { T, Btn, Card } from "../../lib/ui";
import { C } from "../../lib/theme";
import { etat, periodes, annees, anneeCourante, today, court, long, diff, addDays, titreVac, nomVac } from "../../lib/dates";
import { activer } from "../../lib/notif";
import { ajouter } from "../../lib/cal";
import { MAJ } from "../../lib/vacdata";

const zoneTxt = (z: string) => (z.length === 1 ? "zone " + z : z);
export default function Accueil() {
  const ins = useSafeAreaInsets(); const r = useRouter(); const { s, dep, v, maj } = useApp();
  const [an, setAn] = useState<string | null>(null);
  const z = dep?.z || "A";
  const e = useMemo(() => etat(z), [z, v]);
  const ans = useMemo(() => annees(z), [z, v]);
  const annee = an && ans.includes(an) ? an : anneeCourante(z);
  const liste = useMemo(() => periodes(z).filter(p => p.an === annee), [z, annee, v]);
  const t = today();
  useEffect(() => { if (s && s.opens >= 5 && !s.rated) { StoreReview.isAvailableAsync().then(ok => { if (ok) { StoreReview.requestReview().catch(() => { }); maj({ rated: true }); } }); } }, [s?.opens]);
  if (!dep) return <View style={{ flex: 1, backgroundColor: C.bg }} />;

  const partager = () => {
    const lignes = liste.map(p => "• " + titreVac(p.n) + " : " + (p.f ? "du " + court(p.d) + " au " + court(addDays(p.f, -1)) + " (reprise " + court(p.f) + ")" : "à partir du " + court(p.d)));
    Share.share({ message: "Vacances scolaires " + annee + " (" + zoneTxt(z) + ", académie de " + dep.a + ")\n" + lignes.join("\n") + "\n\nAvec l'appli Vacances scolaires sur iPhone." }).catch(() => { });
  };
  const cal = async () => {
    const res = await ajouter(liste, z.length === 1 ? z : z);
    Alert.alert(res.ok ? "C'est ajouté" : "Pas d'ajout", res.ok ? res.n + " période" + (res.n > 1 ? "s" : "") + " de vacances ajoutée" + (res.n > 1 ? "s" : "") + " à votre calendrier." : res.msg || "Rien à ajouter pour cette année.");
  };
  const rappel = async () => {
    const on = await activer(!s?.rappels);
    maj({ rappels: on });
    if (!s?.rappels && !on) Alert.alert("Notifications refusées", "Activez-les dans Réglages > Vacances scolaires > Notifications.");
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ paddingTop: ins.top + 12, paddingHorizontal: 18, paddingBottom: 40, gap: 14 }}>
      <Pressable onPress={() => r.push("/choisir")} style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <View style={{ backgroundColor: C.blue, borderRadius: 9, paddingHorizontal: 9, paddingVertical: 5 }}><T w="bold" style={{ color: "#fff", fontSize: 13 }}>{z.length === 1 ? "Zone " + z : z}</T></View>
        <T w="semi" style={{ color: C.soft, fontSize: 14 }}>{dep.n} ({dep.c}) · Académie de {dep.a}  ›</T>
      </Pressable>

      <View style={{ backgroundColor: e.type === "en" ? C.green : C.blue, borderRadius: 24, padding: 22, overflow: "hidden" }}>
        <View style={{ position: "absolute", right: -40, top: -40, width: 170, height: 170, borderRadius: 85, backgroundColor: C.sun, opacity: 0.95 }} />
        {e.type === "rien" ? (
          <T w="bold" style={{ color: "#fff", fontSize: 22 }}>Les prochaines dates ne sont pas encore publiées.</T>
        ) : e.type === "en" ? (
          <>
            <T w="bold" style={{ color: "#fff", fontSize: 15, opacity: 0.9 }}>C'est {nomVac(e.p!.n)} !</T>
            <T w="bold" style={{ color: "#fff", fontSize: 64, lineHeight: 70, marginTop: 6 }}>{e.jours}</T>
            <T w="bold" style={{ color: "#fff", fontSize: 18 }}>jour{e.jours > 1 ? "s" : ""} avant la reprise</T>
            <T style={{ color: "#fff", opacity: 0.9, marginTop: 8 }}>Reprise des cours {long(e.p!.f!)}</T>
          </>
        ) : (
          <>
            <T w="bold" style={{ color: "#fff", fontSize: 15, opacity: 0.9 }}>{e.jours === 1 ? "C'est demain !" : "Prochaines vacances"}</T>
            <T w="bold" style={{ color: "#fff", fontSize: 64, lineHeight: 70, marginTop: 6 }}>{e.jours}</T>
            <T w="bold" style={{ color: "#fff", fontSize: 18 }}>jour{e.jours > 1 ? "s" : ""} avant {nomVac(e.p!.n)}</T>
            <T style={{ color: "#fff", opacity: 0.9, marginTop: 8 }}>Dernier jour de classe : {long(addDays(e.p!.d, -1))}</T>
            {e.p!.f ? <T style={{ color: "#fff", opacity: 0.9 }}>Reprise : {long(e.p!.f)}</T> : null}
          </>
        )}
      </View>

      <View style={{ flexDirection: "row", gap: 8 }}>
        <Btn kind="light" title={s?.rappels ? "Rappels activés" : "Me prévenir"} onPress={rappel} style={{ flex: 1, paddingHorizontal: 6 }} />
        <Btn kind="light" title="Calendrier" onPress={cal} style={{ flex: 1, paddingHorizontal: 6 }} />
        <Btn kind="light" title="Partager" onPress={partager} style={{ flex: 1, paddingHorizontal: 6 }} />
      </View>

      <View style={{ flexDirection: "row", backgroundColor: C.card, borderRadius: 14, padding: 4, borderWidth: 1, borderColor: C.line }}>
        {ans.map(a => (
          <Pressable key={a} onPress={() => setAn(a)} style={{ flex: 1, backgroundColor: a === annee ? C.blue : "transparent", borderRadius: 10, paddingVertical: 9, alignItems: "center" }}>
            <T w="bold" style={{ color: a === annee ? "#fff" : C.soft, fontSize: 14 }}>{a.replace("-", " - ")}</T>
          </Pressable>
        ))}
      </View>

      <Card style={{ paddingVertical: 6 }}>
        {liste.map((p, i) => {
          const fini = !!p.f && p.f <= t; const enCours = p.d <= t && !!p.f && t < p.f; const pont = /^Pont/.test(p.n);
          const j = diff(t, p.d);
          return (
            <View key={p.an + p.n} style={{ flexDirection: "row", alignItems: "center", paddingVertical: 13, borderTopWidth: i ? 1 : 0, borderTopColor: C.line, opacity: fini ? 0.45 : 1 }}>
              <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: enCours ? C.green : pont ? C.sun : C.blue, marginRight: 12 }} />
              <View style={{ flex: 1 }}>
                <T w="bold" style={{ fontSize: 16 }}>{titreVac(p.n)}</T>
                <T style={{ color: C.soft, fontSize: 13.5, marginTop: 2 }}>
                  {p.f ? (pont ? "du " + court(p.d) + " au " + court(addDays(p.f, -1)) : "du " + court(p.d) + " au " + court(addDays(p.f, -1))) : "à partir du " + court(p.d)}
                </T>
                {p.f && !pont ? <T style={{ color: C.mist, fontSize: 12.5 }}>Reprise le {court(p.f)}</T> : null}
              </View>
              <T w="bold" style={{ fontSize: 12.5, color: enCours ? C.green : fini ? C.mist : C.blue }}>{enCours ? "en cours" : fini ? "passé" : j === 0 ? "aujourd'hui" : "J-" + j}</T>
            </View>
          );
        })}
      </Card>

      <View style={{ backgroundColor: C.sunSoft, borderRadius: 16, padding: 14 }}>
        <T w="bold" style={{ fontSize: 14.5 }}>Astuce : le widget</T>
        <T style={{ color: C.soft, fontSize: 13.5, marginTop: 4, lineHeight: 19 }}>Ajoutez le compte à rebours sur votre écran d'accueil : appui long sur l'écran, bouton « + », puis « Vacances scolaires ». Appui long sur le widget, puis « Modifier le widget » pour choisir votre zone.</T>
      </View>

      <T style={{ color: C.mist, fontSize: 12, textAlign: "center", lineHeight: 17 }}>Dates officielles du ministère de l'Éducation nationale (données ouvertes), mises à jour automatiquement. Les vacances commencent après la classe du dernier jour indiqué.</T>
    </ScrollView>
  );
}
