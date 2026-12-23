import { PHASE_DEVELOPMENT_SERVER } from 'next/constants.js'

export default function createConfig(phase) {
  const config = { output: 'standalone', agentRules: false }
  if (phase !== PHASE_DEVELOPMENT_SERVER) return config

  const backendOrigin = (process.env.MOIM_DEV_BACKEND_ORIGIN || 'http://127.0.0.1:3000').replace(/\/+$/, '')
  const assetBaseUrl = (process.env.NEXT_PUBLIC_ASSET_BASE_URL || '').replace(/\/+$/, '')

  return {
    ...config,
    skipTrailingSlashRedirect: true,
    experimental: { agentUpgrade: false },
    async rewrites() {
      const rules = [
        { source: '/api/:path*', destination: `${backendOrigin}/api/:path*` },
        { source: '/socket.io/', destination: `${backendOrigin}/socket.io/` },
      ]
      if (/^https?:\/\//i.test(assetBaseUrl)) {
        rules.push({ source: '/__game-assets/:path*', destination: `${assetBaseUrl}/:path*` })
      }
      return rules
    },
  }
}
