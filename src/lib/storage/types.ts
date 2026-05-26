import type { SiteData } from '@/types';

export interface SiteDataStore {
  read(): Promise<SiteData>;
  write(data: SiteData): Promise<void>;
}

export interface FileStore {
  /** Save a file from a temp path, returns the public URL */
  save(sourcePath: string, fileName: string): Promise<string>;
  /** Delete a file by its public URL */
  delete(url: string): Promise<void>;
}
