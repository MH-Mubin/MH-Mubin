// Redraws assets/languages.svg from the languages of the owner's public, non-fork repositories.
// Run daily by .github/workflows/languages.yml; uses GITHUB_TOKEN when it is set.
import { writeFileSync } from 'node:fs'

const owner = process.env.GITHUB_REPOSITORY_OWNER || 'MH-Mubin'
const headers = { 'User-Agent': 'languages-card', Accept: 'application/vnd.github+json' }
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`

const get = async (url) => {
  const res = await fetch(url, { headers })
  if (!res.ok) throw new Error(`${res.status} ${url}`)
  return res.json()
}

// Sum language bytes across every public, non-fork repository.
const repos = (await get(`https://api.github.com/users/${owner}/repos?per_page=100&type=owner`)).filter((r) => !r.fork)
const bytes = {}
for (const repo of repos) {
  for (const [lang, n] of Object.entries(await get(repo.languages_url))) bytes[lang] = (bytes[lang] || 0) + n
}
const total = Object.values(bytes).reduce((a, b) => a + b, 0)
if (!total) throw new Error('No language data')

// Top five, then everything else as "Other" (same colours as the portfolio).
const colours = { JavaScript: '#facc15', TypeScript: '#3b82f6', Python: '#2dd4bf', HTML: '#f87171', CSS: '#a78bfa' }
const spare = ['#f472b6', '#94a3b8', '#c084fc', '#4ade80', '#fbbf24']
const sorted = Object.entries(bytes).sort((a, b) => b[1] - a[1])
const langs = sorted.slice(0, 5).map(([name, n], i) => ({ name, pct: (n / total) * 100, color: colours[name] || spare[i] }))
const rest = sorted.slice(5).reduce((a, [, n]) => a + n, 0)
if (rest) langs.push({ name: 'Other', pct: (rest / total) * 100, color: '#fb923c' })

// Midnight theme, matching the other README images.
const SANS = 'Segoe UI, -apple-system, Helvetica, Arial, sans-serif'
const MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace'
const W = 840
const H = 162
const barW = W - 56
let x = 28
const bar = langs
  .map((l, i) => {
    const w = Math.max(3, (l.pct / 100) * barW - (i < langs.length - 1 ? 3 : 0))
    const seg = `<rect x="${x.toFixed(1)}" y="64" width="${w.toFixed(1)}" height="10" rx="3" fill="${l.color}"/>`
    x += (l.pct / 100) * barW
    return seg
  })
  .join('')
const colW = barW / langs.length
const tiles = langs
  .map((l, i) => {
    const cx = 28 + i * colW
    return `<circle cx="${(cx + 5).toFixed(1)}" cy="104" r="4.5" fill="${l.color}"/>
  <text x="${(cx + 16).toFixed(1)}" y="108.5" fill="#a3adbd" font-family="${SANS}" font-size="12.5">${l.name}</text>
  <text x="${cx.toFixed(1)}" y="136" fill="#eef2f7" font-family="${SANS}" font-size="19" font-weight="700">${l.pct.toFixed(l.pct < 1 ? 2 : 1)}%</text>`
  })
  .join('\n  ')

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0f1a2e"/><stop offset="1" stop-color="#07080c"/></linearGradient>
    <radialGradient id="ga" cx="8%" cy="0%" r="75%"><stop offset="0" stop-color="#34d399" stop-opacity=".16"/><stop offset="1" stop-color="#34d399" stop-opacity="0"/></radialGradient>
    <radialGradient id="gb" cx="100%" cy="100%" r="70%"><stop offset="0" stop-color="#60a5fa" stop-opacity=".14"/><stop offset="1" stop-color="#60a5fa" stop-opacity="0"/></radialGradient>
    <linearGradient id="st" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#34d399" stop-opacity=".55"/><stop offset=".5" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#60a5fa" stop-opacity=".5"/></linearGradient>
  </defs>
  <rect width="${W}" height="${H}" rx="14" fill="url(#bg)"/>
  <rect width="${W}" height="${H}" rx="14" fill="url(#ga)"/>
  <rect width="${W}" height="${H}" rx="14" fill="url(#gb)"/>
  <rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="13.25" fill="none" stroke="url(#st)" stroke-width="1.5"/>
  <text x="28" y="40" fill="#eef2f7" font-family="${SANS}" font-size="16" font-weight="600">Most used languages</text>
  <text x="812" y="40" text-anchor="end" fill="#7f8a9c" font-family="${MONO}" font-size="11.5">public repositories</text>
  ${bar}
  ${tiles}
</svg>
`
writeFileSync(new URL('../assets/languages.svg', import.meta.url), svg)
console.log(langs.map((l) => `${l.name} ${l.pct.toFixed(2)}%`).join(', '))
