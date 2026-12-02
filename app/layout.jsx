import Script from 'next/script';
import { withBase } from '../lib/links';
import './skip-link.css';

export const metadata = {
  title: 'Human-Augmented Analytics Group | Georgia Tech',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Archivo:wght@600;700;800&family=IBM+Plex+Mono:wght@500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        {children}
        <Script src={withBase('/embed-resize.js')} strategy="afterInteractive" />
      </body>
    </html>
  );
}
