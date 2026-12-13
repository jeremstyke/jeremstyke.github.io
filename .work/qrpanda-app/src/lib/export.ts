// Export du QR code en image : partage ou enregistrement dans Photos.
import { RefObject } from "react";
import { Platform } from "react-native";
import { captureRef } from "react-native-view-shot";
import * as Sharing from "expo-sharing";
import * as MediaLibrary from "expo-media-library";

async function image(ref: RefObject<any>) { return captureRef(ref, { format: "png", quality: 1, result: "tmpfile", width: 1024, height: 1024 }); }
export async function partager(ref: RefObject<any>, titre: string) {
  if (Platform.OS === "web") return false;
  const uri = await image(ref); await Sharing.shareAsync(uri, { mimeType: "image/png", dialogTitle: titre, UTI: "public.png" }); return true;
}
export async function dansPhotos(ref: RefObject<any>) {
  if (Platform.OS === "web") return false;
  const p = await MediaLibrary.requestPermissionsAsync(true); if (!p.granted) return false;
  await MediaLibrary.saveToLibraryAsync(await image(ref)); return true;
}
