import { useUser } from "@clerk/expo";
import { Redirect } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import {
  Action,
  AuthShell,
  Field,
  LegalAcceptance,
  NavLink,
  Notice,
  s,
} from "@/components/auth-ui";
import { useProfile } from "@/hooks/use-profile";
import { authError } from "@/lib/auth-errors";
import { uploadPhoto } from "@/lib/uploads";

const steps = [
  "Identidad",
  "Contacto",
  "Servicios",
  "Referencias",
  "Documentos y experiencia",
  "Revisión y consentimiento",
];
const documentKinds = [
  ["id_front", "INE o identificación oficial: frente"],
  ["id_back", "INE o identificación oficial: reverso"],
  ["selfie", "Foto de tu rostro"],
  ["proof_address", "Comprobante de domicilio"],
  ["criminal_record", "Constancia de antecedentes"],
  ["certificate", "Certificado de oficio (opcional)"],
  ["portfolio", "Fotos de trabajos (mínimo 3)"],
] as const;
const initial = {
  legalFirstName: "",
  legalLastName: "",
  birthDate: "",
  idType: "INE",
  idNumber: "",
  address: "",
  city: "",
  postalCode: "",
  emergencyName: "",
  emergencyPhone: "",
  trades: "",
  yearsExperience: "",
  bio: "",
  radiusKm: "",
  rateType: "cotizacion" as "cotizacion" | "hora" | "visita",
  amount: "",
  days: "lunes,martes,miercoles,jueves,viernes",
  from: "09:00",
  to: "18:00",
  taxId: "",
};
type Document = {
  id: string;
  kind: string;
  status: string;
  note: string | null;
};
type Provider = Omit<Partial<typeof initial>, "trades" | "yearsExperience"> & {
  status?: string;
  emergencyContact?: { name: string; phone: string };
  trades?: string[];
  yearsExperience?: number | null;
  coverage?: { radiusKm: number };
  rates?: { type: "cotizacion" | "hora" | "visita"; amount?: number };
  availability?: Record<string, { from: string; to: string }[]>;
  references?: { name: string; relationship: string; phone: string }[];
  documents: Document[];
};
export default function ProviderRegistration() {
  const {
    profile,
    api,
    loading,
    isSignedIn,
    refresh,
    error: profileError,
  } = useProfile();
  const { user } = useUser();
  const [step, setStep] = useState(0),
    [form, setForm] = useState(initial),
    [references, setReferences] = useState([
      { name: "", relationship: "", phone: "" },
      { name: "", relationship: "", phone: "" },
    ]);
  const [documents, setDocuments] = useState<Document[]>([]),
    [error, setError] = useState(""),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false),
    [consent, setConsent] = useState(false);
  const saveLock = useRef(false);
  const [phone, setPhone] = useState(""),
    [phoneId, setPhoneId] = useState(""),
    [code, setCode] = useState("");
  useEffect(() => {
    if (profile?.role !== "prestador") return;
    let cancelled = false;
    api<Provider>("/providers/me")
      .then((p) => {
        if (cancelled) return;
        setDocuments(p.documents);
        setForm((f) => ({
          ...f,
          ...Object.fromEntries(
            Object.keys(initial)
              .filter((k) => typeof p[k as keyof Provider] === "string")
              .map((k) => [k, p[k as keyof Provider]]),
          ),
          birthDate: p.birthDate?.slice(0, 10) || "",
          trades: Array.isArray(p.trades) ? p.trades.join(", ") : "",
          yearsExperience:
            p.yearsExperience != null ? String(p.yearsExperience) : "",
          emergencyName: p.emergencyContact?.name || "",
          emergencyPhone: p.emergencyContact?.phone || "",
          radiusKm: p.coverage ? String(p.coverage.radiusKm) : "",
          rateType: p.rates?.type || "cotizacion",
          amount: p.rates?.amount != null ? String(p.rates.amount) : "",
          ...(p.availability && Object.keys(p.availability).length
            ? {
                days: Object.keys(p.availability).join(","),
                from: Object.values(p.availability)[0][0]?.from || "09:00",
                to: Object.values(p.availability)[0][0]?.to || "18:00",
              }
            : {}),
        }));
        if (p.references?.length)
          setReferences(
            p.references.map(({ name, relationship, phone }) => ({
              name,
              relationship,
              phone,
            })),
          );
      })
      .catch((e) => {
        if (!cancelled) setError(e.message);
      });
    return () => {
      cancelled = true;
    };
  }, [api, profile?.role]);
  if (!loading && !isSignedIn)
    return <Redirect href="/(auth)/iniciar-sesion" />;
  const verifiedPhone = user?.phoneNumbers.find(
    (p) => p.verification.status === "verified",
  );
  const change = (key: keyof typeof initial, value: string) =>
    setForm((f) => ({ ...f, [key]: value }));
  function payload(part: number) {
    if (part === 0)
      return {
        legalFirstName: form.legalFirstName,
        legalLastName: form.legalLastName,
        birthDate: form.birthDate,
        idType: form.idType,
        idNumber: form.idNumber,
      };
    if (part === 1)
      return {
        address: form.address,
        city: form.city,
        postalCode: form.postalCode,
        emergencyContact: {
          name: form.emergencyName,
          phone: form.emergencyPhone,
        },
      };
    if (part === 2)
      return {
        trades: form.trades
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        yearsExperience: Number(form.yearsExperience),
        bio: form.bio,
        coverage: { city: form.city, radiusKm: Number(form.radiusKm) },
        rates: {
          type: form.rateType,
          ...(form.rateType !== "cotizacion" && {
            amount: Number(form.amount),
          }),
        },
        availability: Object.fromEntries(
          form.days
            .split(",")
            .map((d) => [d.trim(), [{ from: form.from, to: form.to }]]),
        ),
      };
    if (part === 3)
      return {
        references: references.filter(
          (reference) => reference.name.trim() || reference.relationship.trim() || reference.phone.trim(),
        ),
      };
    if (part === 4) return { taxId: form.taxId };
    return {
      consent: {
        terms: consent,
        privacy: consent,
        conduct: consent,
        truthful: consent,
        backgroundCheck: consent,
      },
    };
  }
  async function save(next = false) {
    if (saveLock.current) return;
    saveLock.current = true;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const body = JSON.stringify(payload(step));
      // Send only once. A 409 may mean the application is no longer editable;
      // blindly retrying it produced a second identical error and hid the cause.
      await api("/providers/me/draft", { method: "PUT", body });
      setMessage("Borrador guardado.");
      if (next) setStep((n) => n + 1);
    } catch (e) {
      let errorMessage =
        e instanceof Error ? e.message : "Revisa los datos de este paso.";
      if (e instanceof Error && "status" in e && e.status === 409) {
        // Refresh the application state for the UI, but keep the server's
        // specific explanation visible to the provider.
        try {
          const current = await api<Provider>("/providers/me");
          setDocuments(current.documents);
          if (!["pendiente_documentos", "requiere_correcciones"].includes(current.status ?? "")) {
            await refresh();
            errorMessage = current.status === "en_revision"
              ? "Tu solicitud ya se envió y está en revisión, por eso no admite cambios. Consulta el estado en Mi perfil."
              : "Tu solicitud ya no admite cambios en este momento. Consulta su estado en Mi perfil.";
          }
        } catch {
          // The original save error is more useful than a secondary refresh error.
        }
      }
      setError(errorMessage);
    } finally {
      saveLock.current = false;
      setBusy(false);
    }
  }
  async function upload(kind: string) {
    setBusy(true);
    setError("");
    try {
      const asset = await uploadPhoto(api, kind);
      if (asset) {
        await api("/providers/me/documents", {
          method: "POST",
          body: JSON.stringify({ kind, ...asset }),
        });
        const updated = await api<Provider>("/providers/me");
        setDocuments(updated.documents);
        setMessage("Fotografía guardada. Se revisará junto con tu solicitud.");
      }
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "No se pudo guardar el archivo.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function sendPhone() {
    if (!user) return;
    setBusy(true);
    setError("");
    try {
      const number =
        user.phoneNumbers.find((p) => p.phoneNumber === phone) ||
        (await user.createPhoneNumber({ phoneNumber: phone }));
      await number.prepareVerification();
      setPhoneId(number.id);
      await user.reload();
      setMessage("Escribe el código enviado a tu teléfono.");
    } catch (e) {
      setError(
        authError(
          e,
          "No se pudo enviar el código. Usa el formato +52 seguido de tu número.",
        ),
      );
    } finally {
      setBusy(false);
    }
  }
  async function verifyPhone() {
    if (!user) return;
    setBusy(true);
    setError("");
    try {
      await user.phoneNumbers
        .find((p) => p.id === phoneId)
        ?.attemptVerification({ code });
      await user.reload();
      setCode("");
    } catch (e) {
      setError(authError(e));
    } finally {
      setBusy(false);
    }
  }
  async function submit() {
    setBusy(true);
    setError("");
    try {
      const body = Object.assign({}, ...steps.map((_, i) => payload(i)));
      await api("/providers/me/submit", {
        method: "POST",
        body: JSON.stringify(body),
      });
      await refresh();
      setMessage(
        "Recibimos tu solicitud. Puedes consultar su estado en tu perfil.",
      );
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "No se pudo enviar la solicitud.",
      );
    } finally {
      setBusy(false);
    }
  }
  const field = (
    key: keyof typeof initial,
    label: string,
    multiline = false,
  ) => (
    <Field
      key={key}
      label={label}
      value={form[key]}
      onChangeText={(v) => change(key, v)}
      multiline={multiline}
    />
  );
  const editable =
    profile?.provider &&
    ["pendiente_documentos", "requiere_correcciones"].includes(
      profile.provider.status,
    );
  return (
    <AuthShell
      title="Verifica tu perfil de prestador"
      subtitle={`Paso ${step + 1} de 6 · ${steps[step]}`}
    >
      {loading && <ActivityIndicator />}
      <Notice message={profileError || error} error />
      <Notice message={message} />
      {profile && !editable && (
        <>
          <Notice message="Puedes consultar el estado de tu cuenta en Mi perfil." />
          <NavLink href="/perfil">Ir a mi perfil</NavLink>
        </>
      )}
      {profile?.role === "prestador" &&
        profile.provider?.status !== "verificado" && (
          <>
            <Notice message="Mientras verificamos tu perfil puedes usar OficioCita como cliente: buscar prestadores verificados y agendar citas con ellos." />
            <NavLink href="/explore">Buscar prestadores</NavLink>
          </>
        )}
      {editable && (
        <>
          {step === 0 && (
            <>
              <Notice message="Completa tus datos para que podamos revisar tu identidad y experiencia. Necesitarás tu INE o identificación oficial, comprobante de domicilio, referencias y al menos tres fotos de tus trabajos. Puedes guardar tu avance y continuar después." />
              {field("legalFirstName", "Nombre(s) legal(es)")}
              {field("legalLastName", "Apellidos")}
              {field("birthDate", "Fecha de nacimiento (AAAA-MM-DD)")}
              {field("idType", "Tipo de identificación")}
              {field("idNumber", form.idType === "INE" ? "Clave de Elector" : "Número de identificación")}
              {form.idType === "INE" && (
                <Notice message="Para una INE, escribe la Clave de Elector que aparece al frente de la credencial. No escribas tu CURP ni el CIC del reverso." />
              )}
              <Notice message="El número se guarda mediante una huella protegida. Si vuelves más tarde, deberás escribirlo otra vez para enviar la solicitud." />
            </>
          )}
          {step === 1 && (
            <>
              {verifiedPhone ? (
                <Notice
                  message={"Teléfono verificado: " + verifiedPhone.phoneNumber}
                />
              ) : (
                <>
                  <Field
                    label="Teléfono con código de país"
                    value={phone}
                    onChangeText={setPhone}
                    keyboardType="phone-pad"
                    placeholder="+52…"
                  />
                  <Action secondary busy={busy} onPress={sendPhone}>
                    Enviar código por SMS
                  </Action>
                  {!!phoneId && (
                    <>
                      <Field
                        label="Código SMS"
                        value={code}
                        onChangeText={setCode}
                        keyboardType="number-pad"
                        maxLength={6}
                        autoComplete="one-time-code"
                      />
                      <Action busy={busy} onPress={verifyPhone}>
                        Verificar teléfono
                      </Action>
                    </>
                  )}
                </>
              )}
              {field("address", "Domicilio")}
              {field("city", "Ciudad")}
              {field("postalCode", "Código postal")}
              {field("emergencyName", "Contacto de emergencia: nombre")}
              {field("emergencyPhone", "Contacto de emergencia: teléfono")}
            </>
          )}
          {step === 2 && (
            <>
              {field("trades", "Oficios (1 a 3, separados por comas)")}
              {field("yearsExperience", "Años de experiencia")}
              {field(
                "bio",
                "Cuéntanos sobre tu trabajo (100 a 500 caracteres)",
                true,
              )}
              {field("radiusKm", "Radio de cobertura en kilómetros")}
              <View style={s.row}>
                {(["cotizacion", "hora", "visita"] as const).map((type) => (
                  <View key={type} style={{ flex: 1 }}>
                    <Action
                      secondary={form.rateType !== type}
                      onPress={() => change("rateType", type)}
                    >
                      {type}
                    </Action>
                  </View>
                ))}
              </View>
              {form.rateType !== "cotizacion" &&
                field("amount", "Tarifa en MXN")}
              {field("days", "Días disponibles, separados por comas")}
              {field("from", "Horario desde (HH:MM)")}
              {field("to", "Horario hasta (HH:MM)")}
            </>
          )}
          {step === 3 && (
            <>
              <Notice message="Las referencias son opcionales. Si tienes alguna, puede ser un cliente, compañero de trabajo o supervisor que conozca tu experiencia y tu forma de trabajar. Pídele permiso antes de compartir su nombre y teléfono. También puedes dejar esta sección vacía y continuar." />
              {references.map((ref, i) => (
              <View key={i} style={{ gap: 12 }}>
                <Text style={s.label}>Referencia {i + 1}</Text>
                {(["name", "relationship", "phone"] as const).map((key, j) => (
                  <Field
                    key={key}
                    label={["Nombre", "Relación profesional", "Teléfono"][j]}
                    value={ref[key]}
                    onChangeText={(value) =>
                      setReferences((rs) =>
                        rs.map((r, n) =>
                          n === i ? { ...r, [key]: value } : r,
                        ),
                      )
                    }
                  />
                ))}
              </View>
              ))}
            </>
          )}
          {step === 4 && (
            <>
              <Text style={s.description}>Sube fotografías legibles de tus documentos y trabajos. Solo el equipo autorizado puede consultar los documentos para revisar tu solicitud; no se publican en tu perfil.</Text>
              <Notice message="Incluye al menos tres fotos de trabajos realizados por ti. Si tienes un certificado de tu oficio, puedes adjuntarlo como evidencia adicional. Subir archivos no aprueba automáticamente tu cuenta." />
              {field("taxId", "RFC (opcional)")}
              <Notice message="No solicitamos cuentas bancarias en este registro." />
              {documentKinds.map(([kind, label]) => (
                <View key={kind} style={{ gap: 8 }}>
                  <Text style={s.label}>{label}</Text>
                  {documents
                    .filter((d) => d.kind === kind)
                    .map((d) => (
                      <Text key={d.id} style={s.description}>
                        {d.status}
                        {d.note ? ": " + d.note : ""}
                      </Text>
                    ))}
                  <Action secondary busy={busy} onPress={() => upload(kind)}>
                    {"Subir: " + label}
                  </Action>
                </View>
              ))}
            </>
          )}
          {step === 5 && (
            <>
              <Text style={s.description}>
                Revisa tus datos y confirma que las personas de referencia
                autorizaron compartir su información. La solicitud requiere
                teléfono verificado, documentos y al menos tres fotos de
                trabajos.
              </Text>
              <LegalAcceptance
                checked={consent}
                onChange={setConsent}
                label="Acepto los Términos y Condiciones y el Aviso de Privacidad, autorizo el tratamiento de mis datos sensibles (fotografía de mi rostro y constancia de antecedentes) para verificar mi identidad, y declaro que la información y los documentos que entrego son verdaderos."
              />
              {!consent && (
                <Notice message="Acepta los términos para habilitar el envío de tu solicitud." />
              )}
              <Action busy={busy} disabled={!consent} onPress={submit}>
                Enviar para revisión
              </Action>
            </>
          )}
          {step < 5 && (
            <Action busy={busy} onPress={() => save(true)}>
              Guardar y continuar
            </Action>
          )}
          <View style={s.row}>
            {step > 0 && (
              <Action secondary onPress={() => setStep((n) => n - 1)}>
                Anterior
              </Action>
            )}
            {step < 5 && (
              <Action secondary busy={busy} onPress={() => save()}>
                Guardar borrador
              </Action>
            )}
          </View>
        </>
      )}
    </AuthShell>
  );
}
