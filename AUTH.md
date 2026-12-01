# OficioCita · Acceso con Clerk

La app utiliza la aplicación Clerk **OficioCita** y la API Express del directorio hermano `OficioCita-Backend`. Se conservaron las referencias de Figma para el color `#164E63`, los formularios adaptables y la navegación Inicio / Buscar / Mis citas / Perfil.

## Iniciar

En `OficioCita-Backend`, ejecuta `npm start`. En este directorio:

```powershell
npm install
npx expo start --web --port 8081
```

Abre [OficioCita local](http://localhost:8081). La clave pública de Clerk y la dirección de la API están configuradas en `.env.local`, que no debe subirse a Git. Las variables `EXPO_PUBLIC_*` son públicas: nunca pongas contraseñas, claves secretas ni la conexión de PostgreSQL en ellas.

## Pantallas

- `/iniciar-sesion`: correo y contraseña, Google y segundo factor cuando la cuenta lo requiere.
- `/crear-cuenta`: cliente o prestador, validación y confirmación de contraseña.
- `/verificar-correo`: código enviado por Clerk y reenvío con espera.
- `/recuperar-contrasena`: código de recuperación y cambio de contraseña.
- `/perfil`: datos, rol y estado real de la solicitud, cierre de sesión.
- `/registro-prestador`: seis pasos y guardado de borradores.
- `/seguridad`: alta de aplicación de autenticación TOTP.
- `/administracion`: revisión restringida por el servidor.

La contraseña mínima es de **15 caracteres**, conforme a la configuración ya existente en Clerk, en lugar de reducirla a los 8 de la guía. Clerk envía los correos de verificación y recuperación; esos envíos no requieren el SMTP de la API.

## Primera prueba real

1. Entra en **Crear cuenta** y registra tu propio correo.
2. Introduce el código recibido. Si elegiste **Prestador**, se abrirá **Verifica tu perfil de prestador**; si elegiste **Cliente**, se abrirá **Mi perfil**. El servidor determina el rol y el estado de la solicitud.
3. Recarga la página para comprobar la persistencia de sesión.
4. Cierra sesión, vuelve a entrar y prueba la recuperación de contraseña.
5. Completa los pasos del borrador de prestador y adjunta las fotografías en **Documentos y experiencia**. Si ya tienes cuenta de cliente, puedes comenzar desde **Perfil → Quiero ofrecer mis servicios**.

El icono de ojo dentro de cada campo permite mostrar u ocultar esa contraseña de forma independiente, también con teclado y lector de pantalla. El acceso por Google pasa por la misma ruta `/continuar-acceso`. Los prestadores con documentos pendientes o correcciones vuelven al formulario; las solicitudes en revisión o ya resueltas abren Mi perfil.

No se crearon usuarios de prueba en tu aplicación de Clerk. El flujo completo con correo real y Google requiere esa comprobación con tu cuenta.

## Alcance y pendientes

La carga privada de fotografías está implementada. Para activar Cloudinary, configura sus tres credenciales únicamente en el `.env` del backend y reinicia ese servidor. Puedes comprobar la conexión sin mostrar secretos con `node scripts/check-cloudinary.js` desde el backend. SMTP sigue pendiente. También falta publicar los avisos legales y registrar el webhook cuando exista una URL pública del backend. Consulta el [README del servidor](../OficioCita-Backend/README.md).

Esta entrega implementa autenticación, roles y el flujo de verificación de prestadores. La contratación y la gestión real de citas todavía no están conectadas; las pantallas de Buscar y Mis citas indican ese estado y conservan la navegación.

La verificación se centra en la PWA. Para ejecutar en un teléfono, configura `EXPO_PUBLIC_API_URL` con una dirección accesible desde ese teléfono, agrega los orígenes web necesarios en el servidor y realiza una compilación/prueba nativa. No se generaron binarios Android ni iOS.

La instalación compatible de `react-native-svg` reportó 17 avisos de dependencias (5 altos, 6 moderados y 6 bajos); la API conserva los 4 avisos asociados a la cadena de herramientas de Prisma de la revisión anterior. Se corrigió la dependencia vulnerable `body-parser` del servidor. No se aplicaron cambios forzados que degradaran Expo a otra versión mayor. Estos avisos deben revisarse antes de publicar en producción.

## Comprobar el código

```powershell
npx tsc --noEmit
npx expo lint
node --test scripts/post-auth.test.cjs
npx expo export --platform web --output-dir dist
```

Referencias: [diseño de Figma](https://www.figma.com/design/ecRLAueXHoeoTHDrjhHgiW), [Clerk para Expo](https://clerk.com/docs/expo/getting-started/quickstart), [Expo SDK 57](https://docs.expo.dev/versions/v57.0.0/).

Se comprobó la conexión real de Cloudinary y una carga privada con una imagen sintética, eliminada después de la prueba. No se usaron documentos personales. Esta comprobación del almacenamiento no sustituye probar el registro completo con tu cuenta y correo real. El envío final sigue requiriendo las URL de términos y privacidad tanto en el backend como en la app.
