import type { SiteData } from '@/types';
import type { SiteDataStore } from './types';

const KV_KEY = 'site.json';

function getEnv(name: string): string {
  const val = process.env[name];
  if (!val) throw new Error(`缺少环境变量: ${name}`);
  return val;
}

function kvUrl(): string {
  const endpoint = getEnv('KV_ENDPOINT').replace(/\/$/, '');
  const ns = getEnv('KV_NAMESPACE');
  return `${endpoint}/api/v1/namespaces/${ns}/keys/${KV_KEY}`;
}

async function kvGet(): Promise<string | null> {
  const res = await fetch(kvUrl(), {
    headers: { Authorization: `Bearer ${getEnv('KV_API_KEY')}` },
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`KV GET 失败: ${res.status}`);
  const body = await res.json();
  return body.value ?? null;
}

async function kvPut(value: string): Promise<void> {
  const res = await fetch(kvUrl(), {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${getEnv('KV_API_KEY')}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ value }),
  });
  if (!res.ok) throw new Error(`KV PUT 失败: ${res.status}`);
}

// ─── Bundle fallback ───────────────────────────────────────

function readBundled(): SiteData {
  const fs = require('fs');
  const path = require('path');
  const raw = fs.readFileSync(
    path.join(process.cwd(), 'data', 'site.json'),
    'utf-8',
  );
  return JSON.parse(raw) as SiteData;
}

// ─── KVSiteDataStore ───────────────────────────────────────

export class KVSiteDataStore implements SiteDataStore {
  private cache: SiteData | null = null;

  async read(): Promise<SiteData> {
    if (this.cache) return this.cache;
    try {
      const raw = await kvGet();
      if (raw) {
        const data = JSON.parse(raw) as SiteData;
        this.cache = data;
        return data;
      }
    } catch {
      // KV unavailable, fall through to bundled
    }
    this.cache = readBundled();
    return this.cache!;
  }

  async write(data: SiteData): Promise<void> {
    await kvPut(JSON.stringify(data));
    this.cache = data;
  }
}
