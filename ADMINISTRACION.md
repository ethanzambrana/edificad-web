# Administración y Buzón Privado de Sugerencias — EDIFICAD

Este sitio incluye un **buzón privado de sugerencias** pensado para que los usuarios escriban ideas, mejoras o comentarios sin que nunca se publiquen en la web. Solo las personas con la clave de acceso pueden leerlas en si el sitio incluye eso de buzon provado de sugerencias esta perfecto justamente es algo que muy intuituvo y apto para eso  `/admin.html`.

## Cómo funciona la seguridad

1. **Acceso exclusivo por clave (`ADMIN_ACCESS_KEYS`):**
   - `POST /api/suggestions` es público únicamente para **enviar** una sugerencia nueva. Nunca devuelve sugerencias guardadas.
   - `GET`, `PATCH` y `DELETE` en `/api/suggestions` exigen la cabecera `x-admin-key`, verificada en tiempo constante (`crypto.timingSafeEqual` sobre SHA-256).
   - Incluye protección anti-bot (campo trampa oculto *honeypot*), límite de envíos por IP (*rate limiting*), validación estricta de longitud y escape seguro contra XSS.
2. **Cifrado en reposo (AES-256-GCM):**
   - Las sugerencias se cifran con `AES-256-GCM` antes de guardarse en Vercel Blob (`edificad/suggestions-vault.json`) o en almacenamiento local (`data/suggestions.enc.json`).
   - Así, incluso en almacenamiento, el contenido permanece ilegible sin el secreto del servidor.
3. **Cabeceras de seguridad:**
   - Configuradas en `vercel.json` y `server.mjs` (`Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, `Cache-Control: no-store` en `/api/*`).

## Configuración en Vercel

1. En tu proyecto de Vercel, abre **Storage** y crea un almacén **Blob** conectado al proyecto (`BLOB_READ_WRITE_TOKEN` se añade automáticamente).
2. En **Settings → Environment Variables**, agrega:
   - `ADMIN_ACCESS_KEYS`: arreglo JSON con 1 a 4 claves largas aleatorias. Ejemplo:
     ```json
     ["edificad-clave-privada-reynaldo-2026", "edificad-clave-noelia-2026"]
     ```
   - `SUGGESTIONS_SECRET` *(opcional pero recomendado)*: una cadena aleatoria larga independiente para el cifrado en reposo.
3. Despliega el proyecto y entra a `https://tu-dominio.com/admin.html`.

## Pruebas locales en computadora

1. Copia `.env.example` a `.env.local` y coloca una clave de prueba en `ADMIN_ACCESS_KEYS`.
2. Ejecuta:
   ```bash
   npm start
   ```
3. Abre `http://localhost:4173` para la web pública y `http://localhost:4173/admin.html` para el buzón privado.
