import { useEffect, useState } from "react";
import { Animated, Platform, StyleSheet, View } from "react-native";
import { color, component, motion, space } from "@/constants/theme";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { BrandMark } from "./ui/icons";
import { AppText } from "./ui/primitives";

/** Capa de arranque (Figma 2:2). Va en el HTML estático y se retira con las fuentes listas. */
export function AppSplash({ ready }: { ready: boolean }) {
  const reduced = useReducedMotion();
  const [visible, setVisible] = useState(true);
  const [opacity] = useState(() => new Animated.Value(1));

  useEffect(() => {
    if (!ready) return;
    const timer = setTimeout(() => {
      if (reduced) {
        setVisible(false);
        return;
      }
      Animated.timing(opacity, {
        toValue: 0,
        duration: motion.base,
        useNativeDriver: Platform.OS !== "web",
      }).start(() => setVisible(false));
    }, motion.splashHold);
    return () => clearTimeout(timer);
  }, [ready, reduced, opacity]);

  if (!visible) return null;
  return (
    <Animated.View style={[styles.root, { opacity }]}>
      <View style={styles.mark}>
        <BrandMark size={component.splash.mark - space.xxl} />
      </View>
      <AppText variant="hero" tone="onBrand">
        OficioCita
      </AppText>
      <AppText tone="onBrand">Encuentra el oficio. Organiza tu cita.</AppText>
      <AppText tone="onBrand" accessibilityLiveRegion="polite">
        Cargando aplicación…
      </AppText>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFill,
    backgroundColor: color.brand,
    alignItems: "center",
    justifyContent: "center",
    gap: space.md,
    padding: space.xl,
  },
  mark: {
    width: component.splash.mark,
    height: component.splash.mark,
    borderRadius: component.splash.markRadius,
    backgroundColor: color.surface,
    alignItems: "center",
    justifyContent: "center",
  },
});
