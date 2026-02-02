'use server';

export interface PackageResult {
  name: string;
  version: string;
  description: string | null;
  lastUpdated: string;
  daysSinceUpdate: number;
  weeklyDownloads: number;
  license: string | null;
  dependencies: number;
  hasTypes: boolean;
  maintenance: 'healthy' | 'warning' | 'danger' | 'unknown';
  downloadTrend: 'healthy' | 'warning' | 'danger';
  pulseScore: number;
  repository: string | null;
  homepage: string | null;
  breakdown: {
    updateScore: number;
    downloadScore: number;
    ecosystemScore: number;
  };
}

interface NpmPackageInfo {
  name: string;
  version: string;
  description?: string;
  license?: string;
  time?: {
    modified?: string;
    created?: string;
    [version: string]: string | undefined;
  };
  repository?: {
    type?: string;
    url?: string;
  };
  homepage?: string;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  types?: string;
  typings?: string;
  versions?: Record<string, NpmPackageInfo>;
  'dist-tags'?: { latest?: string };
}

interface NpmDownloads {
  downloads: number;
  start: string;
  end: string;
  package: string;
}

export async function analyzePackage(packageName: string): Promise<PackageResult> {
  // Fetch package info from npm registry
  const registryResponse = await fetch(
    `https://registry.npmjs.org/${encodeURIComponent(packageName)}`,
    { next: { revalidate: 300 } } // Cache for 5 minutes
  );

  if (!registryResponse.ok) {
    if (registryResponse.status === 404) {
      throw new Error(`Package "${packageName}" not found`);
    }
    throw new Error('Failed to fetch package info');
  }

  const packageInfo: NpmPackageInfo = await registryResponse.json();
  const latestVersion = packageInfo['dist-tags']?.latest || packageInfo.version;
  
  // Get version-specific info
  const versionInfo = packageInfo.versions?.[latestVersion] || packageInfo;

  // Fetch download stats
  const downloadsResponse = await fetch(
    `https://api.npmjs.org/downloads/point/last-week/${encodeURIComponent(packageName)}`,
    { next: { revalidate: 300 } }
  );
  
  let weeklyDownloads = 0;
  if (downloadsResponse.ok) {
    const downloadsData: NpmDownloads = await downloadsResponse.json();
    weeklyDownloads = downloadsData.downloads || 0;
  }

  // Fetch download trend (compare last week to previous week)
  const lastMonthResponse = await fetch(
    `https://api.npmjs.org/downloads/range/last-month/${encodeURIComponent(packageName)}`,
    { next: { revalidate: 300 } }
  );
  
  let downloadTrend: 'healthy' | 'warning' | 'danger' = 'healthy';
  if (lastMonthResponse.ok) {
    const monthData = await lastMonthResponse.json() as { downloads: { downloads: number; day: string }[] };
    const days = monthData.downloads || [];
    if (days.length >= 14) {
      const recent = days.slice(-7).reduce((sum, d) => sum + d.downloads, 0);
      const previous = days.slice(-14, -7).reduce((sum, d) => sum + d.downloads, 0);
      if (previous > 0) {
        const ratio = recent / previous;
        if (ratio < 0.7) downloadTrend = 'danger';
        else if (ratio < 0.9) downloadTrend = 'warning';
      }
    }
  }

  // Calculate days since last update
  const lastModified = packageInfo.time?.modified || packageInfo.time?.[latestVersion];
  const lastUpdatedDate = lastModified ? new Date(lastModified) : new Date();
  const daysSinceUpdate = Math.floor(
    (Date.now() - lastUpdatedDate.getTime()) / (1000 * 60 * 60 * 24)
  );

  // Determine maintenance status
  let maintenance: 'healthy' | 'warning' | 'danger' | 'unknown' = 'unknown';
  if (daysSinceUpdate < 90) maintenance = 'healthy';
  else if (daysSinceUpdate < 365) maintenance = 'warning';
  else maintenance = 'danger';

  // Check for TypeScript
  const hasTypes = !!(
    versionInfo.types ||
    versionInfo.typings ||
    (versionInfo.devDependencies && '@types/' + packageName in (versionInfo.devDependencies || {}))
  );

  // Count dependencies
  const dependencies = Object.keys(versionInfo.dependencies || {}).length;

  // Parse repository URL
  let repository: string | null = null;
  if (versionInfo.repository?.url) {
    repository = versionInfo.repository.url
      .replace(/^git\+/, '')
      .replace(/\.git$/, '')
      .replace(/^git:\/\//, 'https://');
  }

  // Calculate Pulse Score (0-100)
  const breakdown = {
    updateScore: 0,
    downloadScore: 0,
    ecosystemScore: 0,
  };

  // Update Score (0-40 points)
  if (daysSinceUpdate < 30) breakdown.updateScore = 40;
  else if (daysSinceUpdate < 90) breakdown.updateScore = 35;
  else if (daysSinceUpdate < 180) breakdown.updateScore = 25;
  else if (daysSinceUpdate < 365) breakdown.updateScore = 15;
  else if (daysSinceUpdate < 730) breakdown.updateScore = 5;
  else breakdown.updateScore = 0;

  // Download Score (0-30 points)
  if (weeklyDownloads > 1000000) breakdown.downloadScore = 30;
  else if (weeklyDownloads > 100000) breakdown.downloadScore = 25;
  else if (weeklyDownloads > 10000) breakdown.downloadScore = 20;
  else if (weeklyDownloads > 1000) breakdown.downloadScore = 15;
  else if (weeklyDownloads > 100) breakdown.downloadScore = 10;
  else breakdown.downloadScore = 5;

  // Ecosystem Score (0-30 points)
  if (downloadTrend === 'healthy') breakdown.ecosystemScore += 10;
  else if (downloadTrend === 'warning') breakdown.ecosystemScore += 5;
  
  if (versionInfo.license) breakdown.ecosystemScore += 8;
  if (hasTypes) breakdown.ecosystemScore += 7;
  if (repository) breakdown.ecosystemScore += 5;

  const pulseScore = breakdown.updateScore + breakdown.downloadScore + breakdown.ecosystemScore;

  return {
    name: packageInfo.name,
    version: latestVersion,
    description: versionInfo.description || null,
    lastUpdated: lastUpdatedDate.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }),
    daysSinceUpdate,
    weeklyDownloads,
    license: versionInfo.license || null,
    dependencies,
    hasTypes,
    maintenance,
    downloadTrend,
    pulseScore,
    repository,
    homepage: versionInfo.homepage || null,
    breakdown,
  };
}
