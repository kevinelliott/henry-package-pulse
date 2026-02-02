'use client';

import { useState } from 'react';
import { PackageResult, analyzePackage } from './actions';

export default function Home() {
  const [packageName, setPackageName] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PackageResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!packageName.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const data = await analyzePackage(packageName.trim());
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to analyze package');
    } finally {
      setLoading(false);
    }
  };

  const getPulseColor = (score: number) => {
    if (score >= 80) return 'text-green-500';
    if (score >= 60) return 'text-yellow-500';
    if (score >= 40) return 'text-orange-500';
    return 'text-red-500';
  };

  const getPulseLabel = (score: number) => {
    if (score >= 80) return '💚 Healthy';
    if (score >= 60) return '💛 Okay';
    if (score >= 40) return '🧡 Aging';
    return '❤️ Abandonware';
  };

  const getStatusBadge = (status: string) => {
    const badges: Record<string, { color: string; label: string }> = {
      healthy: { color: 'bg-green-500', label: '✓ Healthy' },
      warning: { color: 'bg-yellow-500', label: '⚠ Warning' },
      danger: { color: 'bg-red-500', label: '✗ Danger' },
      unknown: { color: 'bg-gray-500', label: '? Unknown' },
    };
    return badges[status] || badges.unknown;
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="container mx-auto px-4 py-16 max-w-3xl">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-600">
            📦 Package Pulse
          </h1>
          <p className="text-slate-400 text-lg">
            Is this npm dependency alive or abandonware?
          </p>
        </div>

        {/* Search Form */}
        <form onSubmit={handleSubmit} className="mb-8">
          <div className="flex gap-2">
            <input
              type="text"
              value={packageName}
              onChange={(e) => setPackageName(e.target.value)}
              placeholder="Enter package name (e.g., lodash, express)"
              className="flex-1 px-4 py-3 rounded-lg bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !packageName.trim()}
              className="px-6 py-3 bg-purple-600 hover:bg-purple-700 disabled:bg-slate-700 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-colors"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Checking...
                </span>
              ) : (
                'Check Pulse'
              )}
            </button>
          </div>
        </form>

        {/* Error */}
        {error && (
          <div className="bg-red-500/20 border border-red-500 text-red-300 px-4 py-3 rounded-lg mb-8">
            {error}
          </div>
        )}

        {/* Result */}
        {result && (
          <div className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-xl p-6 space-y-6">
            {/* Package Name & Score */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-white">{result.name}</h2>
                <p className="text-slate-400">{result.description || 'No description'}</p>
              </div>
              <div className="text-right">
                <div className={`text-5xl font-bold ${getPulseColor(result.pulseScore)}`}>
                  {result.pulseScore}
                </div>
                <div className={`text-sm ${getPulseColor(result.pulseScore)}`}>
                  {getPulseLabel(result.pulseScore)}
                </div>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-slate-900/50 rounded-lg p-4">
                <div className="text-slate-400 text-sm">Version</div>
                <div className="text-white font-semibold">{result.version}</div>
              </div>
              <div className="bg-slate-900/50 rounded-lg p-4">
                <div className="text-slate-400 text-sm">Weekly Downloads</div>
                <div className="text-white font-semibold">{result.weeklyDownloads.toLocaleString()}</div>
              </div>
              <div className="bg-slate-900/50 rounded-lg p-4">
                <div className="text-slate-400 text-sm">Last Updated</div>
                <div className="text-white font-semibold">{result.lastUpdated}</div>
              </div>
              <div className="bg-slate-900/50 rounded-lg p-4">
                <div className="text-slate-400 text-sm">Days Since Update</div>
                <div className={`font-semibold ${result.daysSinceUpdate > 365 ? 'text-red-400' : result.daysSinceUpdate > 180 ? 'text-yellow-400' : 'text-green-400'}`}>
                  {result.daysSinceUpdate}
                </div>
              </div>
            </div>

            {/* Health Indicators */}
            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-white">Health Indicators</h3>
              
              <div className="grid gap-3">
                {/* Maintenance */}
                <div className="flex items-center justify-between bg-slate-900/50 rounded-lg p-3">
                  <span className="text-slate-300">🔧 Maintenance</span>
                  <span className={`px-3 py-1 rounded-full text-sm ${getStatusBadge(result.maintenance).color} text-white`}>
                    {getStatusBadge(result.maintenance).label}
                  </span>
                </div>

                {/* Downloads Trend */}
                <div className="flex items-center justify-between bg-slate-900/50 rounded-lg p-3">
                  <span className="text-slate-300">📈 Download Trend</span>
                  <span className={`px-3 py-1 rounded-full text-sm ${getStatusBadge(result.downloadTrend).color} text-white`}>
                    {result.downloadTrend === 'healthy' ? '✓ Growing/Stable' : result.downloadTrend === 'warning' ? '⚠ Declining' : '✗ Dropping'}
                  </span>
                </div>

                {/* Dependencies */}
                <div className="flex items-center justify-between bg-slate-900/50 rounded-lg p-3">
                  <span className="text-slate-300">📦 Dependencies</span>
                  <span className="text-slate-400">{result.dependencies} direct deps</span>
                </div>

                {/* License */}
                <div className="flex items-center justify-between bg-slate-900/50 rounded-lg p-3">
                  <span className="text-slate-300">📜 License</span>
                  <span className={`${result.license ? 'text-green-400' : 'text-red-400'}`}>
                    {result.license || 'None specified'}
                  </span>
                </div>

                {/* TypeScript */}
                <div className="flex items-center justify-between bg-slate-900/50 rounded-lg p-3">
                  <span className="text-slate-300">🔷 TypeScript</span>
                  <span className={result.hasTypes ? 'text-green-400' : 'text-slate-500'}>
                    {result.hasTypes ? '✓ Included' : '✗ Not included'}
                  </span>
                </div>
              </div>
            </div>

            {/* Score Breakdown */}
            <div className="border-t border-slate-700 pt-4">
              <details className="group">
                <summary className="text-slate-400 cursor-pointer hover:text-slate-300 transition-colors">
                  📊 Score Breakdown
                </summary>
                <div className="mt-3 text-sm text-slate-400 space-y-1">
                  <p>• Update frequency: {result.breakdown.updateScore}/40 pts</p>
                  <p>• Download health: {result.breakdown.downloadScore}/30 pts</p>
                  <p>• Ecosystem signals: {result.breakdown.ecosystemScore}/30 pts</p>
                </div>
              </details>
            </div>

            {/* Links */}
            <div className="flex gap-3 pt-2">
              <a
                href={`https://www.npmjs.com/package/${result.name}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-purple-400 hover:text-purple-300 transition-colors"
              >
                npm →
              </a>
              {result.repository && (
                <a
                  href={result.repository}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-purple-400 hover:text-purple-300 transition-colors"
                >
                  GitHub →
                </a>
              )}
              {result.homepage && (
                <a
                  href={result.homepage}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-purple-400 hover:text-purple-300 transition-colors"
                >
                  Homepage →
                </a>
              )}
            </div>
          </div>
        )}

        {/* Footer */}
        <footer className="text-center mt-16 text-slate-500 text-sm">
          <p>Built by <a href="https://github.com/kevinelliott/henry-package-pulse" className="text-purple-400 hover:underline">Henry 🗿</a></p>
          <p className="mt-1">Data from npm registry & npms.io</p>
        </footer>
      </div>
    </main>
  );
}
