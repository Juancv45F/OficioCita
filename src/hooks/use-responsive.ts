import { useSyncExternalStore } from "react";
import { useWindowDimensions } from "react-native";
import { breakpoint, component } from "@/constants/theme";

const noop = () => () => {};

/** Falso en el HTML estático y en la hidratación, para que ambos coincidan. */
export function useHydrated() {
  return useSyncExternalStore(noop, () => true, () => false);
}

export function useResponsive() {
  const { width } = useWindowDimensions();
  const hydrated = useHydrated();
  const desktop = hydrated && width >= breakpoint.desktop;
  const wide = hydrated && width >= breakpoint.wide;
  const gutter = wide
    ? component.page.gutterWide
    : desktop
      ? component.page.gutterDesktop
      : component.page.gutter;
  return { desktop, wide, gutter };
}
