import { Html, Head, Main, NextScript } from 'next/document';

export default function Document() {
  return (
    <Html lang="en">
      <Head />
      <body className="font-sans bg-[var(--background)] text-[var(--text-primary)] antialiased selection:bg-[var(--accent-light)] selection:text-[var(--accent-dark)]">
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}