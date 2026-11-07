import { useCallback, useId, useRef, useState, type PropsWithChildren, type RefObject } from "react";
import { Modal, Platform, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { color, component, radius, space } from "@/constants/theme";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { AppText, Button, Notice, type ViewRef } from "./primitives";

type DialogProps = PropsWithChildren<{
  visible: boolean;
  title: string;
  description?: string;
  onClose: () => void;
  /** Recibe el foco al abrir; si falta, va a la opción marcada o al primer control. */
  initialFocus?: RefObject<ViewRef | null>;
}>;

function focusInside(card: HTMLElement, initialFocus?: RefObject<ViewRef | null>) {
  const target =
    (initialFocus?.current as unknown as HTMLElement | null) ??
    card.querySelector<HTMLElement>('[aria-checked="true"]') ??
    card.querySelector<HTMLElement>('[tabindex="0"]');
  target?.focus();
}

/**
 * Modal accesible. En web, react-native-web aporta role="dialog", aria-modal,
 * la trampa de foco, Esc y la devolución del foco al control de origen; aquí se
 * añade el nombre del diálogo y el foco inicial.
 */
export function Dialog({ visible, title, description, onClose, initialFocus, children }: DialogProps) {
  const reduced = useReducedMotion();
  const titleId = useId();
  const descriptionId = useId();
  const described = !!description;

  // El portal del modal se monta después de abrirlo: se actúa cuando la tarjeta ya existe
  const attachCard = useCallback(
    (node: ViewRef | null) => {
      if (!node || Platform.OS !== "web") return;
      const card = node as unknown as HTMLElement;
      const host = card.closest("[aria-modal]");
      host?.setAttribute("aria-labelledby", titleId);
      if (described) host?.setAttribute("aria-describedby", descriptionId);
      // Dos cuadros: la trampa debe guardar antes el control de origen para devolverle el foco
      requestAnimationFrame(() => requestAnimationFrame(() => focusInside(card, initialFocus)));
    },
    [titleId, descriptionId, described, initialFocus],
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType={reduced ? "none" : "fade"}
      onRequestClose={onClose}
    >
      <View style={styles.root}>
        <Pressable
          accessible={false}
          focusable={false}
          importantForAccessibility="no"
          onPress={onClose}
          style={StyleSheet.absoluteFill}
        />
        <View ref={attachCard} accessibilityViewIsModal style={styles.card}>
          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            <AppText nativeID={titleId} variant="section" level={2}>
              {title}
            </AppText>
            {!!description && (
              <AppText nativeID={descriptionId} tone="muted">
                {description}
              </AppText>
            )}
            {children}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

export function ConfirmDialog({
  visible,
  title,
  description,
  confirmLabel,
  onClose,
  onConfirm,
}: {
  visible: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  onClose: () => void;
  /** Debe rechazar con un Error si falla: el mensaje se muestra dentro del modal. */
  onConfirm: () => Promise<void>;
}) {
  const backRef = useRef<ViewRef>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const close = () => {
    setError("");
    onClose();
  };

  async function confirm() {
    setBusy(true);
    setError("");
    try {
      await onConfirm();
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo completar la operación. Inténtalo de nuevo.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog
      visible={visible}
      title={title}
      description={description}
      onClose={close}
      initialFocus={backRef}
    >
      <Notice message={error} error />
      <View style={styles.actions}>
        <Button ref={backRef} variant="secondary" disabled={busy} onPress={close}>
          Volver
        </Button>
        <Button variant="danger" busy={busy} onPress={confirm}>
          {confirmLabel}
        </Button>
      </View>
    </Dialog>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: color.scrim,
    alignItems: "center",
    justifyContent: "center",
    padding: component.dialog.margin,
  },
  card: {
    width: "100%",
    maxWidth: component.dialog.maxWidth,
    maxHeight: "100%",
    backgroundColor: color.surface,
    borderRadius: radius.card,
  },
  content: { padding: component.dialog.padding, gap: space.md },
  actions: { gap: space.xs },
});
