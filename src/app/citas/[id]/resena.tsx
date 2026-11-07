import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useState } from "react";
import { StyleSheet, View } from "react-native";
import { RequireSession } from "@/components/require-session";
import { StarInput } from "@/components/ui/pickers";
import {
  AppText,
  Button,
  Card,
  ErrorState,
  Notice,
  Page,
  Skeleton,
  TextField,
} from "@/components/ui/primitives";
import { space } from "@/constants/theme";
import { useResource } from "@/hooks/use-resource";
import { personName } from "@/lib/catalog";
import { useDataClient } from "@/lib/data-client";

const COMMENT_MIN = 10;
const COMMENT_MAX = 1000;

function ReviewForm({ id }: { id: string }) {
  const client = useDataClient();
  const appointment = useResource(useCallback(() => client.getAppointment(id), [client, id]));
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [errors, setErrors] = useState<{ rating?: string; comment?: string }>({});
  const [failure, setFailure] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    const found = {
      rating: rating ? undefined : "Elige de 1 a 5 estrellas.",
      comment:
        comment.trim().length < COMMENT_MIN
          ? `Cuéntanos un poco más: al menos ${COMMENT_MIN} caracteres.`
          : undefined,
    };
    setErrors(found);
    setFailure("");
    if (found.rating || found.comment) return;
    setBusy(true);
    try {
      await client.createReview(id, { rating, comment: comment.trim() });
      router.replace({ pathname: "/mis-citas", params: { tab: "historial", aviso: "resena" } });
    } catch (e) {
      setFailure(e instanceof Error ? e.message : "No se pudo publicar tu reseña. Inténtalo de nuevo.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Page title="Reseñar cita">
      {appointment.error ? (
        <ErrorState error={appointment.error} onRetry={appointment.reload} />
      ) : !appointment.data ? (
        <Skeleton height={280} />
      ) : (
        <View style={styles.column}>
          <Card style={styles.form}>
            <AppText variant="cardTitle" level={2}>
              {appointment.data.service}
            </AppText>
            <AppText tone="muted">{personName(appointment.data.provider?.user)}</AppText>
            <StarInput
              label="Tu calificación *"
              value={rating}
              error={errors.rating}
              onChange={(value) => {
                setRating(value);
                setErrors((current) => ({ ...current, rating: undefined }));
              }}
            />
            <TextField
              label="Tu comentario *"
              value={comment}
              onChangeText={(value) => {
                setComment(value);
                setErrors((current) => ({ ...current, comment: undefined }));
              }}
              multiline
              maxLength={COMMENT_MAX}
              hint={`Entre ${COMMENT_MIN} y ${COMMENT_MAX} caracteres.`}
              error={errors.comment}
            />
            <Notice message={failure} error />
            <Button busy={busy} onPress={submit}>
              Publicar reseña
            </Button>
            <Button variant="ghost" href="/mis-citas?tab=historial" disabled={busy}>
              Volver
            </Button>
          </Card>
        </View>
      )}
    </Page>
  );
}

export default function ReviewScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <RequireSession>
      <ReviewForm id={id} />
    </RequireSession>
  );
}

const styles = StyleSheet.create({
  column: { width: "100%", maxWidth: 640 },
  form: { gap: space.md },
});
