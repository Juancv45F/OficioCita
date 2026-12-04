import * as ImagePicker from "expo-image-picker";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { Alert, Platform } from "react-native";
import type { useApi } from "./api";

type SignedUpload = {
  cloudName: string;
  publicId: string;
  fields: Record<string, string | boolean | number>;
};
// Alert con botones no funciona en web; allí se mantiene solo el selector de archivos.
function chooseSource(): Promise<"camera" | "library" | null> {
  if (Platform.OS === "web") return Promise.resolve("library");
  return new Promise((resolve) =>
    Alert.alert(
      "Agregar foto",
      "¿Cómo quieres agregar la imagen?",
      [
        { text: "Tomar foto", onPress: () => resolve("camera") },
        { text: "Elegir de galería", onPress: () => resolve("library") },
        { text: "Cancelar", style: "cancel", onPress: () => resolve(null) },
      ],
      { cancelable: true, onDismiss: () => resolve(null) },
    ),
  );
}

export async function uploadPhoto(
  api: ReturnType<typeof useApi>,
  kind?: string,
) {
  // The server checks credentials before opening the picker; no document is collected when disabled.
  const signed = await api<SignedUpload>(
    kind ? "/uploads/provider-doc" : "/uploads/avatar",
    { method: "POST", body: JSON.stringify(kind ? { kind } : {}) },
  );
  const source = await chooseSource();
  if (!source) return null;
  const options: ImagePicker.ImagePickerOptions = {
    mediaTypes: ["images"],
    allowsEditing: !kind,
    quality: 1,
  };
  if (source === "camera" && !(await ImagePicker.requestCameraPermissionsAsync()).granted) {
    Alert.alert(
      "Permiso de cámara",
      "OficioCita necesita acceso a la cámara para fotografiar tus documentos. Actívalo en los ajustes del dispositivo.",
    );
    return null;
  }
  const result =
    source === "camera"
      ? await ImagePicker.launchCameraAsync(options)
      : await ImagePicker.launchImageLibraryAsync(options);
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
