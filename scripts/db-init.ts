import { env } from '../lib/env'
import { getDb, runMigrations } from '../lib/storage/db'
import fs from 'fs'
import path from 'path'

const dataDir = env.DATA_DIR
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true })
}
fs.mkdirSync(path.join(dataDir, 'images'), { recursive: true })
fs.mkdirSync(path.join(dataDir, 'logs'), { recursive: true })

getDb()
runMigrations()

console.log('Database initialized at', path.resolve(dataDir, 'app.db'))
