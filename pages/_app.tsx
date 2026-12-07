// Import global styles using a relative path since the project does not define an `@` alias
import '../styles/globals.css';
import type { AppProps } from 'next/app';

/**
 * Custom App component for Next.js with TypeScript support. It simply
 * forwards props to the page component and applies global styles.
 */
export default function App({ Component, pageProps }: AppProps) {
  return <Component {...pageProps} />;
}