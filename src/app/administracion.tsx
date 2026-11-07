import { Redirect } from "expo-router";
import { useEffect, useState } from "react";
import { Linking, Text, View } from "react-native";
import {
  Action,
  AuthShell,
  Field,
  NavLink,
  Notice,
  s,
} from "@/components/auth-ui";
import { useProfile } from "@/hooks/use-profile";

type Item = {
  id: string;
  legalFirstName: string;
  legalLastName: string;
  city: string;
  status: string;
};
type Detail = Item & {
  bio: string;
  documents: { id: string; kind: string; status: string; url: string }[];
  references: {
    id: string;
    name: string;
    phone: string;
    result: string | null;
  }[];
};
export default function AdminScreen() {
  const { profile, api, loading, isSignedIn } = useProfile();
  const [items, setItems] = useState<Item[]>([]),
    [detail, setDetail] = useState<Detail | null>(null),
    [note, setNote] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    if (profile?.role === "admin")
      api<Item[]>("/admin/providers")
        .then(setItems)
        .catch((e) => setError(e.message));
  }, [profile?.role, api]);
  if (!loading && !isSignedIn)
    return <Redirect href="/(auth)/iniciar-sesion" />;
  async function load(id: string) {
    setError("");
    try {
      setDetail(await api<Detail>("/admin/providers/" + id));
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "No se pudo cargar la solicitud.",
      );
    }
  }
  async function update(path: string, body: object, method = "PATCH") {
    setBusy(true);
    setError("");
    try {
      await api(path, { method, body: JSON.stringify(body) });
      if (detail) await load(detail.id);
      setItems(await api<Item[]>("/admin/providers"));
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "No se pudo guardar la revisión.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <AuthShell title="Revisión de prestadores">
      <Notice message={error} error />
      {profile?.role !== "admin" ? (
        <Notice message="Esta sección requiere una cuenta administradora." />
      ) : (
        <>
          <Notice message="El acceso requiere una verificación reciente en dos pasos." />
          <NavLink href="/seguridad">
            Configurar verificación en dos pasos
          </NavLink>
          {items.map((item) => (
            <Action key={item.id} secondary onPress={() => load(item.id)}>
              {item.legalFirstName} {item.legalLastName} · {item.city}
            </Action>
          ))}
          {!items.length && !error && (
            <Text style={s.description}>No hay solicitudes pendientes.</Text>
          )}
          {detail && (
            <>
              <Text style={s.title}>
                {detail.legalFirstName} {detail.legalLastName}
              </Text>
              <Notice message={detail.status} />
              <Text style={s.description}>{detail.bio}</Text>
              {detail.documents.map((d) => (
                <View key={d.id} style={{ gap: 8 }}>
                  <Text style={s.label}>
                    {d.kind} · {d.status}
                  </Text>
                  <Action secondary onPress={() => void Linking.openURL(d.url)}>
                    Ver documento privado
                  </Action>
                  <Action
                    busy={busy}
                    onPress={() =>
                      update("/admin/documents/" + d.id, { status: "aprobado" })
                    }
                  >
                    Aprobar documento
                  </Action>
                  <Action
                    secondary
                    busy={busy}
                    onPress={() =>
                      update("/admin/documents/" + d.id, {
                        status: "rechazado",
                        note,
                      })
                    }
                  >
                    Rechazar documento
                  </Action>
                </View>
              ))}
              {detail.references.map((r) => (
                <View key={r.id} style={{ gap: 8 }}>
                  <Text style={s.description}>
                    {r.name} · {r.phone} · {r.result || "Sin revisar"}
                  </Text>
                  <Action
                    secondary
                    busy={busy}
                    onPress={() =>
                      update("/admin/references/" + r.id, {
                        result: "positiva",
                      })
                    }
                  >
                    Registrar referencia positiva
                  </Action>
                </View>
              ))}
              <Field
                label="Observaciones de revisión"
                value={note}
                onChangeText={setNote}
                multiline
              />
              <Action
                busy={busy}
                onPress={() =>
                  update(
                    "/admin/providers/" + detail.id + "/approve",
                    {},
                    "POST",
                  )
                }
              >
                Aprobar prestador
              </Action>
              <Action
                secondary
                busy={busy}
                onPress={() =>
                  update(
                    "/admin/providers/" + detail.id + "/request-changes",
                    { note },
                    "POST",
                  )
                }
              >
                Solicitar correcciones
              </Action>
              <Action
                secondary
                busy={busy}
                onPress={() =>
                  update(
                    "/admin/providers/" + detail.id + "/reject",
                    { reason: note },
                    "POST",
                  )
                }
              >
                Rechazar solicitud
              </Action>
            </>
          )}
        </>
      )}
    </AuthShell>
  );
}
