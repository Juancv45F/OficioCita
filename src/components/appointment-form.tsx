import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { space } from "@/constants/theme";
import { useResponsive } from "@/hooks/use-responsive";
import { ApiError } from "@/lib/api";
import { formatDateKey, formatRate, type CatalogProvider } from "@/lib/catalog";
import { DateField, SelectField, TimeField } from "./ui/pickers";
import { AppText, Button, Card, Notice, Panel, TextField } from "./ui/primitives";

export type AppointmentValues = {
  service: string;
  date: string;
  time: string;
  address: string;
  description: string;
};

type Errors = Partial<Record<keyof AppointmentValues, string>>;

const DESCRIPTION_MIN = 10;
const DESCRIPTION_MAX = 1000;
const ADDRESS_MIN = 5;

function validate(values: AppointmentValues) {
  const errors: Errors = {};
  if (!values.service.trim()) errors.service = "Elige o escribe el servicio que necesitas.";
  if (!values.date) errors.date = "Elige el día de la visita.";
  if (!values.time) errors.time = "Elige la hora de la visita.";
  if (values.address.trim().length < ADDRESS_MIN)
    errors.address = "Indica calle, número y colonia para que el prestador pueda llegar.";
  const length = values.description.trim().length;
  if (length < DESCRIPTION_MIN)
    errors.description = `Describe lo que necesitas con al menos ${DESCRIPTION_MIN} caracteres.`;
  if (length > DESCRIPTION_MAX)
    errors.description = `Acorta la descripción a ${DESCRIPTION_MAX} caracteres como máximo.`;
  return errors;
}

export function AppointmentForm({
  provider,
  initial,
  heading,
  submitLabel,
  backHref,
  onSubmit,
}: {
  provider: CatalogProvider;
  initial: AppointmentValues;
  heading?: string;
  submitLabel: string;
  backHref: "/mis-citas" | `/prestador/${string}`;
  onSubmit: (values: AppointmentValues) => Promise<void>;
}) {
  const { desktop } = useResponsive();
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Errors>({});
  const [failure, setFailure] = useState("");
  const [busy, setBusy] = useState(false);

  const services = provider.services?.length ? provider.services : provider.trades;
  const serviceOptions = [
    ...services.map((service) => ({ value: service, label: service })),
    ...(initial.service && !services.includes(initial.service)
      ? [{ value: initial.service, label: initial.service }]
      : []),
  ];

  const change = <K extends keyof AppointmentValues>(key: K, value: AppointmentValues[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  async function submit() {
    const found = validate(values);
    setErrors(found);
    setFailure("");
    const count = Object.keys(found).length;
    if (count) {
      setFailure(
        count === 1
          ? "Falta corregir 1 campo marcado en el formulario."
          : `Faltan corregir ${count} campos marcados en el formulario.`,
      );
      return;
    }
    setBusy(true);
    try {
      await onSubmit(values);
    } catch (e) {
      if (e instanceof ApiError && e.status === 409) setErrors({ time: e.message });
      else
        setFailure(
          e instanceof Error ? e.message : "No se pudo guardar. Revisa tus datos e inténtalo de nuevo.",
        );
    } finally {
      setBusy(false);
    }
  }

  const form = (
    <Card style={styles.form}>
      {!!heading && <AppText variant="smallStrong" tone="brand">{heading}</AppText>}
      <SelectField
        label="Servicio *"
        value={values.service}
        options={serviceOptions}
        error={errors.service}
        onChange={(value) => change("service", value)}
      />
      <View style={desktop ? styles.dateRow : styles.dateStack}>
        <View style={desktop ? styles.half : undefined}>
          <DateField
            label="Fecha propuesta *"
            value={values.date}
            availability={provider.availability}
            error={errors.date}
            onChange={(value) => {
              change("date", value);
              change("time", "");
            }}
          />
        </View>
        <View style={desktop ? styles.half : undefined}>
          <TimeField
            label="Hora *"
            value={values.time}
            date={values.date}
            availability={provider.availability}
            error={errors.time}
            onChange={(value) => change("time", value)}
          />
        </View>
      </View>
      <TextField
        label="Calle, número y colonia *"
        value={values.address}
        onChangeText={(value) => change("address", value)}
        autoComplete="street-address"
        placeholder="Ej. Calle Nieto 120, Centro"
        hint="Atendemos en el municipio de Aguascalientes, Ags."
        error={errors.address}
      />
      <TextField
        label="Descripción del trabajo *"
        value={values.description}
        onChangeText={(value) => change("description", value)}
        multiline
        maxLength={DESCRIPTION_MAX}
        hint={`Describe lo que necesitas. Entre ${DESCRIPTION_MIN} y ${DESCRIPTION_MAX} caracteres.`}
        error={errors.description}
      />
      <AppText variant="small" tone="muted">
        * Campos obligatorios. La fecha propuesta está sujeta a aceptación.
      </AppText>
      <Notice message={failure} error />
      <Button busy={busy} onPress={submit}>
        {submitLabel}
      </Button>
      <Button variant="ghost" href={backHref} disabled={busy}>
        Volver
      </Button>
    </Card>
  );

  return (
    <View style={desktop ? styles.columns : styles.stack}>
      <View style={styles.formColumn}>{form}</View>
      <Panel style={desktop ? styles.summaryColumn : undefined}>
        <AppText variant="cardTitle" level={2}>
          Resumen de la solicitud
        </AppText>
        <AppText variant="bodyStrong">{provider.name}</AppText>
        <AppText tone="muted">{formatRate(provider.rates)}</AppText>
        <AppText>
          {values.date ? formatDateKey(values.date) : "Sin fecha elegida"}
          {values.time ? ` · ${values.time}` : ""}
        </AppText>
        <AppText variant="small" tone="muted">
          El prestador revisa tu solicitud y el pago se acuerda directamente con él.
        </AppText>
      </Panel>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: space.xl },
  columns: { flexDirection: "row", gap: space.xl, alignItems: "flex-start" },
  formColumn: { flex: 3, minWidth: 0 },
  summaryColumn: { flex: 2 },
  form: { gap: space.md },
  dateRow: { flexDirection: "row", gap: space.sm, alignItems: "flex-start" },
  dateStack: { gap: space.md },
  half: { flex: 1, minWidth: 0 },
});
