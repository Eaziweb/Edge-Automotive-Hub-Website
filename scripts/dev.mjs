import { spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const root = process.cwd()

function readEnvFile(file) {
  const output = {}
  const full = path.join(root, file)
  if (!fs.existsSync(full)) return output
  for (const line of fs.readFileSync(full, 'utf8').split('\n')) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/)
    if (!match) continue
    output[match[1]] = match[2].replace(/^["']|["']$/g, '')
  }
  return output
}

const fileEnv = {
  ...readEnvFile('.env'),
  ...readEnvFile('.env.local'),
  ...readEnvFile('.env.development.local'),
}

// Local previews without a configured secret would fail to start auth.
// Generate one once and keep it in the gitignored .data folder; real
// deployments must set BETTER_AUTH_SECRET explicitly.
if (!process.env.BETTER_AUTH_SECRET && !fileEnv.BETTER_AUTH_SECRET) {
  const secretFile = path.join(root, '.data', 'dev-secret')
  fs.mkdirSync(path.dirname(secretFile), { recursive: true })
  if (!fs.existsSync(secretFile)) {
    const { randomBytes } = await import('node:crypto')
    fs.writeFileSync(secretFile, randomBytes(48).toString('base64'), { mode: 0o600 })
    console.log('[edge] Generated a local development auth secret in .data/dev-secret')
  }
  process.env.BETTER_AUTH_SECRET = fs.readFileSync(secretFile, 'utf8').trim()
}

const configuredUri = process.env.MONGODB_URI || fileEnv.MONGODB_URI || ''
const wantsLocalMongo =
  !configuredUri || /mongodb:\/\/(127\.0\.0\.1|localhost)/.test(configuredUri)
const localPort = (() => {
  try {
    return Number(new URL(configuredUri).port || 27017)
  } catch {
    return 27017
  }
})()

let mongod = null
let stopping = false

async function startLocalMongo() {
  const dataDir = path.join(root, '.data')
  const dbPath = path.join(dataDir, 'mongo')
  fs.mkdirSync(dbPath, { recursive: true })
  process.env.MONGOMS_DOWNLOAD_DIR = path.join(dataDir, 'mongo-binaries')
  process.env.MONGOMS_DISABLE_POSTINSTALL = '1'

  const { MongoClient } = await import('mongodb')
  const probe = new MongoClient(`mongodb://127.0.0.1:${localPort}`, {
    serverSelectionTimeoutMS: 700,
    connectTimeoutMS: 700,
  })
  try {
    await probe.connect()
    await probe.db('admin').command({ ping: 1 })
    await probe.close()
    console.log(`[edge] Reusing MongoDB already listening on port ${localPort}`)
    return
  } catch {
    await probe.close().catch(() => {})
  }

  const { MongoMemoryServer } = await import('mongodb-memory-server')
  mongod = await MongoMemoryServer.create({
    instance: {
      port: localPort,
      dbPath,
      storageEngine: 'wiredTiger',
      ip: '127.0.0.1',
    },
  })
  console.log(`[edge] Local MongoDB ready on port ${localPort} (data in .data/mongo)`)
}

async function main() {
  if (wantsLocalMongo) {
    try {
      await startLocalMongo()
    } catch (error) {
      console.error('[edge] Could not start local MongoDB:', error)
      console.error('[edge] Set MONGODB_URI to a reachable MongoDB connection string and retry.')
      process.exit(1)
    }
    process.env.MONGODB_URI = configuredUri || `mongodb://127.0.0.1:${localPort}/edge_automotive`
  } else {
    console.log('[edge] Using MONGODB_URI from the environment')
  }

  const nextBin = require.resolve('next/dist/bin/next')
  const child = spawn(process.execPath, [nextBin, 'dev', ...process.argv.slice(2)], {
    stdio: 'inherit',
    env: process.env,
    cwd: root,
  })

  const shutdown = async (signal) => {
    if (stopping) return
    stopping = true
    if (!child.killed) child.kill(signal === 'SIGINT' ? 'SIGINT' : 'SIGTERM')
    if (mongod) {
      try {
        await mongod.stop({ doCleanup: false, force: false })
      } catch {
        // The database files are flushed on stop; ignore shutdown races.
      }
    }
    process.exit(0)
  }

  process.on('SIGINT', () => shutdown('SIGINT'))
  process.on('SIGTERM', () => shutdown('SIGTERM'))
  child.on('exit', async (code) => {
    if (mongod) {
      try {
        await mongod.stop({ doCleanup: false, force: false })
      } catch {
        // Ignore shutdown races when the dev server exits first.
      }
    }
    process.exit(code ?? 0)
  })
}

main()
