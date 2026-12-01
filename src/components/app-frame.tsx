import { useAuth } from "@clerk/expo";
import { Link, usePathname, type Href } from "expo-router";
import { useState, type ComponentType, type PropsWithChildren } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { color, component, space } from "@/constants/theme";
import { useOnline } from "@/hooks/use-online";
import { useResponsive } from "@/hooks/use-responsive";
import {
  BrandMark,
  CalendarIcon,
  HomeIcon,
  SearchIcon,
  UserIcon,
  type IconProps,
} from "./ui/icons";
import { AppText } from "./ui/primitives";

type Section = {
  label: string;
  href: Href;
  Icon: ComponentType<IconProps>;
  match: (path: string) => boolean;
};

const under = (path: string, ...roots: string[]) =>
  roots.some((root) => path === root || path.startsWith(`${root}/`));

/** El propio flujo de acceso: aquí el enlace "Iniciar sesión" de la cabecera sobra o confunde. */
const accessRoots = [
  "/iniciar-sesion",
  "/crear-cuenta",
  "/verificar-correo",
  "/recuperar-contrasena",
  "/continuar-acceso",
  "/continuar-registro",
  "/completar-acceso",
  "/sso-callback",
];

const accountRoots = [
  "/perfil",
  ...accessRoots,
  "/seguridad",
  "/registro-prestador",
  "/administracion",
  "/terminos",
  "/privacidad",
];

const sections: Section[] = [
  { label: "Inicio", href: "/", Icon: HomeIcon, match: (path) => path === "/" },
  { label: "Buscar", href: "/explore", Icon: SearchIcon, match: (path) => under(path, "/explore", "/prestador") },
  { label: "Mis citas", href: "/mis-citas", Icon: CalendarIcon, match: (path) => under(path, "/mis-citas", "/citas") },
  { label: "Perfil", href: "/perfil", Icon: UserIcon, match: (path) => under(path, ...accountRoots) },
];

/** Sin sesión no hay perfil que mostrar: la cabecera ofrece "Iniciar sesión". */
function useSections() {
  const { isSignedIn } = useAuth();
  return isSignedIn ? sections : sections.filter((section) => section.href !== "/perfil");
}

function NavItem({ section, active, bar }: { section: Section; active: boolean; bar?: boolean }) {
  const { Icon, label, href } = section;
  // Link asChild descarta los estilos en forma de función: el estado va aparte
  const [pressed, setPressed] = useState(false);
  const current = active ? ({ "aria-current": "page" } as object) : {};
  return (
    <Link href={href} asChild>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={label}
        {...current}
        onPressIn={() => setPressed(true)}
        onPressOut={() => setPressed(false)}
        style={StyleSheet.flatten([
          bar ? styles.tabItem : styles.navItem,
          active && styles.itemActive,
          pressed && styles.pressed,
        ])}
      >
        {bar && <Icon size={component.icon.md + space.xxs / 2} />}
        <AppText variant={bar ? "tab" : "label"} tone="brand">
          {label}
        </AppText>
      </Pressable>
    </Link>
  );
}

function Header({ path }: { path: string }) {
  const { isSignedIn } = useAuth();
  const visible = useSections();
  const { desktop, gutter } = useResponsive();
  const insets = useSafeAreaInsets();
  return (
    <View
      role="banner"
      style={[styles.header, { paddingHorizontal: gutter, paddingTop: insets.top }]}
    >
      <Link href="/" asChild>
        <Pressable accessibilityRole="link" accessibilityLabel="OficioCita, ir a Inicio" style={styles.brand}>
          <BrandMark />
          <AppText variant="section" tone="brand">
            OficioCita
          </AppText>
        </Pressable>
      </Link>
      {desktop && (
        <View role="navigation" aria-label="Principal" style={styles.nav}>
          {visible.map((section) => (
            <NavItem key={section.label} section={section} active={section.match(path)} />
          ))}
        </View>
      )}
      {!isSignedIn && !under(path, ...accessRoots) ? (
        <Link href="/iniciar-sesion" asChild>
          <Pressable accessibilityRole="link" style={styles.account}>
            <AppText variant="label" tone="brand">
              Iniciar sesión
            </AppText>
          </Pressable>
        </Link>
      ) : (
        <View style={styles.account} />
      )}
    </View>
  );
}

function TabBar({ path }: { path: string }) {
  const visible = useSections();
  const insets = useSafeAreaInsets();
  return (
    <View
      role="navigation"
      aria-label="Principal"
      style={[styles.tabBar, { paddingBottom: insets.bottom }]}
    >
      {visible.map((section) => (
        <NavItem key={section.label} section={section} active={section.match(path)} bar />
      ))}
    </View>
  );
}

export function AppFrame({ children }: PropsWithChildren) {
  const path = usePathname();
  const { desktop } = useResponsive();
  const online = useOnline();
  return (
    <View {...({ dataSet: { appFrame: "true" } } as object)} style={styles.root}>
      <Header path={path} />
      {!online && (
        <View accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.offline}>
          <AppText variant="smallStrong" tone="onBrand">
            Sin conexión. Mostramos el catálogo guardado; podrás pedir o editar citas al volver la red.
          </AppText>
        </View>
      )}
      <View style={styles.content}>{children}</View>
      {!desktop && <TabBar path={path} />}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: color.background },
  content: { flex: 1 },
  offline: { backgroundColor: color.brand, paddingHorizontal: space.md, paddingVertical: space.xs },
  header: {
    minHeight: component.header.height,
    backgroundColor: color.surface,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: space.md,
  },
  brand: {
    minHeight: component.touchTarget,
    flexDirection: "row",
    alignItems: "center",
    gap: space.xs,
  },
  nav: { flexDirection: "row", gap: space.xs },
  navItem: {
    minHeight: component.touchTarget,
    paddingHorizontal: space.lg,
    borderRadius: component.tabBar.itemRadius,
    alignItems: "center",
    justifyContent: "center",
  },
  account: {
    minHeight: component.touchTarget,
    minWidth: 104,
    alignItems: "flex-end",
    justifyContent: "center",
  },
  tabBar: {
    backgroundColor: color.surface,
    flexDirection: "row",
    paddingHorizontal: space.xs,
    paddingTop: space.xs,
    gap: space.xxs,
  },
  tabItem: {
    flex: 1,
    minHeight: component.tabBar.height - space.xs,
    marginBottom: space.xs,
    borderRadius: component.tabBar.itemRadius,
    alignItems: "center",
    justifyContent: "center",
    gap: space.xxs / 2,
  },
  itemActive: { backgroundColor: color.tint },
  pressed: { opacity: 0.8 },
});
