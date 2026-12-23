import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { once } from 'node:events'
import { cp, readdir } from 'node:fs/promises'
import { createServer } from 'node:net'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { setTimeout } from 'node:timers/promises'

const hostname = '127.0.0.1'
// The image already contains the final standalone tree and static chunks.
const runtime = process.argv.includes('--runtime')
const buildDir = fileURLToPath(new URL('../.next/', import.meta.url))
const standaloneDir = runtime ? process.cwd() : join(buildDir, 'standalone')

async function getAvailablePort() {
  const reservation = createServer().listen(0, hostname)
  await once(reservation, 'listening')
  const { port } = reservation.address()
  await new Promise((resolve, reject) => {
    reservation.close((error) => error ? reject(error) : resolve())
  })
  return port
}

async function waitForServer(server, url) {
  const deadline = Date.now() + 30_000
  while (Date.now() < deadline && server.exitCode === null) {
    try {
      return await fetch(url, { signal: AbortSignal.timeout(1_000), redirect: 'manual' })
    } catch {
      await setTimeout(250)
    }
  }
  throw new Error('The standalone server did not answer on loopback.')
}

const standaloneFiles = await readdir(standaloneDir)
assert.ok(
  !standaloneFiles.some((filename) => /^\.env(?:\.|$)|\.env$/i.test(filename)),
  'Run the smoke test against a build created without environment files.',
)
if (!runtime) {
  await cp(join(buildDir, 'static'), join(standaloneDir, '.next', 'static'), { recursive: true })
}

const port = await getAvailablePort()
const origin = 'http://' + hostname + ':' + port
const server = spawn(process.execPath, ['server.js'], {
  cwd: standaloneDir,
  env: { NODE_ENV: 'production', HOSTNAME: hostname, PORT: String(port), NEXT_TELEMETRY_DISABLED: '1' },
  stdio: 'inherit',
  windowsHide: true,
})
const closed = once(server, 'close')
await once(server, 'spawn')

function request(path) {
  return fetch(origin + path, { redirect: 'manual', signal: AbortSignal.timeout(5_000) })
}

try {
  const homeResponse = await waitForServer(server, origin)
  assert.equal(homeResponse.status, 200, '/')
  const home = await homeResponse.text()
  assert.match(home, /<html lang="ko"/)
  assert.match(home, /<section[^>]+data-moim-home="true"/)
  assert.match(home, /<title>[^<]+<\/title>/)

  for (const asset of [
    home.match(/<script[^>]+src="(\/_next\/static\/[^"]+)"/)?.[1],
    home.match(/href="(\/_next\/static\/[^"]+\.css)"/)?.[1],
  ]) {
    assert.ok(asset, 'Home HTML references the Next.js script and stylesheet.')
    const result = await request(asset)
    assert.equal(result.status, 200, asset)
    await result.body?.cancel()
  }

  for (const path of ['/terms', '/privacy']) {
    const response = await request(path)
    assert.equal(response.status, 200, path)
    assert.match(await response.text(), /<h1\b/, path)
  }

  const slug = randomUUID()
  const privatePaths = [
    '/login', '/auth/callback', '/signup', '/calendars', '/calendars/new',
    '/c/' + slug, '/c/' + slug + '/join',
  ]
  for (const path of privatePaths) {
    const response = await request(path)
    assert.equal(response.status, 200, path)
    const cacheControl = response.headers.get('cache-control') ?? ''
    assert.match(cacheControl, /\bprivate\b/, path)
    assert.match(cacheControl, /\bno-store\b/, path)
    assert.match(await response.text(), /<meta name="robots" content="noindex, nofollow"/, path)
  }

  for (const segment of [slug, encodeURIComponent(slug + '% /한글')]) {
    const response = await request('/calendar/' + segment)
    assert.equal(response.status, 307)
    assert.equal(response.headers.get('location'), '/c/' + segment + '/join')
    await response.body?.cancel()
  }

  const missing = await request('/missing-smoke-' + slug)
  assert.equal(missing.status, 404)
  await missing.body?.cancel()
  console.log('Standalone smoke test passed for all 11 routes, static assets, redirects, and cache headers.')
} finally {
  server.kill()
  await closed
}
