// Textos legales de OficioCita. Los datos entre [CORCHETES] deben completarse
// con la información real del responsable antes de publicar la app, y conviene
// que un abogado revise ambos documentos.
// Si cambias el contenido, sube LEGAL_VERSION y CONSENT_VERSION en el backend.

export const LEGAL_VERSION = "1";
export const LEGAL_UPDATED = "28 de octubre de 2026";

export type LegalSection = { title: string; paragraphs: string[] };

export const PRIVACY_NOTICE: LegalSection[] = [
  {
    title: "1. Responsable",
    paragraphs: [
      "[NOMBRE O RAZÓN SOCIAL DEL RESPONSABLE] (“OficioCita”), con domicilio en [DOMICILIO COMPLETO], es responsable del tratamiento de tus datos personales conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares y demás normativa aplicable.",
      "Para cualquier asunto relacionado con tus datos personales puedes escribir a [CORREO DE PRIVACIDAD].",
    ],
  },
  {
    title: "2. Datos que recabamos",
    paragraphs: [
      "Todos los usuarios: nombre, correo electrónico, foto de perfil (opcional), datos de acceso y de inicio de sesión con Google si eliges esa opción, e información de las citas que solicitas (servicio, descripción, domicilio donde se prestará el servicio, fecha y hora).",
      "Prestadores de servicios, además: nombre legal, fecha de nacimiento, tipo de identificación y una huella cifrada de su número (no guardamos el número completo), teléfono verificado, domicilio, ciudad, código postal, contacto de emergencia, oficios, experiencia, descripción profesional, tarifas, horario, zona de cobertura, RFC (opcional), referencias profesionales, fotografías de identificación oficial, fotografía del rostro, comprobante de domicilio, constancia de antecedentes, certificados y fotografías de trabajos realizados.",
      "Datos sensibles: la fotografía del rostro usada para confirmar tu identidad y la constancia de antecedentes pueden considerarse datos sensibles. Solo los tratamos con tu consentimiento expreso, que otorgas al enviar tu solicitud de verificación.",
      "Datos de terceros: si registras referencias o un contacto de emergencia, declaras que esas personas te autorizaron a compartir su nombre y teléfono para los fines descritos en este aviso.",
    ],
  },
  {
    title: "3. Finalidades",
    paragraphs: [
      "Finalidades necesarias: crear y administrar tu cuenta; permitirte buscar prestadores, solicitar, confirmar y cancelar citas; verificar la identidad, experiencia y antecedentes de los prestadores antes de publicarlos; mostrar el perfil público de los prestadores verificados; prevenir fraudes, suplantaciones y cuentas duplicadas; atender solicitudes, aclaraciones y quejas; y cumplir obligaciones legales.",
      "Finalidades secundarias: enviarte avisos sobre novedades de OficioCita y realizar encuestas de calidad. Puedes negarte a ellas escribiendo a [CORREO DE PRIVACIDAD]; negarte no afecta el uso de la app.",
    ],
  },
  {
    title: "4. Qué se muestra a otros usuarios",
    paragraphs: [
      "Del prestador verificado se muestran su nombre y la inicial de su apellido, foto, oficios, experiencia, descripción, tarifas, horario y ciudad de cobertura. Nunca se publican sus documentos, número de identificación, domicilio, teléfono ni referencias.",
      "Cuando solicitas una cita, el prestador ve tu nombre, el servicio, la descripción, el domicilio y la fecha que indicaste.",
    ],
  },
  {
    title: "5. Transferencias y encargados",
    paragraphs: [
      "Para operar usamos proveedores que tratan datos por nuestra cuenta: Clerk (autenticación), Supabase (base de datos), Cloudinary (almacenamiento de imágenes y documentos) y Google (solo si inicias sesión con Google). Algunos de ellos almacenan información fuera de México, con medidas de seguridad y obligaciones de confidencialidad.",
      "No vendemos tus datos. Solo los compartiremos con autoridades cuando una ley o una orden de autoridad competente lo exija.",
    ],
  },
  {
    title: "6. Derechos ARCO y revocación del consentimiento",
    paragraphs: [
      "Puedes acceder a tus datos, rectificarlos, cancelarlos u oponerte a su tratamiento (derechos ARCO), así como revocar tu consentimiento, enviando una solicitud a [CORREO DE PRIVACIDAD] con tu nombre, el correo de tu cuenta, el derecho que deseas ejercer y una copia de tu identificación.",
      "Responderemos en un máximo de 20 días hábiles y, si procede, haremos efectiva la solicitud dentro de los 15 días hábiles siguientes.",
      "También puedes eliminar tu cuenta desde Mi perfil. Al hacerlo borramos tus documentos y tu perfil de prestador y desactivamos tu cuenta, salvo la información que debamos conservar por obligación legal.",
    ],
  },
  {
    title: "7. Conservación y seguridad",
    paragraphs: [
      "Conservamos tus datos mientras tengas una cuenta activa y, después, solo el tiempo necesario para cumplir obligaciones legales o resolver aclaraciones.",
      "Los documentos de verificación se guardan en almacenamiento privado; solo el personal autorizado puede consultarlos y cada consulta queda registrada.",
    ],
  },
  {
    title: "8. Cambios a este aviso",
    paragraphs: [
      "Cualquier cambio se publicará en la app. Si el cambio afecta las finalidades o requiere un nuevo consentimiento, te lo pediremos antes de seguir usando tus datos.",
    ],
  },
];

