import { ScrollViewStyleReset } from 'expo-router/html';
import { type PropsWithChildren } from 'react';

/**
 * Root HTML untuk static web export Expo Router (Expo SDK 57 / Expo Router v4).
 * Berkas ini berjalan di Node.js saat static export, mengonfigurasi elemen <head> dan <body>
 * untuk dist/index.html.
 */
export default function Root({ children }: PropsWithChildren) {
  return (
    <html lang="id">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, shrink-to-fit=no, viewport-fit=cover, interactive-widget=resizes-content"
        />
        <title>LANJUT</title>

        {/* PWA Manifest */}
        <link rel="manifest" href="/manifest.webmanifest" />

        {/* PWA & iOS Safari meta tags */}
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="LANJUT" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />

        {/* Reset gaya React Native Web + aturan fokus keyboard, scroll-margin, & reduced-motion */}
        <ScrollViewStyleReset />
        <style
          id="lanjut-a11y-css"
          dangerouslySetInnerHTML={{
            __html: `
              button:focus:not(:focus-visible),
              [role]:focus:not(:focus-visible),
              a:focus:not(:focus-visible),
              #konten-utama:focus:not(:focus-visible) {
                outline-width: 0 !important;
              }
              button:focus-visible,
              [role]:focus-visible,
              a:focus-visible,
              input:focus-visible,
              textarea:focus-visible,
              #konten-utama:focus-visible {
                outline: 2px solid var(--lanjut-fokus, currentColor) !important;
                outline-offset: 2px;
              }
              main :is(a, button, input, textarea, [tabindex], h1, h2, h3) {
                scroll-margin-top: 76px;
                scroll-margin-bottom: 88px;
              }
              @media (prefers-reduced-motion: reduce) {
                *, *::before, *::after {
                  animation-duration: 0.01ms !important;
                  animation-iteration-count: 1 !important;
                  transition-duration: 0.01ms !important;
                  scroll-behavior: auto !important;
                }
              }
            `,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
