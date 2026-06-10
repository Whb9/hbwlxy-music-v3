// src/pages/admin/index.tsx — Client-side only admin page
import Head from 'next/head';
import { useState, useEffect } from 'react';
import AdminLogin from '@/components/admin/AdminLogin';
import AdminDashboard from '@/components/admin/AdminDashboard';
import { isLoggedIn } from '@/lib/auth';
import { readSiteData } from '@/lib/client-data';
import type { SiteData } from '@/types';
import siteJson from '@/data/site.json';

export default function AdminPage() {
  const [authenticated, setAuthenticated] = useState(false);
  const [data, setData] = useState<SiteData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check auth on mount
    if (isLoggedIn()) {
      setAuthenticated(true);
      setData(readSiteData());
    }
    setLoading(false);
  }, []);

  const handleLogin = () => {
    setAuthenticated(true);
    setData(readSiteData());
  };

  const handleLogout = () => {
    setAuthenticated(false);
    setData(null);
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f0f2f5' }}>
        <span style={{ color: '#888' }}>加载中...</span>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>后台管理 - 湖北文理学院 音乐与舞蹈学院</title>
        <meta name="robots" content="noindex,nofollow" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      {authenticated && data ? (
        <AdminDashboard initialData={data} onLogout={handleLogout} />
      ) : (
        <AdminLogin onLogin={handleLogin} />
      )}
    </>
  );
}
