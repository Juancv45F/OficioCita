import { Platform, type TextStyle } from "react-native";

/**
 * Fuente única de diseño de OficioCita. Tres capas:
 *   1. primitive: valores crudos. Solo este archivo los usa.
 *   2. semántica (color, space, radius, type): lo que consumen las pantallas.
 *   3. component: medidas de cada componente, derivadas de la capa semántica.
 * Tema claro únicamente.
 */

// Capa 1: primitivos (Figma, más borde y peligro de auth-ui)
export const primitive = {
  color: {
    teal950: "#102F3A",
    teal800: "#164E63",
    teal100: "#E4F1F1",
    teal50: "#F5F8F8",
    slate600: "#536872",
    slate300: "#C9D6DA",
    white: "#FFFFFF",
    red700: "#B42318",
    red50: "#FFF1EF",
    scrim: "rgba(16, 47, 58, 0.6)",
  },
  space: { 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32, 10: 40, 16: 64 },
  radius: { 10: 10, 14: 14, 20: 20, full: 999 },
  fontSize: { 13: 13, 14: 14, 16: 16, 18: 18, 20: 20, 28: 28, 32: 32, 48: 48 },
  lineHeight: { 18: 18, 20: 20, 24: 24, 26: 26, 28: 28, 36: 36, 40: 40, 56: 56 },
  fontWeight: { regular: "400", medium: "500", semibold: "600", bold: "700" },
  size: { 16: 16, 20: 20, 24: 24, 44: 44, 48: 48, 64: 64, 96: 96, 112: 112 },
} as const;

const p = primitive;

// Capa 2: semántica
export const color = {
  brand: p.color.teal800,
  ink: p.color.teal950,
  muted: p.color.slate600,
  background: p.color.teal50,
  tint: p.color.teal100,
  surface: p.color.white,
  onBrand: p.color.white,
  border: p.color.slate300,
  danger: p.color.red700,
  dangerSurface: p.color.red50,
  scrim: p.color.scrim,
  focus: p.color.teal800,
} as const;

export const space = {
  xxs: p.space[1],
  xs: p.space[2],
  sm: p.space[3],
  md: p.space[4],
  lg: p.space[5],
  xl: p.space[6],
  xxl: p.space[8],
  xxxl: p.space[10],
  huge: p.space[16],
} as const;

export const radius = {
  control: p.radius[10],
  action: p.radius[14],
  card: p.radius[20],
  pill: p.radius.full,
} as const;

export const fontFamily = Platform.select({
  web: "Inter, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  default: "Inter",
});

const text = (
  fontSize: number,
  lineHeight: number,
  fontWeight: TextStyle["fontWeight"],
): TextStyle => ({ fontFamily, fontSize, lineHeight, fontWeight });

export const type = {
  display: text(p.fontSize[48], p.lineHeight[56], p.fontWeight.bold),
  hero: text(p.fontSize[32], p.lineHeight[40], p.fontWeight.bold),
  title: text(p.fontSize[28], p.lineHeight[36], p.fontWeight.bold),
  section: text(p.fontSize[20], p.lineHeight[28], p.fontWeight.semibold),
  cardTitle: text(p.fontSize[18], p.lineHeight[26], p.fontWeight.semibold),
  body: text(p.fontSize[16], p.lineHeight[24], p.fontWeight.regular),
  bodyStrong: text(p.fontSize[16], p.lineHeight[24], p.fontWeight.semibold),
  label: text(p.fontSize[16], p.lineHeight[24], p.fontWeight.medium),
  small: text(p.fontSize[14], p.lineHeight[20], p.fontWeight.regular),
  smallStrong: text(p.fontSize[14], p.lineHeight[20], p.fontWeight.semibold),
  tab: text(p.fontSize[13], p.lineHeight[18], p.fontWeight.medium),
} as const;

export const breakpoint = { desktop: 768, wide: 1200 } as const;

export const motion = { base: 200, splashHold: 600 } as const;

// Capa 3: componentes
export const component = {
  touchTarget: p.size[44],
  button: { height: p.size[48], radius: radius.action, paddingX: space.lg },
  input: {
    height: p.size[48],
    radius: radius.control,
    padding: space.sm,
    multilineHeight: p.size[112],
  },
  card: { radius: radius.card, padding: space.lg, gap: space.sm },
  panel: { radius: radius.card, padding: space.lg, gap: space.md },
  icon: { sm: p.size[16], md: p.size[20], lg: p.size[24], stroke: 1.8 },
  avatar: { size: p.size[64] },
  header: { height: p.size[64] },
  tabBar: { height: p.size[64], itemRadius: radius.action },
  page: {
    maxWidth: 1312,
    gutter: space.lg,
    gutterDesktop: space.xxl,
    gutterWide: space.huge,
    gap: space.xl,
  },
  dialog: { maxWidth: 440, padding: space.xl, margin: space.md },
  splash: { mark: p.size[96], markRadius: space.xl },
} as const;

/**
 * CSS global de web, generado desde los tokens e inyectado en +html.tsx.
 * El marco envuelve todas las rutas, así que el anillo de foco es global.
 */
export const webGlobalCss = `
html, body { background-color: ${color.background}; }
/* Entre el HTML estático y el primer render el contenedor queda vacío: sigue la portada */
#root:not(:has([data-app-frame])) {
  background-color: ${color.brand};
  align-items: center;
  justify-content: center;
}
#root:not(:has([data-app-frame]))::before {
  content: "Cargando aplicación…";
  color: ${color.surface};
  font: 16px system-ui, sans-serif;
}
[data-app-frame] :focus-visible, [aria-modal] :focus-visible {
  outline: 3px solid ${color.focus};
  outline-offset: 2px;
}
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
`;