export const TERMS: LegalSection[] = [
  {
    title: "1. Aceptación",
    paragraphs: [
      "Estos Términos y Condiciones regulan el uso de OficioCita, operada por [NOMBRE O RAZÓN SOCIAL DEL RESPONSABLE]. Al crear una cuenta confirmas que eres mayor de 18 años, que los leíste y que los aceptas junto con el Aviso de Privacidad.",
    ],
  },
  {
    title: "2. Qué es OficioCita",
    paragraphs: [
      "OficioCita es una plataforma que conecta a personas que necesitan un servicio (clientes) con trabajadores de oficios independientes (prestadores) para agendar citas.",
      "OficioCita no presta los servicios ni es empleador, socio o agente de los prestadores. El servicio, su precio, calidad y garantías se acuerdan directamente entre cliente y prestador.",
    ],
  },
  {
    title: "3. Cuentas",
    paragraphs: [
      "Debes proporcionar información verdadera y mantenerla actualizada. Eres responsable de lo que ocurra con tu cuenta; no compartas tu contraseña y activa la verificación en dos pasos si lo deseas.",
      "Puedes eliminar tu cuenta en cualquier momento desde Mi perfil.",
    ],
  },
  {
    title: "4. Prestadores de servicios",
    paragraphs: [
      "Para aparecer en el catálogo y recibir citas, el prestador debe completar la solicitud de verificación y ser aprobado. La verificación revisa la identidad, los documentos y la experiencia declarados, pero no garantiza el resultado de cada trabajo.",
      "Mientras su solicitud está pendiente o en revisión, el prestador puede usar las funciones básicas de la app como cualquier cliente: buscar prestadores verificados y solicitar citas con ellos. No aparecerá en el catálogo ni podrá recibir citas hasta ser verificado.",
      "El prestador declara que los datos y documentos que entrega son auténticos y propios. Presentar información falsa es motivo de rechazo, suspensión o cancelación de la cuenta.",
      "El prestador es responsable de cumplir sus obligaciones fiscales, laborales y de seguridad, y de contar con los permisos que su oficio requiera.",
    ],
  },
  {
    title: "5. Citas",
    paragraphs: [
      "Una cita solicitada queda pendiente hasta que el prestador la confirma o la rechaza. Cliente y prestador pueden cancelar una cita antes de su fecha; procura hacerlo con la mayor anticipación posible.",
      "El cliente debe indicar un domicilio y una descripción veraces, y estar disponible en la fecha acordada. El prestador debe acudir puntualmente a las citas que confirma.",
      "Cancelaciones repetidas, inasistencias o el mal uso de las citas pueden provocar la suspensión de la cuenta.",
    ],
  },
  {
    title: "6. Pagos",
    paragraphs: [
      "Por ahora OficioCita no procesa pagos. Las tarifas mostradas son informativas y el pago se acuerda y realiza directamente entre cliente y prestador. Nunca te pediremos datos bancarios dentro de la app.",
    ],
  },
  {
    title: "7. Conducta",
    paragraphs: [
      "Está prohibido: suplantar a otra persona; publicar contenido falso, ofensivo, discriminatorio o ilegal; acosar o amenazar a otros usuarios; usar la app para fines distintos a contratar u ofrecer servicios; intentar acceder a datos de otros usuarios o vulnerar la seguridad de la plataforma.",
      "Si detectas una conducta indebida, repórtala a [CORREO DE SOPORTE].",
    ],
  },
  {
    title: "8. Suspensión y cancelación",
    paragraphs: [
      "Podemos rechazar solicitudes de verificación y suspender o cancelar cuentas que incumplan estos términos, que presenten información falsa o que pongan en riesgo a otros usuarios. Te informaremos el motivo cuando sea posible.",
    ],
  },
  {
    title: "9. Responsabilidad",
    paragraphs: [
      "OficioCita se ofrece “tal como está”. En la medida que permita la ley, no somos responsables por la calidad, seguridad o legalidad de los servicios contratados, ni por los daños derivados de acuerdos entre clientes y prestadores. Esto no limita los derechos que te otorga la Ley Federal de Protección al Consumidor.",
    ],
  },
  {
    title: "10. Propiedad intelectual",
    paragraphs: [
      "La marca, el diseño y el software de OficioCita nos pertenecen. Las fotos y textos que subes siguen siendo tuyos; nos autorizas a mostrarlos dentro de la app para prestar el servicio.",
    ],
  },
  {
    title: "11. Cambios y legislación aplicable",
    paragraphs: [
      "Podemos modificar estos términos; te avisaremos en la app y, si el cambio es relevante, te pediremos aceptarlo de nuevo.",
      "Estos términos se rigen por las leyes de los Estados Unidos Mexicanos. Para cualquier controversia, las partes se someten a los tribunales competentes de [CIUDAD Y ESTADO], sin perjuicio de la competencia de la Procuraduría Federal del Consumidor.",
      "Contacto: [CORREO DE SOPORTE].",
    ],
  },
];
