import type { SiteData } from '@/types';
import type { SiteDataStore } from './storage/types';
import { LocalSiteDataStore } from './storage/local';

let _store: SiteDataStore | null = null;

function getStore(): SiteDataStore {
  if (!_store) {
    if (process.env.STORAGE_BACKEND === 'kv') {
      const { KVSiteDataStore } = require('./storage/kv');
      _store = new KVSiteDataStore();
    } else {
      _store = new LocalSiteDataStore();
    }
  }
  return _store!;
}

export async function readSiteData(): Promise<SiteData> {
  return getStore().read();
}

export async function writeSiteData(data: SiteData): Promise<void> {
  return getStore().write(data);
}
