import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { space } from "@/constants/theme";
import type { Review } from "@/lib/catalog";
import { useDataClient } from "@/lib/data-client";
import { ConfirmDialog } from "./ui/dialog";
import { StarIcon } from "./ui/icons";
import { AppText, Button, Card } from "./ui/primitives";

export function ReviewCard({
  review,
  title,
  onDeleted,
}: {
  review: Review;
  title?: string;
  onDeleted: () => void;
}) {
  const client = useDataClient();
  const [confirming, setConfirming] = useState(false);
  const date = new Date(review.createdAt).toLocaleDateString("es-MX", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  return (
    <Card>
      <AppText variant="cardTitle">{title ?? review.authorName}</AppText>
      <View style={styles.rating}>
        <StarIcon filled size={16} />
        <AppText variant="small" tone="muted">
          {review.rating} de 5 · {date}
        </AppText>
      </View>
      <AppText>“{review.comment}”</AppText>
      {review.isMine && (
        <>
          <Button variant="ghost" onPress={() => setConfirming(true)}>
            Eliminar reseña
          </Button>
          <ConfirmDialog
            visible={confirming}
            title="¿Eliminar esta reseña?"
            description="Dejará de verse en el perfil del prestador. Esta acción no se puede deshacer."
            confirmLabel="Eliminar reseña"
            onClose={() => setConfirming(false)}
            onConfirm={async () => {
              await client.deleteReview(review.id);
              setConfirming(false);
              onDeleted();
            }}
          />
        </>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  rating: { flexDirection: "row", alignItems: "center", gap: space.xxs },
});
