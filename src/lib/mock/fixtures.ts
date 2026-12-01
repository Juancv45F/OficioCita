import type { Appointment, CatalogProvider } from "@/lib/catalog";

/**
 * Personas, domicilios y reseñas ficticios para recorrer la app sin backend.
 * Cualquier parecido con personas reales es casualidad.
 */
export type MockProvider = Omit<CatalogProvider, "ratingAverage" | "reviewCount">;

export type MockReview = {
  id: string;
  providerId: string;
  appointmentId: string | null;
  rating: number;
  comment: string;
  createdAt: string;
  authorName: string;
  isMine: boolean;
};

export type MockAppointment = Appointment & { mine: boolean };

export const mockAccount = {
  firstName: "María",
  lastName: "García",
  reviewerName: "María G.",
};

const weekdays = (from: string, to: string) =>
  Object.fromEntries(
    ["lunes", "martes", "miercoles", "jueves", "viernes"].map((day) => [day, [{ from, to }]]),
  );

const withSaturday = (from: string, to: string, saturdayTo: string) => ({
  ...weekdays(from, to),
  sabado: [{ from, to: saturdayTo }],
});

const provider = (
  id: string,
  name: string,
  trades: string[],
  services: string[],
  zone: string,
  yearsExperience: number,
  radiusKm: number,
  rates: CatalogProvider["rates"],
  availability: CatalogProvider["availability"],
  bio: string,
): MockProvider => ({
  id,
  name,
  avatarUrl: null,
  trades,
  services,
  yearsExperience,
  bio,
  zone,
  radiusKm,
  rates,
  availability,
});

export const mockProviders: MockProvider[] = [
  provider("p01", "Miguel Hernández", ["Plomería"], ["Revisión y reparación de fugas", "Instalación de grifería", "Destape de drenaje"], "Centro", 12, 15, { type: "visita", amount: 350 }, withSaturday("09:00", "18:00", "14:00"), "Reparación de fugas e instalaciones de agua para hogares y pequeños negocios."),
  provider("p02", "Ana López", ["Plomería"], ["Cambio de calentador", "Reparación de tinacos", "Instalación de sanitarios"], "Bosques del Prado", 7, 12, { type: "cotizacion" }, weekdays("08:00", "16:00"), "Instalaciones hidráulicas en casa y mantenimiento de tinacos y cisternas."),
  provider("p03", "Rosa Martínez", ["Electricidad"], ["Revisión de corto circuito", "Instalación de contactos", "Cambio de centro de carga"], "Jardines de la Asunción", 9, 20, { type: "hora", amount: 280 }, weekdays("10:00", "19:00"), "Electricista residencial. Explico cada paso y dejo la instalación segura."),
  provider("p04", "Jorge Ramírez", ["Electricidad"], ["Instalación de lámparas", "Cableado nuevo"], "Ojocaliente", 15, 25, { type: "visita", amount: 400 }, withSaturday("08:00", "17:00", "13:00"), "Instalaciones eléctricas para casa y local comercial en todo el municipio."),
  provider("p05", "Fernando Cruz", ["Carpintería"], ["Reparación de puertas", "Muebles a la medida", "Closets"], "Barrio de San Marcos", 20, 18, { type: "cotizacion" }, weekdays("09:00", "17:00"), "Carpintería de madera sólida. Reparo lo que ya tienes antes de proponerte algo nuevo."),
  provider("p06", "Lucía Torres", ["Carpintería", "Pintura"], ["Barnizado de muebles", "Pintura de interiores"], "Las Américas", 6, 10, { type: "hora", amount: 220 }, withSaturday("09:00", "16:00", "13:00"), "Restauración de muebles y pintura interior con cuidado de pisos y mobiliario."),
  provider("p07", "Raúl Mendoza", ["Herrería"], ["Protecciones para ventanas", "Portones", "Reparación de rejas"], "Pozo Bravo", 18, 15, { type: "cotizacion" }, weekdays("08:00", "17:00"), "Herrería a la medida con soldadura en sitio y acabado anticorrosivo."),
  provider("p08", "Patricia Vázquez", ["Pintura"], ["Pintura de fachadas", "Impermeabilización"], "Morelos", 11, 20, { type: "visita", amount: 300 }, weekdays("07:00", "15:00"), "Pintura de interiores y fachadas, con impermeabilización para temporada de lluvias."),
  provider("p09", "Tomás Aguilar", ["Cerrajería"], ["Apertura de puertas", "Cambio de chapas", "Duplicado de llaves"], "Centro", 14, 12, { type: "visita", amount: 320 }, withSaturday("09:00", "20:00", "15:00"), "Cerrajero con atención el mismo día en el centro y el sur de la ciudad."),
  provider("p10", "Elena Ríos", ["Electricidad", "Cerrajería"], ["Timbres y chapas eléctricas", "Instalación de sensores"], "Calvillito", 5, 10, { type: "hora", amount: 260 }, weekdays("10:00", "18:00"), "Instalación de chapas eléctricas, timbres y sensores para casa."),
  provider("p11", "Óscar Delgado", ["Plomería", "Herrería"], ["Tuberías de cobre", "Bases para tinaco"], "Peñuelas", 9, 20, { type: "cotizacion" }, weekdays("08:00", "18:00"), "Tubería de cobre y estructuras metálicas para tinacos y calentadores solares."),
  provider("p12", "Carmen Salinas", ["Pintura"], ["Pintura de interiores"], "Las Américas", 2, 8, { type: "hora", amount: 180 }, withSaturday("09:00", "17:00", "13:00"), "Pintura de recámaras y salas con entrega rápida y limpieza al terminar."),
  provider("p13", "Andrés Fuentes", ["Plomería"], ["Reparación de fugas", "Cambio de llaves"], "Ojocaliente", 4, 10, { type: "visita", amount: 280 }, weekdays("09:00", "18:00"), "Fugas, llaves y sanitarios con visita de diagnóstico el mismo día."),
];

