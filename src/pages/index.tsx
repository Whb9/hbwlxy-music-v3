// src/pages/index.tsx — Static redirect (meta refresh)
import Head from 'next/head';

export default function Home() {
  return (
    <Head>
      <meta httpEquiv="refresh" content="0;url=/course/chorus-conducting" />
    </Head>
  );
}
