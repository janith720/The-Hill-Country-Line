// The GitHub Pages build (README "Deploy to GitHub Pages"): `next build` as a static export (next.config.ts, when
// GITHUB_PAGES=true). Two source changes are needed for the export only, and both are invalid in the normal build, so
// this script makes them for the length of the build and always undoes them, even when the build fails or is
// interrupted (a killed run is undone at the start of the next one, from the copies in .pages-build/):
//
// 1. src/proxy.ts is moved aside: Proxy is not supported with `output: 'export'` (Next 16.5 docs,
//    guides/static-exports.md, "Unsupported Features"), and Next has no option to skip it.
// 2. The metadata routes get `export const dynamic = 'force-static'`: with `output: 'export'` a route handler must be
//    marked static (guides/static-exports.md, "Route Handlers"), but with Cache Components that segment config is a
//    build error (route-segment-config/index.md, "dynamic ... removed when Cache Components is enabled").
//
// Note: an export build always writes its build artifacts to .next (a custom distDir would only rename out/), so do
// not run this in a folder whose .next a running `next start` is using.
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const backupDir = `${root}.pages-build/`
const PROXY = 'src/proxy.ts'
const STATIC_ROUTES = [
  'src/app/robots.ts',
  'src/app/sitemap.ts',
  'src/app/apple-icon.tsx',
  'src/app/opengraph-image.tsx',
  'src/app/station/[slug]/opengraph-image.tsx',
]
const FORCE_STATIC = "\n// Added by scripts/build-pages.mjs for the static export only.\nexport const dynamic = 'force-static'\n"

const backupOf = (file) => backupDir + file.replaceAll('/', '__')

/** Put every file back from its backup (the original contents), then drop the backups. */
function restore() {
  for (const file of [PROXY, ...STATIC_ROUTES]) {
    const b = backupOf(file)
    if (!existsSync(b)) continue
    writeFileSync(root + file, readFileSync(b))
    rmSync(b)
  }
  rmSync(backupDir, { recursive: true, force: true })
}

restore() // Undo a run that was killed outright.

mkdirSync(backupDir, { recursive: true })
for (const file of STATIC_ROUTES) {
  const src = readFileSync(root + file, 'utf8')
  writeFileSync(backupOf(file), src)
  writeFileSync(root + file, src + FORCE_STATIC)
}
if (existsSync(root + PROXY)) {
  writeFileSync(backupOf(PROXY), readFileSync(root + PROXY))
  renameSync(root + PROXY, `${backupDir}proxy.ts.moved`)
}
process.on('exit', restore)

const nextBin = fileURLToPath(new URL('../node_modules/next/dist/bin/next', import.meta.url))
const child = spawn(process.execPath, [nextBin, 'build'], {
  cwd: root,
  stdio: 'inherit',
  env: { ...process.env, GITHUB_PAGES: 'true' },
})

for (const sig of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(sig, () => child.kill(sig))

child.on('exit', (code, signal) => process.exit(code ?? (signal ? 1 : 0)))
