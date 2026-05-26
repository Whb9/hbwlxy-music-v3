// src/lib/data.ts
import fs from 'fs';
import path from 'path';
import type { SiteData } from '@/types';

const DATA_FILE = path.join(process.cwd(), 'data', 'site.json');

export function readSiteData(): SiteData {
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(raw) as SiteData;
  } catch {
    throw new Error('无法读取数据文件 data/site.json');
  }
}

export function writeSiteData(data: SiteData): void {
  const json = JSON.stringify(data, null, 2);
  fs.writeFileSync(DATA_FILE, json, 'utf-8');
}
