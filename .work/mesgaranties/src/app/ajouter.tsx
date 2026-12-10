// Ajouter ou modifier un achat : photo du ticket lue par l'IA, puis formulaire pré-rempli
import { useEffect, useState } from "react";
import { ActivityIndicator, Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, Switch, Text, View } from "react-native";
import { router, Stack, useLocalSearchParams } from "expo-router";
import * as Crypto from "expo-crypto";
import { type Achat, CATEGORIES, autoriserRappels, enregistrer, lire, versDate, versTexte } from "../lib/achats";
import { ErreurIA, type Lecture, lireTicket } from "../lib/ia";
import { effacer, prendre } from "../lib/photos";
import { C } from "../lib/theme";
import { Bouton, Champ, Choix, s, alerte } from "../lib/ui";
import { IcoAppareil, IcoChevron, IcoCrayon, IcoEtincelle, IcoImage } from "../lib/icones";

const auj = () => versTexte(new Date());
// JJ/MM/AAAA <-> AAAA-MM-JJ
const versSaisie = (iso: string) => (iso ? iso.split("-").reverse().join("/") : "");
function depuisSaisie(t: string): string | null {
  const m = t.trim().match(/^(\d{1,2})[/.\- ](\d{1,2})[/.\- ](\d{2,4})$/);
  if (!m) return null;
  const a = m[3].length === 2 ? 2000 + Number(m[3]) : Number(m[3]);
  const d = new Date(a, Number(m[2]) - 1, Number(m[1]));
  if (d.getMonth() !== Number(m[2]) - 1 || d > new Date() || a < 1990) return null;
  return versTexte(d);
}

