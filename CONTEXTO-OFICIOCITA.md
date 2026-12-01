# OficioCita — contexto del producto y del proyecto

## 1. Resumen

OficioCita es una aplicación web progresiva (PWA) que conecta a personas que necesitan trabajos para el hogar con prestadores independientes de oficios. El cliente puede encontrar prestadores, consultar sus perfiles y organizar citas. Los prestadores pueden crear un perfil profesional y solicitar verificación antes de aparecer como verificados. El equipo administrador revisa la documentación y las solicitudes.

La app prioriza una experiencia adaptable a teléfono y escritorio, accesible y sencilla para personas que no necesariamente conocen términos técnicos. La identidad visual parte del color principal `#164E63`.

## 2. Diseños de interfaz

Los diseños de las interfaces están en este archivo de Figma:

**[Abrir los diseños editables de OficioCita en Figma](https://www.figma.com/design/ecRLAueXHoeoTHDrjhHgiW)**

El enlace apunta al archivo principal de diseño. Los diseños no están guardados como archivos `.fig` dentro de este repositorio. La guía local de autenticación también referencia el mismo archivo en [AUTH.md](./AUTH.md).

Las interfaces contempladas en el trabajo de diseño son:

- Splash Screen.
- Inicio.
- Listado de registros.
- Detalle de registro.
- Crear cita y editar cita.
- Confirmación/modal para cancelar una cita.
- Confirmación/modal para eliminar una reseña.
- Inicio de sesión y registro de cuenta.
- Verificación de identidad y experiencia para prestadores.

La navegación principal acordada es **Inicio / Buscar / Mis citas / Perfil**. Los formularios, botones y estados deben mantener contraste suficiente, controles accesibles por teclado y lector de pantalla, mensajes claros y composición responsive para móvil y escritorio.

## 3. Tipos de usuario y permisos

- **Cliente:** crea una cuenta, busca servicios, consulta perfiles y gestiona sus citas y reseñas.
- **Prestador:** crea una cuenta, completa el registro de verificación, adjunta documentos y administra su perfil y citas. El estado de verificación lo decide el servidor.
- **Administrador:** revisa solicitudes, documentos y referencias; aprueba, pide correcciones, rechaza o suspende perfiles según las transiciones permitidas.

La base de datos de Supabase es la autoridad para roles y estados. La app no puede darse privilegios de administrador modificando valores en el navegador.

## 4. Flujos de la aplicación

### Acceso y cuenta

- Registro e inicio de sesión con correo y contraseña.
- Acceso con Google.
- Verificación de correo y recuperación de contraseña mediante Clerk.
- Segundo factor TOTP para cuentas que lo activan; configuración desde Seguridad/Perfil.
- Cierre de sesión y eliminación de cuenta desde el perfil, con confirmación.
- Los campos de contraseña tienen un icono de ojo para mostrar u ocultar el texto.

### Registro de prestador

La solicitud tiene seis pasos y se puede guardar como borrador:

1. **Identidad:** nombre legal, fecha de nacimiento, tipo y dato de identificación. Para INE, el dato solicitado en pantalla es la Clave de Elector del frente de la credencial.
2. **Contacto:** teléfono verificado, domicilio, ciudad, código postal y contacto de emergencia.
3. **Servicios:** oficios, experiencia, descripción, cobertura, tarifa y disponibilidad.
4. **Referencias:** son opcionales. Si se agregan, deben ser personas que conozcan el trabajo del prestador y hayan dado permiso para compartir sus datos.
5. **Documentos y experiencia:** identificación por ambos lados, selfie, comprobante de domicilio, constancia de antecedentes y al menos tres fotos de trabajos. El certificado del oficio es opcional.
6. **Revisión y consentimiento:** confirmación de la información y aceptación de términos requeridos para enviar la solicitud.

Las fotografías de documentos se guardan como archivos privados. Los datos y estados de revisión se guardan en Supabase. El número de identificación no se conserva en texto abierto: se almacena una huella y los últimos cuatro caracteres.

### Búsqueda y citas

El flujo de producto contempla buscar prestadores verificados, abrir su detalle, crear o editar una cita y revisar/cancelar citas. Las reseñas se pueden eliminar mediante confirmación. Según la guía existente, las pantallas de Buscar y Mis citas todavía no tienen conectada toda la contratación ni la gestión real de citas; la tabla de citas ya está contemplada en el backend/base de datos. Antes de considerar terminado este flujo, se deben conectar los formularios y estados de interfaz con la API y Supabase.

## 5. Tecnología y estructura

### Frontend PWA

- Carpeta: raíz de este repositorio, `OficioCita/`.
- Expo, React Native, TypeScript y Expo Router.
- Interfaz universal para web y móvil; el alcance de entrega actual prioriza la PWA.
- Rutas de pantalla en `OficioCita/src/app/`.
- Componentes y estilos compartidos en `OficioCita/src/components/`.
- Cliente de API en `OficioCita/src/lib/api.ts`.
- Configuración de la PWA en `OficioCita/public/manifest.json` y `OficioCita/app.json`.
- La guía de uso y autenticación está en [AUTH.md](./AUTH.md).

### API y persistencia

- Carpeta: [OficioCita-Backend](../OficioCita-Backend/).
- API Express en Node.js; autenticación de solicitudes con sesiones/tokens de Clerk.
- Supabase PostgreSQL almacena perfiles, roles, solicitudes de prestador, citas, documentos como referencias, consentimientos, revisiones y trabajos pendientes de notificación.
- Cloudinary recibe documentos con carga firmada y acceso autenticado/privado.
- Las reglas de roles, estados y revisión se validan en el servidor.
- Migraciones SQL en `OficioCita-Backend/supabase/migrations/`; esquema Prisma en `OficioCita-Backend/prisma/`.
- Las rutas y configuración del servidor se describen en [OficioCita-Backend/README.md](../OficioCita-Backend/README.md).

### Servicios externos

- **Clerk:** identidad, correo, contraseñas, Google, verificación y sesiones.
- **Supabase:** PostgreSQL y persistencia de datos.
- **Cloudinary:** documentos privados y fotografías.
- **SMTP:** previsto para avisos de revisión; queda por configurar.

No se deben incluir claves privadas, tokens de sesión, contraseñas ni cadenas de conexión en este documento, el frontend o Git. Los secretos viven únicamente en `.env` local del backend; `.env.local` y `.env` no se suben al repositorio.

## 6. Estado conocido del proyecto

De acuerdo con la documentación del proyecto:

- El acceso con Clerk, Google, verificación de correo, recuperación de contraseña y roles ya están integrados en el frontend/API.
- El formulario de verificación de prestador, borradores y carga privada de documentos están implementados.
- Las referencias del prestador son opcionales.
- Está contemplada la configuración/desactivación de TOTP y la eliminación de cuenta con confirmación.
- El esquema de citas está contemplado en Supabase, pero todavía hay que terminar de conectar las pantallas de gestión de citas con la API.
- Para enviar solicitudes de prestador faltan publicar los términos y el aviso de privacidad finales y configurar sus URLs en frontend y backend.
- SMTP y el webhook público de Clerk quedan pendientes de configuración/despliegue.
- La instancia Clerk actualmente documentada es de desarrollo; no se ha documentado un despliegue de producción de la PWA ni de la API.

Este estado debe actualizarse conforme se conecten y verifiquen nuevas funciones; las pantallas dibujadas en Figma representan el diseño objetivo y no implican que el flujo correspondiente ya esté conectado.

## 7. Ejecución local

Consulta los pasos completos en los README y en `AUTH.md`. El resumen habitual es:

1. Iniciar la API desde `OficioCita-Backend` en `http://localhost:4000` con `npm start`.
2. Iniciar Expo Web desde `OficioCita` con `npx expo start --web --port 8081`.
3. Abrir `http://localhost:8081`.

El frontend necesita la clave pública de Clerk y `EXPO_PUBLIC_API_URL` en `.env.local`. El backend necesita sus variables privadas en `.env`. Para probar desde un teléfono, la dirección de API debe ser accesible desde la red del dispositivo.

## 8. Próximos pasos sugeridos

1. Tomar el archivo Figma enlazado como referencia visual y confirmar el inventario de pantallas y estados.
2. Conectar búsqueda y detalle de prestadores con datos reales y filtrar por perfiles verificados.
3. Conectar crear/editar/cancelar citas a los endpoints y estados de Supabase.
4. Completar reseñas y su eliminación con confirmación y permisos del autor.
5. Publicar términos y aviso de privacidad, configurar sus URLs y habilitar el envío final de solicitudes.
6. Configurar SMTP, publicar API/PWA, registrar el webhook Clerk y preparar dominios/instancia de producción.
7. Recorrer cada flujo en móvil y escritorio y corregir mensajes para que expliquen cómo continuar.

## 9. Documentación relacionada

- [Diseños de interfaces en Figma](https://www.figma.com/design/ecRLAueXHoeoTHDrjhHgiW)
- [Frontend y guía de autenticación](./AUTH.md)
- [API, roles, Supabase e integraciones](../OficioCita-Backend/README.md)
- [Migraciones de Supabase](../OficioCita-Backend/supabase/migrations/)
