import fs from 'fs';
import path from 'path';
import type { SiteData } from '@/types';
import type { SiteDataStore, FileStore } from './types';

// ─── Local site data (dev) ──────────────────────────────────

const DATA_FILE = path.join(process.cwd(), 'data', 'site.json');

export class LocalSiteDataStore implements SiteDataStore {
  async read(): Promise<SiteData> {
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(raw) as SiteData;
  }

  async write(data: SiteData): Promise<void> {
    const json = JSON.stringify(data, null, 2);
    fs.writeFileSync(DATA_FILE, json, 'utf-8');
  }
}

// ─── Local file upload (dev) ────────────────────────────────

const UPLOAD_DIR = path.join(process.cwd(), 'public', 'uploads');

export class LocalFileStore implements FileStore {
  constructor() {
    if (!fs.existsSync(UPLOAD_DIR)) {
      fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    }
  }

  async save(sourcePath: string, fileName: string): Promise<string> {
    const destPath = path.join(UPLOAD_DIR, fileName);
    fs.copyFileSync(sourcePath, destPath);
    return `/uploads/${fileName}`;
  }

  async delete(url: string): Promise<void> {
    const filePath = path.join(process.cwd(), 'public', url);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }
}
