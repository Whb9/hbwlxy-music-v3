// src/pages/index.tsx — Static redirect with body fallback
import Head from 'next/head';

export default function Home() {
  return (
    <>
      <Head>
        <meta httpEquiv="refresh" content="0;url=/course/chorus-conducting/" />
      </Head>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        background: '#f5f5f5',
        fontFamily: 'sans-serif',
      }}>
        <div style={{ textAlign: 'center' }}>
          <p style={{ fontSize: '16px', color: '#555', marginBottom: '16px' }}>
            正在跳转到课程页面...
          </p>
          <a
            href="/course/chorus-conducting/"
            style={{
              display: 'inline-block',
              background: '#008c8c',
              color: '#fff',
              padding: '10px 32px',
              borderRadius: '4px',
              textDecoration: 'none',
              fontSize: '15px',
            }}
          >
            如果没有自动跳转，请点击这里
          </a>
        </div>
      </div>
    </>
  );
}
