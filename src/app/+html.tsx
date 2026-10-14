import { ScrollViewStyleReset } from 'expo-router/html';
import React from 'react';

export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
        
        {/* --- ESTA ES LA LÍNEA QUE LE FALTA AL NAVEGADOR --- */}
        <link rel="manifest" href="/manifest.json" />
        
        {/* Color de la barra superior en móviles (usando tu naranja) */}
        <meta name="theme-color" content="#FFA600" />
        
        <ScrollViewStyleReset />
      </head>
      <body>{children}</body>
    </html>
  );
}