import { Link, type Href } from "expo-router";
import {
  useId,
  useState,
  type ComponentRef,
  type PropsWithChildren,
  type ReactNode,
  type Ref,
} from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextProps,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import { ApiError } from "@/lib/api";
import { color, component, radius, space, type } from "@/constants/theme";
import { useResponsive } from "@/hooks/use-responsive";
import { AlertIcon, WifiOffIcon } from "./icons";

export type ViewRef = ComponentRef<typeof View>;

type Tone = "ink" | "muted" | "brand" | "danger" | "onBrand";

export function AppText({
  variant = "body",
  tone = "ink",
  level,
  style,
  ...props
}: TextProps & { variant?: keyof typeof type; tone?: Tone; level?: 1 | 2 | 3 }) {
  const heading = level ? ({ role: "heading", "aria-level": level } as object) : {};
  return <Text {...heading} {...props} style={[type[variant], { color: color[tone] }, style]} />;
}

type ButtonProps = PropsWithChildren<{
  onPress?: () => void;
  href?: Href;
  variant?: "primary" | "secondary" | "surface" | "ghost" | "danger";
  busy?: boolean;
  disabled?: boolean;
  label?: string;
  icon?: ReactNode;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<ViewRef>;
}>;

export function Button({
  children,
  onPress,
  href,
  variant = "primary",
  busy,
  disabled,
  label,
  icon,
  style,
  ref,
}: ButtonProps) {
  // Link asChild descarta los estilos en forma de función: el estado va aparte
  const [pressed, setPressed] = useState(false);
  const inactive = busy || disabled;
  const ink: Tone = variant === "primary" || variant === "danger" ? "onBrand" : "brand";
  const body = (
    <Pressable
      ref={ref}
      accessibilityRole={href ? "link" : "button"}
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!inactive, busy: !!busy }}
      disabled={inactive}
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      style={StyleSheet.flatten([
        styles.button,
        styles[variant],
        inactive && styles.inactive,
        pressed && styles.pressed,
        style,
      ])}
    >
      {busy ? (
        <ActivityIndicator color={color[ink]} />
      ) : (
        <>
          {icon}
          <AppText variant="bodyStrong" tone={ink} style={styles.buttonText}>
            {children}
          </AppText>
        </>
      )}
    </Pressable>
  );
  return href ? (
    <Link href={href} asChild>
      {body}
    </Link>
  ) : (
    body
  );
}

export function FieldError({ id, message }: { id?: string; message?: string }) {
  if (!message) return null;
  return (
    <View nativeID={id} style={styles.fieldError} accessibilityRole="alert">
      <AlertIcon size={component.icon.sm} tint={color.danger} />
      <AppText variant="small" tone="danger" style={styles.flex}>
        {message}
      </AppText>
    </View>
  );
}

export function TextField({
  label,
  hint,
  error,
  style,
  ...props
}: TextInputProps & { label: string; hint?: string; error?: string }) {
  const id = useId();
  const [focused, setFocused] = useState(false);
  const described = {
    "aria-invalid": !!error,
    "aria-describedby": error ? `${id}-error` : hint ? `${id}-hint` : undefined,
  } as object;
  return (
    <View style={styles.field}>
      <AppText variant="label">{label}</AppText>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={color.muted}
        {...described}
        {...props}
        onFocus={(event) => {
          setFocused(true);
          props.onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          props.onBlur?.(event);
        }}
        style={[
          styles.input,
          props.multiline && styles.multiline,
          focused && styles.inputFocus,
          !!error && styles.inputError,
          style as StyleProp<TextStyle>,
        ]}
      />
      {!!hint && (
        <AppText nativeID={`${id}-hint`} variant="small" tone="muted">
          {hint}
        </AppText>
      )}
      <FieldError id={`${id}-error`} message={error} />
    </View>
  );
}

export function Notice({ message, error }: { message: string; error?: boolean }) {
  if (!message) return null;
  return (
    <View
      accessibilityRole={error ? "alert" : undefined}
      accessibilityLiveRegion="polite"
      style={[styles.notice, error && styles.noticeError]}
    >
      <AppText variant="small" tone={error ? "danger" : "brand"}>
        {message}
      </AppText>
    </View>
  );
}

export function Card({ children, style }: PropsWithChildren<{ style?: StyleProp<ViewStyle> }>) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Panel({ children, style }: PropsWithChildren<{ style?: StyleProp<ViewStyle> }>) {
  return <View style={[styles.panel, style]}>{children}</View>;
}

export function Pill({ label, muted, danger }: { label: string; muted?: boolean; danger?: boolean }) {
  return (
    <View style={[styles.pill, muted && styles.pillMuted, danger && styles.pillDanger]}>
      <AppText variant="smallStrong" tone={danger ? "danger" : muted ? "muted" : "brand"}>
        {label}
      </AppText>
    </View>
  );
}

