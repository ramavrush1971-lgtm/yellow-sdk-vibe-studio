import { readFileSync, readdirSync } from 'node:fs'
import { join, relative } from 'node:path'

const rootPath = new URL('..', import.meta.url).pathname.replace(/^\//, '')
const bannedTokens = ['@layer-3' + '/nitrolite', '@erc7824' + '/nitrolite']
const ignoredDirs = new Set(['.git', 'dist', 'node_modules'])
const ignoredFiles = new Set(['package-lock.json'])
const interestingExtensions = new Set([
  '.css',
  '.html',
  '.js',
  '.json',
  '.md',
  '.mjs',
  '.ts',
  '.tsx',
])

function walk(directory, bucket = []) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (ignoredDirs.has(entry.name)) {
      continue
    }

    const fullPath = join(directory, entry.name)
    if (entry.isDirectory()) {
      walk(fullPath, bucket)
      continue
    }

    if (ignoredFiles.has(entry.name)) {
      continue
    }

    const extension = entry.name.slice(entry.name.lastIndexOf('.'))
    if (!interestingExtensions.has(extension)) {
      continue
    }

    bucket.push(fullPath)
  }

  return bucket
}

const matches = []

for (const file of walk(rootPath)) {
  const content = readFileSync(file, 'utf8')
  for (const token of bannedTokens) {
    if (content.includes(token)) {
      matches.push(`${relative(rootPath, file)} contains banned token "${token}"`)
    }
  }
}

if (matches.length > 0) {
  console.error('Stale Yellow SDK package references found:\n')
  for (const match of matches) {
    console.error(`- ${match}`)
  }
  process.exit(1)
}

console.log('Import guard passed: no stale Yellow SDK package names found.')
