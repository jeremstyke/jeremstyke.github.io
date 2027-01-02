// Photo de profil (2 janv. 2027, Jeremy : « pour les parents et le bébé, on devrait pouvoir mettre une photo de profil si on veut »).
// Sans photo : la pastille colorée avec l'initiale, comme avant.
import { useEffect, useState } from "react";
import { ActionSheetIOS, Alert, Image, Platform, Pressable, View } from "react-native";
import { T, vibrer } from "./ui";
import { nouvellePhoto, supprimerPhoto, urlsPhotos } from "../lib/photos";
import { changerAvatar, useStore } from "../lib/store";
import { C } from "../lib/theme";

export function Avatar({ id, nom, t = 36, fond = C.violetPale, encre = C.encre, bord }: { id: string; nom: string; t?: number; fond?: string; encre?: string; bord?: string }) {
  const photo = useStore((e) => e.avatars[id]);
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => { let ok = true; if (photo) urlsPhotos([photo]).then((u) => { if (ok) setUrl(u[photo] || null); }); else setUrl(null); return () => { ok = false; }; }, [photo]);
  const st = { width: t, height: t, borderRadius: t / 2, borderWidth: bord ? 2 : 0, borderColor: bord };
  if (photo && url) return <Image source={{ uri: url }} style={st} accessibilityLabel={nom} />;
  return (
    <View style={[st, { backgroundColor: fond, alignItems: "center", justifyContent: "center" }]} accessibilityLabel={nom}>
      <T f="titre" style={{ fontSize: t * 0.44, color: encre }}>{(nom || "?").trim().slice(0, 1).toUpperCase()}</T>
    </View>
  );
}

// Avatar qu'on touche pour choisir, changer ou retirer la photo
export function AvatarModifiable(p: { id: string; nom: string; t?: number; fond?: string; encre?: string }) {
  const photo = useStore((e) => e.avatars[p.id]);
  const [envoi, setEnvoi] = useState(false);
  const prendre = async (src: "camera" | "galerie") => {
    setEnvoi(true);
    try { const r = await nouvellePhoto(src, true); if (r) { const ancienne = photo; await changerAvatar(p.id, r.id); if (ancienne) supprimerPhoto(ancienne); } }
    catch (e: any) { Alert.alert(String(e?.message) === "permission" ? "Accès refusé" : "Photo non envoyée", String(e?.message) === "permission" ? "Autorise l'accès dans les Réglages de l'iPhone." : "Vérifie ta connexion et réessaie."); }
    setEnvoi(false);
  };
  const retirer = async () => { const ancienne = photo; await changerAvatar(p.id, null); if (ancienne) supprimerPhoto(ancienne); };
  const menu = () => {
    vibrer();
    const choix = ["Prendre une photo", "Choisir dans mes photos", ...(photo ? ["Retirer la photo"] : []), "Annuler"];
    if (Platform.OS === "ios") ActionSheetIOS.showActionSheetWithOptions({ options: choix, cancelButtonIndex: choix.length - 1, destructiveButtonIndex: photo ? 2 : undefined, title: "Photo de " + p.nom },
      (i) => { if (i === 0) prendre("camera"); else if (i === 1) prendre("galerie"); else if (photo && i === 2) retirer(); });
    else Alert.alert("Photo de " + p.nom, undefined, [{ text: "Prendre une photo", onPress: () => prendre("camera") }, { text: "Choisir dans mes photos", onPress: () => prendre("galerie") }, ...(photo ? [{ text: "Retirer la photo", style: "destructive" as const, onPress: retirer }] : []), { text: "Annuler", style: "cancel" as const }]);
  };
  const t = p.t || 48;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={"Photo de profil de " + p.nom} onPress={menu} disabled={envoi} style={{ opacity: envoi ? 0.5 : 1 }}>
      <Avatar {...p} t={t} />
      <View style={{ position: "absolute", right: -2, bottom: -2, width: t * 0.42, height: t * 0.42, borderRadius: t, backgroundColor: C.violet, borderWidth: 2, borderColor: C.blanc, alignItems: "center", justifyContent: "center" }}>
        <T f="gras" style={{ color: "#fff", fontSize: t * 0.24, lineHeight: t * 0.3 }}>{photo ? "✎" : "+"}</T>
      </View>
    </Pressable>
  );
}
