import * as ImagePicker from "expo-image-picker";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { Platform } from "react-native";
import type { useApi } from "./api";

type SignedUpload = {
  cloudName: string;
  publicId: string;
  fields: Record<string, string | boolean | number>;
};
export async function uploadPhoto(
  api: ReturnType<typeof useApi>,
  kind?: string,
) {
  // The server checks credentials before opening the picker; no document is collected when disabled.
  const signed = await api<SignedUpload>(
    kind ? "/uploads/provider-doc" : "/uploads/avatar",
    { method: "POST", body: JSON.stringify(kind ? { kind } : {}) },
  );
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsEditing: !kind,
    quality: 1,
  });
  if (result.canceled) return null;
  const asset = result.assets[0];
  const context = ImageManipulator.manipulate(asset.uri);
  if (asset.width > 1800) context.resize({ width: 1800 });
  const rendered = await context.renderAsync();
  const photo = await rendered.saveAsync({
    format: SaveFormat.JPEG,
    compress: 0.85,
  });
  const data = new FormData();
  for (const [key, value] of Object.entries(signed.fields))
    data.append(key, String(value));
  if (Platform.OS === "web")
    data.append("file", await (await fetch(photo.uri)).blob(), "documento.jpg");
  else
    data.append("file", {
      uri: photo.uri,
      type: "image/jpeg",
      name: "documento.jpg",
    } as unknown as Blob);
  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(signed.cloudName)}/image/upload`,
    { method: "POST", body: data },
  );
  if (!response.ok)
    throw new Error("No se pudo subir la imagen. Intenta de nuevo.");
  return { publicId: signed.publicId, format: "jpg" };
}
