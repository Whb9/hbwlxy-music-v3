// Client-side data layer — replaces server-side fs-based data.ts
// Reads from localStorage (admin edits), falls back to build-time JSON

import type { SiteData } from '@/types';
import siteJson from '@/data/site.json';

const STORAGE_KEY = 'hbwlxy_site_data';
const defaultData: SiteData = siteJson as SiteData;

export function getBuildTimeData(): SiteData {
  return defaultData;
}

export function readSiteData(): SiteData {
  if (typeof window === 'undefined') {
    return defaultData;
  }
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored) as SiteData;
    }
  } catch {
    // localStorage unavailable or corrupt
  }
  return defaultData;
}

export function writeSiteData(data: SiteData): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // quota exceeded or unavailable
  }
}

export function resetToDefault(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
