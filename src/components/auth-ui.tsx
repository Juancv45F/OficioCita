import { Link, type Href } from "expo-router";
import { useState, type PropsWithChildren, type ReactNode } from "react";
import Svg, { Circle, Path } from "react-native-svg";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  type TextInputProps,
  useWindowDimensions,
  View,
  Image
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export const colors = {
  brand: "#164E63",
  ink: "#102F3A",
  muted: "#536872",
  background: "#F5F8F8",
  tint: "#E4F1F1",
  border: "#C9D6DA",
  danger: "#B42318",
};
export function Action({
  children,
  onPress,
  busy,
  secondary,
  disabled,
  selected,
}: PropsWithChildren<{
  onPress: () => void;
  busy?: boolean;
  secondary?: boolean;
  disabled?: boolean;
  selected?: boolean;
}>) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: busy || disabled, busy, selected }}
      disabled={busy || disabled}
      onPress={onPress}
      style={({ pressed }) => [
        s.button,
        secondary && s.secondary,
        (busy || disabled) && { opacity: 0.55 },
        pressed && { opacity: 0.8 },
      ]}
    >
      {busy ? (
        <ActivityIndicator color={secondary ? colors.brand : "white"} />
      ) : (
        <Text style={[s.buttonText, secondary && { color: colors.brand }]}>
          {children}
        </Text>
      )}
    </Pressable>
  );
}
export function Field({
  label,
  error,
  endAdornment,
  ...props
}: TextInputProps & { label: string; error?: string; endAdornment?: ReactNode }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ gap: 8 }}>
      <Text style={s.label}>{label}</Text>
      <View style={{ position: "relative" }}>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.muted}
        {...props}
        onFocus={(e) => {
          setFocused(true);
          props.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          props.onBlur?.(e);
        }}
        style={[
          s.input,
          props.multiline && { minHeight: 100, textAlignVertical: "top" },
          focused && s.focus,
          !!error && { borderColor: colors.danger },
          props.style,
          !!endAdornment && { paddingRight: 56 },
        ]}
      />
      {endAdornment}
      </View>
      {!!error && (
        <Text accessibilityRole="alert" style={s.error}>
          {error}
        </Text>
      )}
    </View>
  );
}
export function OtpCodeField({
  label,
  value,
  onChangeText,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ gap: 8 }}>
      <Text style={s.label}>{label}</Text>
      <View style={s.otpContainer}>
        <View style={s.otpCells} pointerEvents="none" accessible={false}>
          {Array.from({ length: 6 }, (_, index) => (
            <View
              key={index}
              style={[s.otpCell, focused && value.length === index && s.focus]}
            >
              <Text style={s.otpDigit}>{value[index] ?? ""}</Text>
            </View>
          ))}
        </View>
        <TextInput
          accessibilityLabel={label}
          accessibilityHint="Introduce los seis dígitos. Puedes pegar el código completo."
          autoComplete="one-time-code"
          keyboardType="number-pad"
          maxLength={6}
          value={value}
          onChangeText={(text) => onChangeText(text.replace(/\D/g, "").slice(0, 6))}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          caretHidden
          selectionColor="transparent"
          style={s.otpInput}
        />
      </View>
    </View>
  );
}
export function PasswordField({ label, ...props }: Omit<TextInputProps, "secureTextEntry"> & {
  label: string;
  error?: string;
}) {
  const [visible, setVisible] = useState(false);
  const [focused, setFocused] = useState(false);
  return (
    <Field
      {...props}
      label={label}
      autoCapitalize="none"
      autoCorrect={false}
      secureTextEntry={!visible}
      endAdornment={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${visible ? "Ocultar" : "Mostrar"} contraseña: ${label.replace(/\s*\*$/, "")}`}
          accessibilityState={{ selected: visible }}
          onPress={() => setVisible((value) => !value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={({ pressed }) => [s.passwordToggle, focused && s.focus, pressed && { backgroundColor: colors.tint }]}
        >
          <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={colors.brand} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden={true}>
            <Path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
            <Circle cx={12} cy={12} r={3} />
            {visible && <Path d="m3 3 18 18" strokeWidth={2.2} />}
          </Svg>
        </Pressable>
      }
    />
  );
}
export function Notice({
  message,
  error = false,
}: {
  message: string;
  error?: boolean;
}) {
  return message ? (
    <Text
      accessibilityRole={error ? "alert" : undefined}
      accessibilityLiveRegion="polite"
      style={[
        s.notice,
        error && { backgroundColor: "#FFF1EF", color: colors.danger },
      ]}
    >
      {message}
    </Text>
  ) : null;
}
export function NavLink({ href, children }: PropsWithChildren<{ href: Href }>) {
  return (
    <Link href={href} style={s.link}>
      {children}
    </Link>
  );
}
// Casilla obligatoria de términos y aviso de privacidad, con enlaces a los textos
export function LegalAcceptance({
  checked,
  onChange,
  label = "He leído y acepto los Términos y Condiciones y el Aviso de Privacidad de OficioCita.",
  error,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  error?: string;
}) {
  return (
    <View style={{ gap: 4 }}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
        onPress={() => onChange(!checked)}
        style={s.legalAcceptance}
      >
        <View style={[s.checkbox, checked && s.checkboxChecked]}>
          {checked && <Text style={s.checkboxMark}>✓</Text>}
        </View>
        <Text style={[s.description, { flex: 1 }]}>{label}</Text>
      </Pressable>
      <View style={[s.row, { flexWrap: "wrap" }]}>
        <NavLink href="/terminos">Leer Términos y Condiciones</NavLink>
        <NavLink href="/privacidad">Leer Aviso de Privacidad</NavLink>
      </View>
      {!!error && (
        <Text accessibilityRole="alert" style={s.error}>
          {error}
        </Text>
      )}
    </View>
  );
}
export function AuthShell({
  title,
  subtitle,
  children,
}: PropsWithChildren<{ title: string; subtitle?: string }>) {
  const desktop = useWindowDimensions().width >= 900;
  return (
    <SafeAreaView style={s.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ flexGrow: 1 }}
        >
          <View style={s.header}>
            <Link href="/" style={s.brand}>
               <Image source={require('@/assets/images/icon.png')} style={s.imagen}/>
               <Text> OficioCita</Text>
                 
            </Link>
            <NavLink href="/">Volver a Inicio</NavLink>
          </View>
          <View style={[s.layout, desktop && s.desktop]}>
            {desktop && (
              <View style={s.welcome}>
                <Text style={s.eyebrow}>TU OFICIO. TU TIEMPO.</Text>
                <Text style={s.hero}>Tu próxima cita{"\n"}empieza aquí.</Text>
                <Text style={s.description}>
                  Encuentra servicios, organiza tus solicitudes y conserva el
                  historial de tus citas.
                </Text>
              </View>
            )}
            <View style={s.card}>
              <Text accessibilityRole="header" style={s.title}>
                {title}
              </Text>
              {subtitle && <Text style={s.description}>{subtitle}</Text>}
              {children}
            </View>
          </View>
          <View style={s.nav}>
            {(
              [
                ["Inicio", "/"],
                ["Buscar", "/explore"],
                ["Mis citas", "/mis-citas"],
                ["Perfil", "/perfil"],
              ] as const
            ).map(([label, href]) => (
              <NavLink key={href} href={href}>
                {label}
              </NavLink>
            ))}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
export const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: {
    backgroundColor: "white",
    padding: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  imagen: {
    width: 30,  
    height: 30, 
  },
  brand: { color: colors.brand, fontSize: 24, fontWeight: "700" },
  layout: {
    padding: 20,
    paddingVertical: 28,
    gap: 64,
    alignItems: "center",
    flex: 1,
  },
  desktop: { flexDirection: "row", justifyContent: "center", padding: 64 },
  welcome: {
    backgroundColor: colors.tint,
    padding: 40,
    borderRadius: 24,
    gap: 28,
    flex: 1,
    maxWidth: 560,
  },
  eyebrow: { color: colors.brand, fontWeight: "600", fontSize: 14 },
  hero: {
    color: colors.brand,
    fontSize: 44,
    lineHeight: 52,
    fontWeight: "700",
  },
  card: {
    width: "100%",
    maxWidth: 540,
    borderRadius: 20,
    backgroundColor: "white",
    padding: 24,
    gap: 20,
  },
  title: { fontSize: 30, lineHeight: 38, fontWeight: "700", color: colors.ink },
  description: { fontSize: 16, lineHeight: 24, color: colors.muted },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    color: colors.ink,
    backgroundColor: "white",
  },
  otpContainer: { position: "relative", alignSelf: "flex-start", width: "100%", maxWidth: 390 },
  otpCells: { flexDirection: "row", gap: 8 },
  otpCell: {
    flex: 1,
    minWidth: 0,
    height: 54,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    backgroundColor: "white",
    alignItems: "center",
    justifyContent: "center",
  },
  otpDigit: { color: colors.ink, fontSize: 22, fontWeight: "600" },
  otpInput: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    opacity: 0.015,
    color: "transparent",
    backgroundColor: "transparent",
    borderWidth: 0,
  },
  label: { fontSize: 16, color: colors.ink },
  passwordToggle: {
    position: "absolute", right: 2, top: 2, bottom: 2,
    width: 44, minHeight: 44, borderRadius: 8,
    justifyContent: "center", alignItems: "center",
  },
  copyButton: {
    alignSelf: "flex-start",
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: colors.tint,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },
  copyButtonText: { color: colors.brand, fontSize: 15, fontWeight: "600" },
  legalAcceptance: { flexDirection: "row", alignItems: "center", gap: 12 },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 5,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "white",
  },
  checkboxChecked: { backgroundColor: colors.brand, borderColor: colors.brand },
  checkboxMark: { color: "white", fontWeight: "700" },
  error: { color: colors.danger, fontSize: 14, lineHeight: 20 },
  button: {
    minHeight: 48,
    padding: 14,
    borderRadius: 12,
    backgroundColor: colors.brand,
    justifyContent: "center",
    alignItems: "center",
  },
  buttonText: { color: "white", fontWeight: "600", fontSize: 16 },
  secondary: { backgroundColor: colors.tint },
  focus: { borderWidth: 2, borderColor: colors.brand },
  link: {
    color: colors.brand,
    fontSize: 15,
    paddingVertical: 14,
    textAlign: "center",
  },
  notice: {
    padding: 12,
    borderRadius: 10,
    backgroundColor: colors.tint,
    color: colors.brand,
    fontSize: 15,
    lineHeight: 22,
  },
  nav: {
    backgroundColor: "white",
    flexDirection: "row",
    justifyContent: "space-around",
    padding: 12,
  },
  row: { flexDirection: "row", gap: 12 },
});
