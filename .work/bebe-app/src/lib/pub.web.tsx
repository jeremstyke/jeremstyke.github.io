// Version web (PWA tibou-app.com/app/, pour Android) : pas d'AdMob, à la place une sélection Amazon en lien avec la page
// (2 janv. 2027, Jeremy : « pour la PWA Android, il va falloir financer avec affiliation Amazon », « en lien avec l'app »).
// Liens de recherche Amazon avec l'identifiant Partenaires, ouverts dans un nouvel onglet, marqués comme liens affiliés.
import { useGlobalSearchParams, usePathname } from "expo-router";
import { useMemo } from "react";
import { Linking, Platform, Pressable, Text, View } from "react-native";

const TAG = "tiboupwa-21"; // identifiant Amazon Partenaires dédié à la PWA (créé par Jeremy le 2 janv. 2027)
type P = { e: string; nom: string; pourquoi: string; q: string };

const BIB: P[] = [
  { e: "🍼", nom: "Biberons anti-colique Philips Avent", pourquoi: "Moins d'air avalé, moins de coliques", q: "Philips Avent biberon anti-colique" },
  { e: "🔥", nom: "Chauffe-biberon rapide", pourquoi: "Le biberon de 3 h du matin prêt en 3 minutes", q: "chauffe biberon rapide Philips Avent" },
  { e: "🥛", nom: "Doseur de lait en poudre", pourquoi: "Les doses prêtes pour la journée", q: "doseur lait en poudre bébé" },
  { e: "🧼", nom: "Stérilisateur de biberons", pourquoi: "Propre en quelques minutes", q: "stérilisateur biberon électrique" },
];
const COUCHE: P[] = [
  { e: "🧷", nom: "Couches Pampers Harmonie", pourquoi: "Douces pour les peaux sensibles", q: "Pampers Harmonie couches" },
  { e: "🧴", nom: "Crème pour le change", pourquoi: "Contre les fesses rouges", q: "crème change bébé Mustela" },
  { e: "🎒", nom: "Matelas à langer nomade", pourquoi: "Changer bébé partout", q: "matelas à langer nomade" },
];
const DODO: P[] = [
  { e: "🌙", nom: "Veilleuse bébé", pourquoi: "Une lumière douce pour les tétées de nuit", q: "veilleuse bébé lumière douce" },
  { e: "😴", nom: "Gigoteuse", pourquoi: "Dormir au chaud sans couverture", q: "gigoteuse bébé" },
  { e: "📻", nom: "Babyphone vidéo", pourquoi: "Garder un œil sur la sieste", q: "babyphone vidéo" },
  { e: "🎵", nom: "Bruit blanc bébé", pourquoi: "Aide bébé à s'endormir", q: "machine bruit blanc bébé" },
];
const SANTE: P[] = [
  { e: "🌡️", nom: "Thermomètre frontal Braun", pourquoi: "La température en une seconde, sans réveiller bébé", q: "thermomètre frontal bébé Braun" },
  { e: "👃", nom: "Mouche-bébé Nosiboo", pourquoi: "Le nez dégagé quand il est enrhumé", q: "mouche bébé Nosiboo" },
  { e: "⚖️", nom: "Pèse-bébé", pourquoi: "Suivre son poids à la maison", q: "pèse bébé" },
  { e: "🦷", nom: "Anneau de dentition", pourquoi: "Soulage les poussées dentaires", q: "anneau de dentition bébé" },
];
const LIVRE: P[] = [
  { e: "📔", nom: "Album de naissance", pourquoi: "Pour imprimer les plus belles photos", q: "album naissance bébé" },
  { e: "👣", nom: "Kit empreintes bébé", pourquoi: "Garder ses petites mains et ses petits pieds", q: "kit empreinte bébé" },
  { e: "📸", nom: "Cartes étapes bébé", pourquoi: "Pour les photos de chaque mois", q: "cartes étapes bébé photo" },
];
const REPAS: P[] = [
  { e: "🥕", nom: "Robot cuiseur Béaba Babycook", pourquoi: "Les premières purées maison", q: "Béaba Babycook" },
  { e: "🥄", nom: "Cuillères bébé souples", pourquoi: "Pour la diversification", q: "cuillère bébé silicone" },
  { e: "🧣", nom: "Bavoirs à manches", pourquoi: "Moins de lessive", q: "bavoir à manches bébé" },
];
const FAMILLE: P[] = [
  { e: "👶", nom: "Porte-bébé physiologique", pourquoi: "Bébé contre soi, les mains libres", q: "porte bébé physiologique" },
  { e: "🎒", nom: "Sac à langer", pourquoi: "Tout le nécessaire en une fois", q: "sac à langer sac à dos" },
  ...DODO.slice(2, 3),
];

