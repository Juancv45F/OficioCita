import { useId, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { color, component, radius, space } from "@/constants/theme";
import {
  fromDateKey,
  formatDateKey,
  isWorkingDay,
  timeSlots,
  toDateKey,
  type Availability,
} from "@/lib/catalog";
import { Dialog } from "./dialog";
import {
  CalendarIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ClockIcon,
  StarIcon,
} from "./icons";
import { AppText, Button, FieldError } from "./primitives";

type TriggerProps = {
  label: string;
  value: string;
  placeholder?: string;
  error?: string;
  hint?: string;
  disabled?: boolean;
  compact?: boolean;
  icon?: "date" | "time";
  onPress: () => void;
};

/** Control con aspecto de campo que abre un selector. */
function Trigger({ label, value, placeholder, error, hint, disabled, compact, icon, onPress }: TriggerProps) {
  const errorId = useId();
  const shown = value || placeholder || label;
  const Glyph = icon === "date" ? CalendarIcon : icon === "time" ? ClockIcon : ChevronDownIcon;
  return (
    <View style={styles.field}>
      {!compact && <AppText variant="label">{label}</AppText>}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value || "sin elegir"}`}
        accessibilityHint={hint}
        accessibilityState={{ disabled: !!disabled, expanded: false }}
        disabled={disabled}
        onPress={onPress}
        style={({ pressed }) => [
          styles.trigger,
          compact && styles.triggerCompact,
          !!error && styles.triggerError,
          disabled && styles.disabled,
          pressed && styles.pressed,
        ]}
      >
        <AppText
          numberOfLines={1}
          variant={compact ? "smallStrong" : "body"}
          tone={value ? (compact ? "brand" : "ink") : compact ? "brand" : "muted"}
          style={compact ? styles.triggerTextCompact : styles.flex}
        >
          {shown}
        </AppText>
        <Glyph size={component.icon.sm} tint={color.brand} />
      </Pressable>
      {!!hint && !error && (
        <AppText variant="small" tone="muted">
          {hint}
        </AppText>
      )}
      <FieldError id={errorId} message={error} />
    </View>
  );
}

export type SelectOption = { value: string; label: string };

export function SelectField({
  label,
  value,
  options,
  onChange,
  compact,
  error,
}: {
  label: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  compact?: boolean;
  error?: string;
}) {
  const [open, setOpen] = useState(false);
  const current = options.find((option) => option.value === value);
  return (
    <>
      <Trigger
        label={label}
        value={value ? (current?.label ?? value) : ""}
        compact={compact}
        error={error}
        onPress={() => setOpen(true)}
      />
      <Dialog visible={open} title={label} onClose={() => setOpen(false)}>
        <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.options}>
          {options.map((option) => {
            const selected = option.value === value;
            return (
              <Pressable
                key={option.value}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                onPress={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
                style={({ pressed }) => [
                  styles.option,
                  selected && styles.optionSelected,
                  pressed && styles.pressed,
                ]}
              >
                <AppText variant={selected ? "bodyStrong" : "body"} style={styles.flex}>
                  {option.label}
                </AppText>
                {selected && <CheckIcon size={component.icon.md} />}
              </Pressable>
            );
          })}
        </View>
        <Button variant="secondary" onPress={() => setOpen(false)}>
          Cerrar
        </Button>
      </Dialog>
    </>
  );
}

const weekDays = [
  ["Lu", "lunes"],
  ["Ma", "martes"],
  ["Mi", "miércoles"],
  ["Ju", "jueves"],
  ["Vi", "viernes"],
  ["Sá", "sábado"],
  ["Do", "domingo"],
] as const;

const MAX_MONTHS_AHEAD = 3;

function monthCells(year: number, month: number) {
  const first = new Date(year, month, 1);
  const lead = (first.getDay() + 6) % 7;
  const days = new Date(year, month + 1, 0).getDate();
  const cells: (Date | null)[] = Array.from({ length: lead }, () => null);
  for (let day = 1; day <= days; day += 1) cells.push(new Date(year, month, day));
  while (cells.length % 7) cells.push(null);
  return cells;
}

function Calendar({
  value,
  availability,
  onSelect,
}: {
  value: string;
  availability: Availability;
  onSelect: (key: string) => void;
}) {
  const [today] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  });
  const start = value ? fromDateKey(value) : today;
  const [cursor, setCursor] = useState({ year: start.getFullYear(), month: start.getMonth() });
  const monthIndex = (year: number, month: number) => year * 12 + month;
  const offset = monthIndex(cursor.year, cursor.month) - monthIndex(today.getFullYear(), today.getMonth());
  const move = (delta: number) => {
    const next = new Date(cursor.year, cursor.month + delta, 1);
    setCursor({ year: next.getFullYear(), month: next.getMonth() });
  };
  const monthText = new Date(cursor.year, cursor.month, 1).toLocaleDateString("es-MX", {
    month: "long",
    year: "numeric",
  });
  const monthLabel = monthText.charAt(0).toUpperCase() + monthText.slice(1);
  const cells = monthCells(cursor.year, cursor.month);
  const weeks = Array.from({ length: cells.length / 7 }, (_, week) =>
    cells.slice(week * 7, week * 7 + 7),
  );

  return (
    <View style={styles.calendar}>
      <View style={styles.calendarHead}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Mes anterior"
          accessibilityState={{ disabled: offset <= 0 }}
          disabled={offset <= 0}
          onPress={() => move(-1)}
          style={[styles.monthButton, offset <= 0 && styles.disabled]}
        >
          <ChevronLeftIcon size={component.icon.md} />
        </Pressable>
        <AppText
          variant="bodyStrong"
          accessibilityLiveRegion="polite"
          style={styles.monthLabel}
        >
          {monthLabel}
        </AppText>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Mes siguiente"
          accessibilityState={{ disabled: offset >= MAX_MONTHS_AHEAD }}
          disabled={offset >= MAX_MONTHS_AHEAD}
          onPress={() => move(1)}
          style={[styles.monthButton, offset >= MAX_MONTHS_AHEAD && styles.disabled]}
        >
          <ChevronRightIcon size={component.icon.md} />
        </Pressable>
      </View>
      <View style={styles.week}>
        {weekDays.map(([short, full]) => (
          <AppText key={full} variant="small" tone="muted" accessibilityLabel={full} style={styles.weekDay}>
            {short}
          </AppText>
        ))}
      </View>
      {weeks.map((week, index) => (
        <View key={index} style={styles.week}>
          {week.map((date, cell) => {
            if (!date) return <View key={cell} style={styles.day} />;
            const key = toDateKey(date);
            const enabled = date > today && isWorkingDay(availability, date);
            const selected = key === value;
            return (
              <Pressable
                key={cell}
                accessibilityRole="button"
                accessibilityLabel={date.toLocaleDateString("es-MX", { dateStyle: "full" })}
                accessibilityState={{ disabled: !enabled, selected }}
                disabled={!enabled}
                onPress={() => onSelect(key)}
                style={({ pressed }) => [
                  styles.day,
                  selected && styles.daySelected,
                  pressed && styles.pressed,
                ]}
              >
                <AppText
                  variant={enabled ? "bodyStrong" : "body"}
                  tone={selected ? "onBrand" : enabled ? "ink" : "muted"}
                  style={!enabled && styles.dayOff}
                >
                  {date.getDate()}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

export function DateField({
  label,
  value,
  availability,
  error,
  onChange,
}: {
  label: string;
  value: string;
  availability: Availability;
  error?: string;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Trigger
        label={label}
        value={value ? formatDateKey(value) : ""}
        placeholder="Elige un día"
        icon="date"
        error={error}
        onPress={() => setOpen(true)}
      />
      <Dialog
        visible={open}
        title="Elige un día"
        description="Solo aparecen activos los días en que atiende el prestador."
        onClose={() => setOpen(false)}
      >
        <Calendar
          value={value}
          availability={availability}
          onSelect={(key) => {
            onChange(key);
            setOpen(false);
          }}
        />
        <Button variant="secondary" onPress={() => setOpen(false)}>
          Cerrar
        </Button>
      </Dialog>
    </>
  );
}

export function TimeField({
  label,
  value,
  date,
  availability,
  error,
  onChange,
}: {
  label: string;
  value: string;
  date: string;
  availability: Availability;
  error?: string;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const slots = date ? timeSlots(availability, date) : [];
  return (
    <>
      <Trigger
        label={label}
        value={value}
        placeholder="Elige una hora"
        icon="time"
        disabled={!date}
        hint={date ? undefined : "Primero elige un día."}
        error={error}
        onPress={() => setOpen(true)}
      />
      <Dialog
        visible={open}
        title="Elige una hora"
        description={date ? formatDateKey(date) : undefined}
        onClose={() => setOpen(false)}
      >
        <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.slots}>
          {slots.map((slot) => {
            const selected = slot === value;
            return (
              <Pressable
                key={slot}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                onPress={() => {
                  onChange(slot);
                  setOpen(false);
                }}
                style={({ pressed }) => [
                  styles.slot,
                  selected && styles.daySelected,
                  pressed && styles.pressed,
                ]}
              >
                <AppText variant="bodyStrong" tone={selected ? "onBrand" : "ink"}>
                  {slot}
                </AppText>
              </Pressable>
            );
          })}
        </View>
        <Button variant="secondary" onPress={() => setOpen(false)}>
          Cerrar
        </Button>
      </Dialog>
    </>
  );
}

export function StarInput({
  label,
  value,
  error,
  onChange,
}: {
  label: string;
  value: number;
  error?: string;
  onChange: (value: number) => void;
}) {
  const errorId = useId();
  return (
    <View style={styles.field}>
      <AppText variant="label">{label}</AppText>
      <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.stars}>
        {[1, 2, 3, 4, 5].map((rating) => (
          <Pressable
            key={rating}
            accessibilityRole="radio"
            accessibilityLabel={`${rating} de 5`}
            accessibilityState={{ checked: rating === value }}
            onPress={() => onChange(rating)}
            style={({ pressed }) => [styles.star, pressed && styles.pressed]}
          >
            <StarIcon filled={rating <= value} size={component.icon.lg + space.xxs} />
          </Pressable>
        ))}
      </View>
      {value > 0 && (
        <AppText variant="small" tone="muted">
          {value} de 5
        </AppText>
      )}
      <FieldError id={errorId} message={error} />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  field: { gap: space.xs },
  trigger: {
    minHeight: component.input.height,
    borderWidth: 1,
    borderColor: color.border,
    borderRadius: component.input.radius,
    paddingHorizontal: component.input.padding,
    backgroundColor: color.surface,
    flexDirection: "row",
    alignItems: "center",
    gap: space.xs,
  },
  triggerCompact: {
    borderColor: color.surface,
    borderRadius: radius.action,
    paddingHorizontal: space.xs,
    gap: space.xxs,
    justifyContent: "center",
  },
  triggerTextCompact: { flexShrink: 1 },
  triggerError: { borderColor: color.danger },
  disabled: { opacity: 0.55 },
  pressed: { opacity: 0.8 },
  options: { gap: space.xxs },
  option: {
    minHeight: component.touchTarget + space.xxs,
    borderRadius: radius.control,
    paddingHorizontal: space.sm,
    flexDirection: "row",
    alignItems: "center",
    gap: space.xs,
  },
  optionSelected: { backgroundColor: color.tint },
  calendar: { gap: space.xxs },
  calendarHead: { flexDirection: "row", alignItems: "center" },
  monthButton: {
    width: component.touchTarget,
    height: component.touchTarget,
    borderRadius: radius.control,
    alignItems: "center",
    justifyContent: "center",
  },
  monthLabel: { flex: 1, textAlign: "center" },
  week: { flexDirection: "row" },
  weekDay: { flex: 1, textAlign: "center" },
  day: {
    flex: 1,
    minHeight: component.touchTarget,
    borderRadius: radius.control,
    alignItems: "center",
    justifyContent: "center",
  },
  daySelected: { backgroundColor: color.brand },
  dayOff: { opacity: 0.6 },
  slots: { flexDirection: "row", flexWrap: "wrap", gap: space.xs },
  slot: {
    minHeight: component.touchTarget + space.xxs,
    minWidth: 88,
    flexGrow: 1,
    borderRadius: radius.control,
    backgroundColor: color.tint,
    alignItems: "center",
    justifyContent: "center",
  },
  stars: { flexDirection: "row" },
  star: {
    width: component.touchTarget + space.xxs,
    height: component.touchTarget + space.xxs,
    alignItems: "center",
    justifyContent: "center",
  },
});
