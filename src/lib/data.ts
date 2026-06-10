// Re-export from client-data layer
// In static export mode, all data access goes through client-data.ts
// which uses localStorage (runtime) or build-time JSON import (SSG)
export { readSiteData, writeSiteData, getBuildTimeData } from './client-data';
