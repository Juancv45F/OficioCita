import { ScrollViewStyleReset, useServerDocumentContext } from "expo-router/html";
import React from "react";
import { color, webGlobalCss } from "@/constants/theme";

export default function Root({ children }: { children: React.ReactNode }) {
  // SDK 58: estilos de react-native-web, CSS y scripts llegan por este contexto;
  // si no se renderizan, la página sale sin estilos ni JS.
  const { bodyAttributes, bodyNodes, htmlAttributes, headNodes } =
    useServerDocumentContext();
  return (
    <html lang="es" {...htmlAttributes}>
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, shrink-to-fit=no"
        />

        {/* --- ESTA ES LA LÍNEA QUE LE FALTA AL NAVEGADOR --- */}
        <link rel="manifest" href="/manifest.json" />

        {/* Color de la barra superior en móviles (usando tu naranja) */}
        <meta name="theme-color" content={color.brand} />

        <script dangerouslySetInnerHTML={{ __html: registerServiceWorker }} />
        <ScrollViewStyleReset />
        <style dangerouslySetInnerHTML={{ __html: webGlobalCss }} />
        {headNodes}
      </head>
      <body {...bodyAttributes}>
        {children}
        {bodyNodes}
      </body>
    </html>
  );
}

// Registra el SW y le pasa los recursos ya descargados para que la app abra sin red
const registerServiceWorker = `
if ("serviceWorker" in navigator) {
  window.addEventListener("load", function () {
    navigator.serviceWorker.register("/service-worker.js").then(function () {
      return navigator.serviceWorker.ready;
    }).then(function (reg) {
      var urls = [location.href].concat(performance.getEntriesByType("resource").map(function (e) { return e.name; }));
      reg.active && reg.active.postMessage({ type: "precache", urls: urls });
    }).catch(function () {});
  });
}
`;