/** Rejilla de columnas iguales; la última fila conserva el ancho de columna. */
export function Grid({ columns, children }: { columns: number; children: ReactNode[] }) {
  const rows: ReactNode[][] = [];
  for (let index = 0; index < children.length; index += columns)
    rows.push(children.slice(index, index + columns));
  return (
    <View style={styles.grid}>
      {rows.map((row, rowIndex) => (
        <View key={rowIndex} style={styles.gridRow}>
          {Array.from({ length: columns }, (_, cell) => (
            <View key={cell} style={styles.gridCell}>
              {row[cell]}
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

export function Skeleton({ height = 24, width = "100%" }: { height?: number; width?: ViewStyle["width"] }) {
  return <View style={[styles.skeleton, { height, width }]} />;
}

export function Page({
  title,
  subtitle,
  level = 1,
  children,
}: PropsWithChildren<{ title?: string; subtitle?: string; level?: 1 }>) {
  const { desktop, gutter } = useResponsive();
  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      style={styles.flex}
      contentContainerStyle={[
        styles.page,
        { paddingHorizontal: gutter, paddingVertical: desktop ? space.xxxl : space.xl },
      ]}
    >
      <View style={styles.pageInner}>
        {!!title && (
          <View style={styles.pageHead}>
            <AppText variant={desktop ? "hero" : "title"} level={level}>
              {title}
            </AppText>
            {!!subtitle && <AppText tone="muted">{subtitle}</AppText>}
          </View>
        )}
        {children}
      </View>
    </ScrollView>
  );
}

export function Pagination({
  page,
  total,
  pageSize,
  onChange,
}: {
  page: number;
  total: number;
  pageSize: number;
  onChange: (page: number) => void;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages <= 1) return null;
  return (
    <View style={styles.pagination} accessibilityRole="toolbar" accessibilityLabel="Paginación">
      <Button variant="surface" disabled={page <= 1} onPress={() => onChange(page - 1)} style={styles.pageButton}>
        Anterior
      </Button>
      <AppText variant="smallStrong" style={styles.pageLabel} accessibilityLiveRegion="polite">
        Página {page} de {pages}
      </AppText>
      <Button variant="surface" disabled={page >= pages} onPress={() => onChange(page + 1)} style={styles.pageButton}>
        Siguiente
      </Button>
    </View>
  );
}

export function StateBlock({
  icon,
  title,
  message,
  action,
}: {
  icon?: ReactNode;
  title: string;
  message: string;
  action?: ReactNode;
}) {
  return (
    <Card style={styles.state}>
      {icon}
      <AppText variant="cardTitle" level={2}>
        {title}
      </AppText>
      <AppText tone="muted">{message}</AppText>
      {action}
    </Card>
  );
}

/** Estado de error de un bloque: distingue sin conexión, sesión requerida y fallo general. */
export function ErrorState({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  const status = error instanceof ApiError ? error.status : -1;
  const message = error instanceof Error ? error.message : "No se pudo completar la operación.";
  if (status === 401)
    return (
      <StateBlock
        title="Inicia sesión para continuar"
        message="Necesitas una cuenta para ver a los prestadores y agendar citas."
        action={<Button href="/iniciar-sesion">Iniciar sesión</Button>}
      />
    );
  const offline = status === 0;
  return (
    <StateBlock
      icon={
        offline ? (
          <WifiOffIcon tint={color.muted} />
        ) : (
          <AlertIcon tint={color.danger} />
        )
      }
      title={offline ? "Sin conexión" : "No pudimos cargar esta información"}
      message={message}
      action={
        <Button variant="secondary" onPress={onRetry}>
          Reintentar
        </Button>
      }
    />
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  button: {
    minHeight: component.button.height,
    borderRadius: component.button.radius,
    paddingHorizontal: component.button.paddingX,
    paddingVertical: space.xs,
    flexDirection: "row",
    gap: space.xs,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: { textAlign: "center" },
  primary: { backgroundColor: color.brand },
  secondary: { backgroundColor: color.tint },
  surface: { backgroundColor: color.surface },
  ghost: { backgroundColor: "transparent" },
  danger: { backgroundColor: color.danger },
  inactive: { opacity: 0.55 },
  pressed: { opacity: 0.8 },
  field: { gap: space.xs },
  input: {
    ...type.body,
    minHeight: component.input.height,
    borderWidth: 1,
    borderColor: color.border,
    borderRadius: component.input.radius,
    padding: component.input.padding,
    color: color.ink,
    backgroundColor: color.surface,
  },
  multiline: { minHeight: component.input.multilineHeight, textAlignVertical: "top" },
  inputFocus: { borderColor: color.brand },
  inputError: { borderColor: color.danger },
  fieldError: { flexDirection: "row", gap: space.xs, alignItems: "flex-start" },
  notice: {
    padding: space.sm,
    borderRadius: radius.control,
    backgroundColor: color.tint,
  },
  noticeError: { backgroundColor: color.dangerSurface },
  card: {
    backgroundColor: color.surface,
    borderRadius: component.card.radius,
    borderWidth: 1,
    borderColor: color.border,
    padding: component.card.padding,
    gap: component.card.gap,
  },
  panel: {
    backgroundColor: color.tint,
    borderRadius: component.panel.radius,
    padding: component.panel.padding,
    gap: component.panel.gap,
  },
  pill: {
    alignSelf: "flex-start",
    paddingHorizontal: space.sm,
    paddingVertical: space.xxs,
    borderRadius: radius.pill,
    backgroundColor: color.tint,
  },
  pillMuted: { backgroundColor: color.background },
  pillDanger: { backgroundColor: color.dangerSurface },
  grid: { gap: space.md },
  gridRow: { flexDirection: "row", gap: space.md },
  gridCell: { flex: 1, minWidth: 0 },
  skeleton: { backgroundColor: color.border, borderRadius: radius.control },
  page: { flexGrow: 1, alignItems: "center" },
  pageInner: { width: "100%", maxWidth: component.page.maxWidth, gap: component.page.gap },
  pageHead: { gap: space.xs },
  pagination: { flexDirection: "row", alignItems: "center", gap: space.sm },
  pageButton: { width: 104, paddingHorizontal: space.xs },
  pageLabel: { flex: 1, textAlign: "center" },
  state: { alignItems: "flex-start" },
});
