import { router } from "expo-router";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type TextInputKeyPressEvent,
} from "react-native";
import { color, component, radius, space } from "@/constants/theme";
import { useResponsive } from "@/hooks/use-responsive";
import { matchRange, type Suggestion } from "@/lib/catalog";
import { useDataClient } from "@/lib/data-client";
import { AppText, TextField } from "./ui/primitives";

const DEBOUNCE_MS = 150;
const BLUR_CLOSE_MS = 150;

const groupTitles: Record<Suggestion["kind"], string> = {
  trade: "Oficios",
  problem: "Problemas comunes",
  provider: "Prestadores",
  zone: "Zonas",
};

/** Destino por defecto de cada sugerencia. */
export function openSuggestion(item: Suggestion) {
  if (item.kind === "provider")
    router.push({ pathname: "/prestador/[id]", params: { id: item.id } });
  else if (item.kind === "zone") router.push({ pathname: "/explore", params: { zone: item.zone } });
  else router.push({ pathname: "/explore", params: { trade: item.trade } });
}

function useSuggestions(query: string, enabled: boolean) {
  const client = useDataClient();
  const [state, setState] = useState<{ query: string; items: Suggestion[] } | null>(null);
  const text = query.trim();

  useEffect(() => {
    if (!enabled) return;
    // Cada efecto invalida al anterior: una respuesta tardía no pisa la búsqueda vigente
    let current = true;
    const timer = setTimeout(
      () => {
        client.suggest(text).then(
          (items) => {
            if (current) setState({ query: text, items });
          },
          () => {
            if (current) setState({ query: text, items: [] });
          },
        );
      },
      text ? DEBOUNCE_MS : 0,
    );
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [client, text, enabled]);

  return state?.query === text ? state.items : null;
}

function Highlighted({ label, query }: { label: string; query: string }) {
  const range = matchRange(label, query);
  if (!range) return <AppText>{label}</AppText>;
  const [start, end] = range;
  return (
    <AppText>
      {label.slice(0, start)}
      <AppText variant="bodyStrong">{label.slice(start, end)}</AppText>
      {label.slice(end)}
    </AppText>
  );
}

function groupsOf(items: Suggestion[], query: string) {
  const groups: { title: string; entries: { item: Suggestion; index: number }[] }[] = [];
  items.forEach((item, index) => {
    const title = query ? groupTitles[item.kind] : "Oficios más solicitados";
    const last = groups[groups.length - 1];
    if (last?.title === title) last.entries.push({ item, index });
    else groups.push({ title, entries: [{ item, index }] });
  });
  return groups;
}

/**
 * Buscador con sugerencias (patrón combobox con listbox). `onSubmit` recibe el texto
 * libre; `onPick` sustituye la navegación por defecto al elegir una sugerencia.
 */
export function SearchBox({
  label,
  placeholder,
  value,
  onChangeText,
  onSubmit,
  onPick = openSuggestion,
}: {
  label: string;
  placeholder?: string;
  value: string;
  onChangeText: (text: string) => void;
  onSubmit: (text: string) => void;
  onPick?: (item: Suggestion) => void;
}) {
  const id = useId();
  const listId = `${id}-list`;
  const optionId = (index: number) => `${id}-option-${index}`;
  const { desktop } = useResponsive();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const closing = useRef<ReturnType<typeof setTimeout> | null>(null);
  const items = useSuggestions(value, open);
  const options = items ?? [];
  const query = value.trim();
  const showList = open && options.length > 0;
  const showEmpty = open && items !== null && options.length === 0 && !!query;

  useEffect(
    () => () => {
      if (closing.current) clearTimeout(closing.current);
    },
    [],
  );

  useEffect(() => {
    if (Platform.OS !== "web" || active < 0) return;
    document.getElementById(`${id}-option-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [active, id]);

  const close = () => {
    setOpen(false);
    setActive(-1);
  };

  const pick = (item: Suggestion) => {
    if (closing.current) clearTimeout(closing.current);
    close();
    onPick(item);
  };

  function onKeyPress(event: TextInputKeyPressEvent) {
    const { key } = event.nativeEvent;
    if (key === "Escape") {
      close();
    } else if (key === "ArrowDown" || key === "ArrowUp") {
      event.preventDefault();
      if (!open) {
        setOpen(true);
        return;
      }
      if (!options.length) return;
      const step = key === "ArrowDown" ? 1 : -1;
      // -1 es el propio campo: desde ahí se vuelve a la lista por el otro extremo
      setActive((current) => {
        const next = current + step;
        if (next >= options.length) return -1;
        if (next < -1) return options.length - 1;
        return next;
      });
    } else if (key === "Enter" && showList && active >= 0) {
      event.preventDefault();
      pick(options[active]);
    }
  }

  const combobox = {
    role: "combobox",
    "aria-autocomplete": "list",
    "aria-haspopup": "listbox",
    "aria-expanded": showList,
    "aria-controls": showList ? listId : undefined,
    "aria-activedescendant": showList && active >= 0 ? optionId(active) : undefined,
  } as object;

  const listbox = { role: "listbox", "aria-label": `Sugerencias: ${label}` } as object;

  const announcement = !open
    ? ""
    : showEmpty
      ? "Sin sugerencias."
      : showList
        ? `${options.length} ${options.length === 1 ? "sugerencia disponible" : "sugerencias disponibles"}.`
        : "";

  const popupStyle = [styles.popup, desktop && styles.popupFloating];
  let popup: ReactNode = null;
  if (showList)
    popup = (
      <ScrollView
        keyboardShouldPersistTaps="handled"
        style={popupStyle}
        contentContainerStyle={styles.popupContent}
      >
        <View nativeID={listId} {...listbox}>
          {groupsOf(options, query).map((group) => (
            <View key={group.title} role="group" aria-label={group.title}>
              <AppText variant="smallStrong" tone="muted" style={styles.groupTitle} aria-hidden>
                {group.title}
              </AppText>
              {group.entries.map(({ item, index }) => (
                <Pressable
                  key={`${item.kind}-${item.label}`}
                  nativeID={optionId(index)}
                  role="option"
                  aria-selected={index === active}
                  focusable={false}
                  onHoverIn={() => setActive(index)}
                  onPress={() => pick(item)}
                  style={[styles.option, index === active && styles.optionActive]}
                >
                  <Highlighted label={item.label} query={query} />
                  {!!item.detail && (
                    <AppText variant="small" tone="muted">
                      {item.detail}
                    </AppText>
                  )}
                </Pressable>
              ))}
            </View>
          ))}
        </View>
      </ScrollView>
    );
  else if (showEmpty)
    popup = (
      <View style={[popupStyle, styles.empty]}>
        <AppText tone="muted">Sin sugerencias. Busca «{query}» con Enter.</AppText>
      </View>
    );

  return (
    <View style={styles.root}>
      <TextField
        label={label}
        value={value}
        placeholder={placeholder}
        autoComplete="off"
        autoCorrect={false}
        returnKeyType="search"
        {...combobox}
        onChangeText={(text) => {
          onChangeText(text);
          setActive(-1);
          setOpen(true);
        }}
        onFocus={(event) => {
          if (closing.current) clearTimeout(closing.current);
          setOpen(true);
          // En móvil el teclado tapa la mitad inferior: el campo sube y la lista queda a la vista
          if (Platform.OS === "web" && !desktop)
            (event.target as unknown as HTMLElement).parentElement?.scrollIntoView({ block: "start" });
        }}
        onBlur={() => {
          // Un toque en una opción quita antes el foco: se espera a que llegue su onPress
          closing.current = setTimeout(close, BLUR_CLOSE_MS);
        }}
        onKeyPress={onKeyPress}
        onSubmitEditing={() => {
          close();
          onSubmit(query);
        }}
      />
      {popup}
      <AppText accessibilityLiveRegion="polite" style={styles.visuallyHidden}>
        {announcement}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { zIndex: 10 },
  popup: {
    marginTop: space.xxs,
    backgroundColor: color.surface,
    borderWidth: 1,
    borderColor: color.border,
    borderRadius: radius.control,
  },
  popupFloating: {
    position: "absolute",
    top: "100%",
    left: 0,
    right: 0,
    maxHeight: 420,
  },
  popupContent: { padding: space.xxs },
  groupTitle: { paddingHorizontal: space.sm, paddingTop: space.xs, paddingBottom: space.xxs },
  option: {
    minHeight: component.touchTarget + space.xxs,
    paddingHorizontal: space.sm,
    paddingVertical: space.xxs,
    borderRadius: radius.control,
    justifyContent: "center",
  },
  optionActive: { backgroundColor: color.tint },
  empty: { padding: space.sm },
  visuallyHidden: {
    position: "absolute",
    width: 1,
    height: 1,
    overflow: "hidden",
    opacity: 0,
  },
});