export default function Ajouter() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [etape, setEtape] = useState<"source" | "lecture" | "form" | "choix">(id ? "form" : "source");
  const [lecture, setLecture] = useState<Lecture | null>(null);
  const [coches, setCoches] = useState<number[]>([]);
  const [photos, setPhotos] = useState<string[]>([]);
  const [info, setInfo] = useState("");
  const [f, setF] = useState({ produit: "", marque: "", modele: "", serie: "", magasin: "", date: versSaisie(auj()), prix: "", notes: "", categorie: "autre", devise: "EUR" });
  const [enLigne, setEnLigne] = useState(false);
  const [garantie, setGarantie] = useState<number>(24);
  const [autreDuree, setAutreDuree] = useState("");
  const [cree, setCree] = useState("");
  const [enCours, setEnCours] = useState(false);
  const maj = (k: keyof typeof f) => (v: string) => setF((x) => ({ ...x, [k]: v }));

  useEffect(() => {
    if (!id) return;
    lire(id).then((a) => {
      if (!a) return;
      setF({ produit: a.produit, marque: a.marque || "", modele: a.modele || "", serie: a.serie || "", magasin: a.magasin || "", date: versSaisie(a.date), prix: a.prix != null ? String(a.prix).replace(".", ",") : "", notes: a.notes || "", categorie: a.categorie || "autre", devise: a.devise || "EUR" });
      setEnLigne(a.enLigne); setPhotos(a.photos); setCree(a.cree);
      const g = a.garantieMois && a.garantieMois > 24 ? a.garantieMois : 24;
      if ([24, 36, 60].includes(g)) setGarantie(g); else { setGarantie(-1); setAutreDuree(String(g)); }
    });
  }, [id]);

  async function photo(source: "camera" | "photos", lireIA: boolean) {
    let p;
    try { p = await prendre(source); } catch {
      alerte("Appareil photo bloqué", "Autorisez l'appareil photo pour Mes garanties dans les Réglages de l'iPhone, ou choisissez une photo existante.");
      return;
    }
    if (!p) return;
    setPhotos((l) => [...l, p.uri]);
    if (!lireIA) return;
    setEtape("lecture");
    try {
      const r = await lireTicket(p.dataUrl);
      const arts = (r.articles || []).sort((x, y) => (y.prix || 0) - (x.prix || 0));
      r.articles = arts;
      // Plusieurs produits garantis sur le même ticket : on propose de les ajouter d'un coup
      if (r.lisible && arts.length > 1) { setLecture(r); setCoches(arts.map((_, i) => i)); setEtape("choix"); return; }
      if (r.lisible && arts.length === 1) { r.produit = arts[0].produit; r.marque = arts[0].marque; r.modele = arts[0].modele; r.prix = arts[0].prix; r.categorie = arts[0].categorie; }
      if (r.lisible && arts.length === 0) {
        setInfo("Ce ticket ne contient pas de produit couvert par une garantie (courses, alimentation, services…). Vous pouvez quand même l'enregistrer en remplissant l'achat.");
        setF((x) => ({ ...x, magasin: r.magasin || x.magasin, date: r.date ? versSaisie(r.date) : x.date }));
        setEtape("form"); return;
      }
      if (!r.lisible) setInfo("Le document n'a pas pu être lu entièrement. Complétez les champs vides.");
      else setInfo("Vérifiez les informations lues sur le ticket. Il vous reste " + r.reste + " lecture" + (r.reste > 1 ? "s" : "") + " gratuite" + (r.reste > 1 ? "s" : "") + " ce mois-ci.");
      setF((x) => ({
        ...x,
        produit: r.produit || x.produit, marque: r.marque || x.marque, modele: r.modele || x.modele, magasin: r.magasin || x.magasin,
        date: r.date ? versSaisie(r.date) : x.date, prix: r.prix != null ? String(r.prix).replace(".", ",") : x.prix,
        categorie: r.categorie || x.categorie, devise: r.devise || "EUR",
      }));
      if (r.en_ligne != null) setEnLigne(r.en_ligne);
      if (r.garantie_mois && r.garantie_mois > 24) {
        if ([36, 60].includes(r.garantie_mois)) setGarantie(r.garantie_mois); else { setGarantie(-1); setAutreDuree(String(r.garantie_mois)); }
      }
    } catch (e) {
      setInfo(e instanceof ErreurIA ? e.message : "La lecture n'a pas abouti. Remplissez l'achat à la main.");
    }
    setEtape("form");
  }

  async function valider() {
    const date = depuisSaisie(f.date);
    if (!f.produit.trim()) return alerte("Il manque le produit", "Indiquez ce que vous avez acheté, par exemple « Lave-linge Bosch ».");
    if (!date) return alerte("Date d'achat incorrecte", "Écrivez la date sous la forme JJ/MM/AAAA, par exemple 14/03/2026. Elle ne peut pas être dans le futur.");
    const prix = f.prix.trim() ? Number(f.prix.replace(/\s/g, "").replace(",", ".")) : null;
    if (prix != null && (isNaN(prix) || prix < 0)) return alerte("Prix incorrect", "Écrivez seulement le montant, par exemple 549,90.");
    const mois = garantie === -1 ? Math.round(Number(autreDuree.replace(",", ".")) || 0) : garantie;
    if (garantie === -1 && (mois < 1 || mois > 240)) return alerte("Durée incorrecte", "Indiquez la durée de la garantie du fabricant en mois, par exemple 48.");
    setEnCours(true);
    await autoriserRappels().catch(() => false);
    const a: Achat = {
      id: id || Crypto.randomUUID(), produit: f.produit.trim(), marque: f.marque.trim() || null, modele: f.modele.trim() || null, serie: f.serie.trim() || null,
      magasin: f.magasin.trim() || null, date, prix, devise: f.devise, enLigne, garantieMois: mois > 24 ? mois : null, categorie: f.categorie,
      photos, notes: f.notes.trim(), cree: cree || new Date().toISOString(),
    };
    await enregistrer(a);
    setEnCours(false);
    if (id) router.back(); else router.replace({ pathname: "/achat/[id]", params: { id: a.id } });
  }

  async function ajouterPlusieurs() {
    const r = lecture!; const arts = r.articles.filter((_, i) => coches.includes(i));
    if (!arts.length) return alerte("Aucun produit choisi", "Cochez au moins un produit à garder.");
    setEnCours(true);
    await autoriserRappels().catch(() => false);
    const date = r.date || versTexte(new Date());
    for (const x of arts) {
      await enregistrer({
        id: Crypto.randomUUID(), produit: x.produit, marque: x.marque, modele: x.modele, magasin: r.magasin, date, prix: x.prix, devise: r.devise || "EUR",
        enLigne: !!r.en_ligne, garantieMois: null, categorie: x.categorie, photos, notes: "", cree: new Date().toISOString(),
      });
    }
    setEnCours(false);
    router.replace("/");
  }

  function annuler() {
    if (!id) effacer(photos);
    router.back();
  }

  if (etape === "source") {
    return (
      <View style={{ flex: 1, padding: 20, gap: 12, backgroundColor: C.fond }}>
        <Stack.Screen options={{ headerLeft: () => <Pressable onPress={annuler} hitSlop={12} style={{ paddingHorizontal: 6 }}><Text style={{ color: C.menthe, fontSize: 16 }}>Annuler</Text></Pressable> }} />
        <Text style={{ fontSize: 28, fontWeight: "800", color: C.blanc, letterSpacing: -0.4, marginTop: 6 }}>Ajouter un achat</Text>
        <Text style={{ fontSize: 16, color: C.pale, lineHeight: 23, marginBottom: 10 }}>Le ticket de caisse, la facture ou la confirmation de commande : l'IA remplit l'achat pour vous.</Text>
        <Tuile icone={<IcoAppareil taille={26} couleur={C.fond} />} titre="Photographier le ticket" texte="Le plus rapide" principal onPress={() => photo("camera", true)} />
        <Tuile icone={<IcoImage taille={26} couleur={C.menthe} />} titre="Choisir une photo ou une capture" texte="Idéal pour une commande en ligne" onPress={() => photo("photos", true)} />
        <Tuile icone={<IcoCrayon taille={24} couleur={C.menthe} />} titre="Remplir à la main" texte="Sans photo, sans IA" onPress={() => setEtape("form")} />
        <Text style={{ fontSize: 13, color: C.gris, lineHeight: 19, marginTop: 8 }}>
          Astuce : posez le ticket à plat, bien éclairé, sans reflet. Pour un achat en ligne, une capture d'écran de la confirmation de commande marche très bien.
        </Text>
      </View>
    );
  }

  if (etape === "choix" && lecture) {
    return (
      <ScrollView style={{ backgroundColor: C.fond }} contentContainerStyle={{ padding: 20, paddingBottom: 60 }}>
        <Stack.Screen options={{ title: "Produits trouvés" }} />
        <Text style={{ fontSize: 26, fontWeight: "800", color: C.blanc, letterSpacing: -0.4 }}>{lecture.articles.length} produits garantis</Text>
        <Text style={{ fontSize: 16, color: C.pale, lineHeight: 23, marginTop: 6, marginBottom: 16 }}>
          {[lecture.magasin, lecture.date ? "le " + versSaisie(lecture.date) : ""].filter(Boolean).join(", ")}. Les courses et les produits sans garantie ont été laissés de côté. Décochez ce que vous ne voulez pas suivre.
        </Text>
        <View style={{ gap: 10 }}>
          {lecture.articles.map((x, i) => {
            const on = coches.includes(i);
            return (
              <Pressable key={i} onPress={() => setCoches((l) => (on ? l.filter((k) => k !== i) : [...l, i]))} accessibilityRole="checkbox" accessibilityState={{ checked: on }}
                style={[s.carte, { flexDirection: "row", alignItems: "center", gap: 12 }, on && { borderColor: C.menthe }]}>
                <View style={{ width: 26, height: 26, borderRadius: 8, borderWidth: 2, borderColor: on ? C.menthe : C.bord, backgroundColor: on ? C.menthe : "transparent", alignItems: "center", justifyContent: "center" }}>
                  {on ? <Text style={{ color: C.fond, fontWeight: "900", fontSize: 15 }}>✓</Text> : null}
                </View>
                <Text style={{ flex: 1, fontSize: 16, fontWeight: "700", color: C.blanc }}>{x.produit}</Text>
                {x.prix != null ? <Text style={{ fontSize: 15, fontWeight: "700", color: C.pale }}>{String(x.prix).replace(".", ",")} €</Text> : null}
              </Pressable>
            );
          })}
        </View>
        <Bouton titre={"Ajouter " + coches.length + " produit" + (coches.length > 1 ? "s" : "")} onPress={ajouterPlusieurs} charge={enCours} style={{ marginTop: 20 }} />
        <Text style={[s.aide, { textAlign: "center" }]}>Le ticket sera rangé avec chaque produit. Vous pourrez modifier chacun ensuite.</Text>
      </ScrollView>
    );
  }

  if (etape === "lecture") {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 30, gap: 16, backgroundColor: C.fond }}>
        {photos.at(-1) ? <Image source={{ uri: photos.at(-1) }} style={{ width: 150, height: 200, borderRadius: 10, opacity: 0.6 }} /> : null}
        <ActivityIndicator size="large" color={C.menthe} />
        <Text style={{ fontSize: 17, color: C.blanc, fontWeight: "600" }}>Lecture du ticket…</Text>
        <Text style={{ fontSize: 14, color: C.pale, textAlign: "center" }}>Quelques secondes : l'IA cherche le produit, le magasin, la date et le prix.</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <Stack.Screen options={{
        title: id ? "Modifier l'achat" : "Nouvel achat",
        headerLeft: () => <Pressable onPress={annuler} hitSlop={12} style={{ paddingHorizontal: 6 }}><Text style={{ color: C.menthe, fontSize: 16 }}>Annuler</Text></Pressable>,
      }} />
      <ScrollView style={{ backgroundColor: C.fond }} contentContainerStyle={{ padding: 20, paddingBottom: 60 }} keyboardShouldPersistTaps="handled">
        {info ? <View style={[s.carte, { borderColor: "rgba(47,208,140,0.45)", marginBottom: 18, flexDirection: "row", gap: 10 }]}><IcoEtincelle taille={18} couleur={C.menthe} /><Text style={{ color: C.blanc, fontSize: 15, lineHeight: 21, flex: 1 }}>{info}</Text></View> : null}
        <Champ label="Produit" value={f.produit} onChangeText={maj("produit")} placeholder="Ex. : Lave-linge Bosch Série 6" autoCapitalize="sentences" />
        <View style={{ flexDirection: "row", gap: 10 }}>
          <View style={{ flex: 1 }}><Champ label="Date d'achat" value={f.date} onChangeText={maj("date")} placeholder="JJ/MM/AAAA" keyboardType="numbers-and-punctuation" /></View>
          <View style={{ flex: 1 }}><Champ label="Prix (€)" value={f.prix} onChangeText={maj("prix")} placeholder="Ex. : 549,90" keyboardType="decimal-pad" /></View>
        </View>
        <Champ label="Magasin ou site" value={f.magasin} onChangeText={maj("magasin")} placeholder="Ex. : Darty, Amazon, Leroy Merlin" />
        <View style={[s.carte, { flexDirection: "row", alignItems: "center", marginBottom: 16 }]}>
          <View style={{ flex: 1, paddingRight: 10 }}>
            <Text style={{ fontSize: 16, fontWeight: "600", color: C.blanc }}>Acheté en ligne</Text>
            <Text style={{ fontSize: 13, color: C.pale, marginTop: 2 }}>Vous avez alors 14 jours pour le renvoyer, sans raison.</Text>
          </View>
          <Switch value={enLigne} onValueChange={setEnLigne} trackColor={{ true: C.menthe, false: C.bord }} />
        </View>
        <Text style={s.label}>Garantie</Text>
        <Choix options={[{ v: 24, t: "Légale (2 ans)" }, { v: 36, t: "3 ans" }, { v: 60, t: "5 ans" }, { v: -1, t: "Autre" }]} valeur={garantie} onChange={setGarantie} />
        {garantie === -1 ? <View style={{ marginTop: 10 }}><Champ label="Durée totale en mois" value={autreDuree} onChangeText={setAutreDuree} keyboardType="number-pad" placeholder="Ex. : 48" /></View> : null}
        <Text style={[s.aide, { marginBottom: 16 }]}>Tout produit neuf est couvert 2 ans par la garantie légale. Choisissez plus si le fabricant ou une extension couvre plus longtemps.</Text>
        <View style={{ flexDirection: "row", gap: 10 }}>
          <View style={{ flex: 1 }}><Champ label="Marque" value={f.marque} onChangeText={maj("marque")} placeholder="Facultatif" /></View>
          <View style={{ flex: 1 }}><Champ label="Modèle" value={f.modele} onChangeText={maj("modele")} placeholder="Facultatif" autoCapitalize="characters" /></View>
        </View>
        <Champ label="Numéro de série" value={f.serie} onChangeText={maj("serie")} placeholder="Facultatif, souvent sous l'appareil" autoCapitalize="characters" />
        <Text style={s.label}>Catégorie</Text>
        <Choix options={Object.entries(CATEGORIES).map(([v, t]) => ({ v, t }))} valeur={f.categorie} onChange={maj("categorie")} />
        <View style={{ height: 14 }} />
        <Champ label="Notes" value={f.notes} onChangeText={maj("notes")} placeholder="Ex. : rangé au garage, carte de garantie dans le tiroir" multiline />
        <Text style={s.label}>Photos ({photos.length})</Text>
        <ScrollView horizontal contentContainerStyle={{ gap: 10, paddingVertical: 4 }}>
          {photos.map((u) => (
            <Pressable key={u} onLongPress={() => setPhotos((l) => l.filter((x) => x !== u))}>
              <Image source={{ uri: u }} style={{ width: 72, height: 96, borderRadius: 8, backgroundColor: C.grisClair }} />
            </Pressable>
          ))}
          <Pressable onPress={() => photo("camera", false)} style={{ width: 72, height: 96, borderRadius: 8, borderWidth: 1.5, borderStyle: "dashed", borderColor: C.bord, alignItems: "center", justifyContent: "center" }}>
            <Text style={{ fontSize: 26, color: C.gris }}>+</Text>
          </Pressable>
        </ScrollView>
        <Text style={[s.aide, { marginBottom: 20 }]}>Ajoutez aussi la carte de garantie ou l'étiquette du produit. Appui long sur une photo pour la retirer.</Text>
        <Bouton titre={id ? "Enregistrer" : "Ajouter l'achat"} onPress={valider} charge={enCours} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Tuile({ icone, titre, texte, onPress, principal }: { icone: React.ReactNode; titre: string; texte: string; onPress: () => void; principal?: boolean }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [s.carte, { flexDirection: "row", alignItems: "center", gap: 14, paddingVertical: 16 }, principal && { backgroundColor: C.menthe, borderColor: C.menthe }, pressed && { opacity: 0.85 }]}>
      <View style={{ width: 46, height: 46, borderRadius: 23, alignItems: "center", justifyContent: "center", backgroundColor: principal ? "rgba(15,27,45,0.12)" : "rgba(47,208,140,0.12)" }}>{icone}</View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 17, fontWeight: "800", color: principal ? C.fond : C.blanc }}>{titre}</Text>
        <Text style={{ fontSize: 14, color: principal ? "rgba(15,27,45,0.7)" : C.pale, marginTop: 2 }}>{texte}</Text>
      </View>
      <IcoChevron couleur={principal ? C.fond : C.pale} />
    </Pressable>
  );
}
