import { Html, Head, Main, NextScript } from 'next/document';

export default function Document() {
  return (
    <Html lang="pt-BR" className="dark">
      <Head>
        <meta charSet="utf-8" />
        <link rel="icon" href="/favicon.ico" />
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#09090b" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="Medley Assist" />
        <link rel="apple-touch-icon" href="/icons/icon-192.png" />
      </Head>
      <body className="bg-zinc-950 text-zinc-100 antialiased">
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