function choisir(chemin: string, id?: string): P[] {
  if (chemin.includes("sante")) return SANTE;
  if (chemin.includes("livre") || chemin.includes("succes") || chemin.includes("photo")) return LIVRE;
  if (chemin.includes("famille")) return FAMILLE;
  if (chemin.includes("guide") && id) {
    const m = Number((id.match(/mois-(\d+)/) || [])[1]);
    if (/dent/.test(id)) return SANTE.slice(3).concat(SANTE.slice(0, 1));
    if (/diversif|repas|manger/.test(id) || m >= 6) return REPAS;
    if (/sommeil|dodo|nuit/.test(id)) return DODO;
    if (/fievre|vaccin|rhume/.test(id)) return SANTE;
    if (/bain|change|couche/.test(id)) return COUCHE;
  }
  if (chemin.includes("stats")) return BIB;
  return [...BIB, ...DODO, ...COUCHE];
}

function lien(q: string) { return "https://www.amazon.fr/s?k=" + encodeURIComponent(q) + "&tag=" + TAG; }
function ouvrir(q: string) {
  const u = lien(q);
  if (Platform.OS === "web" && typeof window !== "undefined") window.open(u, "_blank", "noopener,noreferrer,sponsored");
  else Linking.openURL(u);
}
// Un produit au hasard, fixé pour la page affichée
function useProduit(decalage = 0) {
  const chemin = usePathname() || "";
  const { id } = useGlobalSearchParams<{ id?: string }>();
  return useMemo(() => { const l = choisir(chemin, typeof id === "string" ? id : undefined); return l[(Math.floor(Math.random() * l.length) + decalage) % l.length]; }, [chemin, id, decalage]);
}

const MENTION = "Lien affilié Amazon : Tibou : suivi bébé touche une petite commission, sans surcoût pour toi. C'est ce qui garde l'appli gratuite.";

export const choixPubDisponibles = () => false;
export function demarrerPub() { return Promise.resolve(); }
export async function ouvrirChoixPub() {}
export async function interstitielGuide(): Promise<void> {}
export async function interstitiel(): Promise<void> {}

export function BannierePub() {
  const p = useProduit();
  return (
    <Pressable accessibilityRole="link" accessibilityLabel={p.nom + " sur Amazon, lien affilié"} onPress={() => ouvrir(p.q)}
      style={{ marginTop: 10, borderRadius: 16, backgroundColor: "#FFF6E5", borderWidth: 1, borderColor: "#F3E2BF", padding: 10, flexDirection: "row", alignItems: "center", gap: 10 }}>
      <Text style={{ fontSize: 26 }}>{p.e}</Text>
      <View style={{ flex: 1 }}>
        <Text style={{ color: "#3B2F12", fontSize: 14, fontWeight: "700" }} numberOfLines={1}>{p.nom}</Text>
        <Text style={{ color: "#7A6535", fontSize: 12 }} numberOfLines={1}>{p.pourquoi} · lien affilié Amazon</Text>
      </View>
      <Text style={{ color: "#3B2F12", fontSize: 13, fontWeight: "700" }}>Voir</Text>
    </Pressable>
  );
}

export function PubNative() {
  const a = useProduit(0), b = useProduit(1);
  const liste = a.q === b.q ? [a] : [a, b];
  return (
    <View style={{ borderRadius: 22, backgroundColor: "#FFF6E5", borderWidth: 1, borderColor: "#F3E2BF", padding: 14, gap: 10 }}>
      <Text style={{ color: "#7A6535", fontSize: 12, fontWeight: "700" }}>Utile en ce moment</Text>
      {liste.map((p) => (
        <Pressable key={p.q} accessibilityRole="link" accessibilityLabel={p.nom + " sur Amazon, lien affilié"} onPress={() => ouvrir(p.q)} style={{ flexDirection: "row", alignItems: "center", gap: 12, minHeight: 48 }}>
          <View style={{ width: 46, height: 46, borderRadius: 14, backgroundColor: "#fff", alignItems: "center", justifyContent: "center" }}><Text style={{ fontSize: 24 }}>{p.e}</Text></View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: "#3B2F12", fontSize: 15, fontWeight: "700" }}>{p.nom}</Text>
            <Text style={{ color: "#7A6535", fontSize: 13 }}>{p.pourquoi}</Text>
          </View>
          <Text style={{ color: "#3B2F12", fontSize: 13, fontWeight: "700" }}>Voir sur Amazon</Text>
        </Pressable>
      ))}
      <Text style={{ color: "#9A8757", fontSize: 11 }}>{MENTION}</Text>
    </View>
  );
}