const comments: [number, string][] = [
  [5, "Llegó puntual, encontró la falla rápido y dejó todo limpio."],
  [5, "Trabajo cuidadoso y atención puntual. Lo volvería a contratar."],
  [4, "Buen trabajo, solo tardó un poco más de lo acordado."],
  [5, "Explicó el problema con palabras claras y respetó el precio."],
  [4, "Resolvió lo que necesitaba y me dio consejos para evitarlo después."],
  [3, "El resultado quedó bien, aunque cambió la hora de la visita."],
  [5, "Muy amable y ordenado. Trajo todo su material."],
  [4, "Cumplió con lo prometido y el precio fue justo."],
];

const authors = ["Laura M.", "Pedro S.", "Gabriela N.", "Héctor R.", "Sofía C.", "Daniel P.", "Paola V.", "Ricardo T.", "Mónica L.", "Iván G.", "Teresa B.", "Luis A."];

/** Reseñas por prestador; p08 y p12 quedan sin valoraciones a propósito. */
const reviewCounts: Record<string, number> = {
  p01: 12, p02: 3, p03: 8, p04: 6, p05: 14, p06: 4, p07: 7, p09: 9, p10: 2, p11: 5, p13: 1,
};

const daysAgo = (now: Date, days: number) =>
  new Date(now.getTime() - days * 86_400_000).toISOString();

export function buildReviews(now: Date): MockReview[] {
  const reviews: MockReview[] = [];
  Object.entries(reviewCounts).forEach(([providerId, count], offset) => {
    for (let index = 0; index < count; index += 1) {
      const [rating, comment] = comments[(index + offset) % comments.length];
      reviews.push({
        id: `r-${providerId}-${index}`,
        providerId,
        appointmentId: null,
        rating,
        comment,
        createdAt: daysAgo(now, 6 + index * 9 + offset),
        authorName: authors[(index + offset) % authors.length],
        isMine: false,
      });
    }
  });
  return reviews;
}

/** Siguiente día entre semana a `days` días de hoy, a la hora indicada. */
function workdayAt(now: Date, days: number, hours: number) {
  const date = new Date(now);
  date.setDate(date.getDate() + days);
  while (date.getDay() === 0 || date.getDay() === 6) date.setDate(date.getDate() + 1);
  date.setHours(hours, 0, 0, 0);
  return date.toISOString();
}

export function providerRef(id: string) {
  const [firstName = "", ...rest] = (mockProviders.find((item) => item.id === id)?.name ?? "").split(" ");
  return { id, user: { firstName, lastName: rest.join(" ") } };
}

const appointment = (
  id: string,
  providerId: string,
  service: string,
  description: string,
  address: string,
  scheduledAt: string,
  status: Appointment["status"],
  statusReason: string | null = null,
  mine = true,
): MockAppointment => ({
  id,
  service,
  description,
  address,
  scheduledAt,
  status,
  statusReason,
  reviewId: null,
  provider: providerRef(providerId),
  mine,
});

const home = "Calle Carranza 120, Barrio de San Marcos";

export function buildAppointments(now: Date): MockAppointment[] {
  return [
    appointment("0101", "p01", "Revisión de fuga", "Revisar una fuga en el lavabo del baño principal.", home, workdayAt(now, 3, 10), "pendiente"),
    appointment("0102", "p03", "Instalación de contactos", "Agregar dos contactos en la cocina.", home, workdayAt(now, 6, 16), "confirmada"),
    appointment("0098", "p05", "Reparación de puertas", "La puerta de la recámara no cierra bien.", home, workdayAt(now, -25, 11), "completada"),
    appointment("0095", "p02", "Cambio de calentador", "Cambiar el calentador de paso por uno nuevo.", home, workdayAt(now, -40, 9), "completada"),
    appointment("0090", "p07", "Reparación de rejas", "Soldar una bisagra del portón.", home, workdayAt(now, -60, 12), "cancelada"),
    appointment("0087", "p09", "Cambio de chapas", "Cambiar la chapa de la puerta de entrada.", home, workdayAt(now, -75, 17), "rechazada", "El prestador no tiene cobertura en esa zona."),
    // Citas de otros clientes: ocupan horarios para que el 409 aparezca sin forzarlo
    appointment("0201", "p01", "Destape de drenaje", "Horario de otro cliente.", "No visible", workdayAt(now, 3, 12), "confirmada", null, false),
    appointment("0202", "p01", "Instalación de grifería", "Horario de otro cliente.", "No visible", workdayAt(now, 3, 13), "pendiente", null, false),
  ];
}

export function buildMyReview(now: Date): MockReview {
  return {
    id: "r-mine-0095",
    providerId: "p02",
    appointmentId: "0095",
    rating: 5,
    comment: "Trabajo cuidadoso y atención puntual.",
    createdAt: daysAgo(now, 38),
    authorName: mockAccount.reviewerName,
    isMine: true,
  };
}
