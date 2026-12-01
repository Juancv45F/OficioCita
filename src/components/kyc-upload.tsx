import * as ImagePicker from "expo-image-picker";
import { createElement, useEffect, useRef, useState } from "react";
import { Image, Platform, StyleSheet, View } from "react-native";
import { SelectField } from "@/components/ui/pickers";
import { AppText, Button, Card, Notice } from "@/components/ui/primitives";
import { color, radius, space } from "@/constants/theme";
import { useApi } from "@/lib/api";

const MAX_BYTES = 4 * 1024 * 1024;
const types = [
  { value: "ine", label: "INE (frente)" },
  { value: "ine_reverso", label: "INE (reverso)" },
  { value: "antecedentes", label: "Carta de antecedentes no penales" },
];

type Picked = { uri: string; blob?: Blob; type: string; size?: number };

/** Validación de confianza (KYC): cámara o archivo, vista previa y envío por FormData a POST /api/v1/kyc. */
export function KycUpload() {
  const api = useApi();
  const [kind, setKind] = useState("ine");
  const [picked, setPicked] = useState<Picked | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState({ text: "", error: false });
  const video = useRef<HTMLVideoElement | null>(null);

  useEffect(() => () => stream?.getTracks().forEach((track) => track.stop()), [stream]);
  // El <video> se monta en el mismo render que recibe el stream
  useEffect(() => {
    if (video.current) video.current.srcObject = stream;
  }, [stream]);

  const fail = (error: unknown) =>
    setMessage({ text: error instanceof Error ? error.message : "No se pudo completar la acción.", error: true });

  async function openCamera() {
    setMessage({ text: "", error: false });
    try {
      if (Platform.OS === "web") {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error("Este navegador no permite usar la cámara.");
        setStream(await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } }));
        return;
      }
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) throw new Error("Permite el acceso a la cámara para tomar la foto.");
      const result = await ImagePicker.launchCameraAsync({ mediaTypes: ["images"], quality: 0.8 });
      if (!result.canceled) {
        const asset = result.assets[0];
        setPicked({ uri: asset.uri, type: asset.mimeType ?? "image/jpeg", size: asset.fileSize });
      }
    } catch (error) {
      fail(error instanceof DOMException ? new Error("No se concedió el permiso de cámara.") : error);
    }
  }

  function capture() {
    const element = video.current;
    if (!element || !stream) return;
    const canvas = document.createElement("canvas");
    canvas.width = element.videoWidth;
    canvas.height = element.videoHeight;
    canvas.getContext("2d")?.drawImage(element, 0, 0);
    canvas.toBlob(
      (blob) => {
        if (blob) setPicked({ uri: URL.createObjectURL(blob), blob, type: "image/jpeg", size: blob.size });
        setStream(null);
      },
      "image/jpeg",
      0.85,
    );
  }

  async function chooseFile() {
    setMessage({ text: "", error: false });
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 1 });
    if (result.canceled) return;
    const asset = result.assets[0];
    setPicked({
      uri: asset.uri,
      blob: asset.file,
      type: asset.mimeType ?? asset.file?.type ?? "image/jpeg",
      size: asset.fileSize ?? asset.file?.size,
    });
  }

  async function send() {
    if (!picked) return;
    if ((picked.size ?? 0) > MAX_BYTES) return fail(new Error("El archivo supera 4 MB. Elige una imagen más ligera."));
    setBusy(true);
    try {
      const data = new FormData();
      data.append("tipo", kind);
      if (Platform.OS === "web")
        data.append("archivo", picked.blob ?? (await (await fetch(picked.uri)).blob()), "documento.jpg");
      else data.append("archivo", { uri: picked.uri, type: picked.type, name: "documento.jpg" } as unknown as Blob);
      await api("/api/v1/kyc", { method: "POST", body: data });
      setPicked(null);
      setMessage({ text: "Documento enviado. Lo revisaremos para validar tu perfil.", error: false });
    } catch (error) {
      fail(error);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <AppText variant="cardTitle" level={2}>
        Validación de confianza
      </AppText>
      <AppText tone="muted">Toma o sube una foto legible de tu identificación o carta de antecedentes.</AppText>
      <SelectField compact label="Documento" value={kind} options={types} onChange={setKind} />
      {stream ? (
        <View style={styles.preview}>
          {createElement("video", {
            ref: video,
            autoPlay: true,
            playsInline: true,
            muted: true,
            "aria-label": "Vista de la cámara",
            style: { width: "100%", borderRadius: radius.card, background: color.ink },
          })}
          <Button onPress={capture}>Tomar foto</Button>
          <Button variant="secondary" onPress={() => setStream(null)}>
            Cancelar
          </Button>
        </View>
      ) : (
        <View style={styles.actions}>
          <Button variant="secondary" onPress={openCamera}>
            Usar cámara
          </Button>
          <Button variant="secondary" onPress={chooseFile}>
            Elegir archivo
          </Button>
        </View>
      )}
      {picked && (
        <View style={styles.preview}>
          <Image accessibilityLabel="Vista previa del documento" source={{ uri: picked.uri }} style={styles.image} />
          <Button busy={busy} onPress={send}>
            Enviar documento
          </Button>
        </View>
      )}
      <Notice message={message.text} error={message.error} />
    </Card>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: "row", flexWrap: "wrap", gap: space.xs },
  preview: { gap: space.xs },
  image: { width: "100%", aspectRatio: 4 / 3, borderRadius: radius.card, backgroundColor: color.tint, resizeMode: "contain" },
});
