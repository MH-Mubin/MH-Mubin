// Redraws assets/card-qalab.svg with the number of passing tests in QA Lab's latest published report.
// Run daily by .github/workflows/languages.yml. If the report can't be read, the current card is kept.
import { writeFileSync } from 'node:fs'

const REPORT = 'https://mh-mubin.github.io/qa-lab/widgets/summary.json'

const passingTests = async () => {
  const res = await fetch(REPORT)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const passed = (await res.json()).statistic?.passed
  if (!Number.isInteger(passed) || passed <= 0) throw new Error('no passing-test count in the report')
  return passed
}

// Midnight theme, matching the other README images.
const SANS = 'Segoe UI, -apple-system, Helvetica, Arial, sans-serif'
const MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace'
const W = 834
const H = 184
const stat = (x, value, label) => `<text x="${x}" y="84" fill="#eef2f7" font-family="${SANS}" font-size="30" font-weight="700">${value}</text>
  <text x="${x}" y="106" fill="#a3adbd" font-family="${MONO}" font-size="11">${label}</text>`

const draw = (passed) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0f1a2e"/><stop offset="1" stop-color="#07080c"/></linearGradient>
    <radialGradient id="ga" cx="8%" cy="0%" r="75%"><stop offset="0" stop-color="#34d399" stop-opacity=".16"/><stop offset="1" stop-color="#34d399" stop-opacity="0"/></radialGradient>
    <radialGradient id="gb" cx="100%" cy="100%" r="70%"><stop offset="0" stop-color="#60a5fa" stop-opacity=".14"/><stop offset="1" stop-color="#60a5fa" stop-opacity="0"/></radialGradient>
    <linearGradient id="st" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#34d399" stop-opacity=".55"/><stop offset=".5" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#60a5fa" stop-opacity=".5"/></linearGradient>
    <linearGradient id="ac" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#34d399"/><stop offset="1" stop-color="#34d399" stop-opacity="0"/></linearGradient>
  </defs>
  <rect width="${W}" height="${H}" rx="14" fill="url(#bg)"/>
  <rect width="${W}" height="${H}" rx="14" fill="url(#ga)"/>
  <rect width="${W}" height="${H}" rx="14" fill="url(#gb)"/>
  <rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="13.25" fill="none" stroke="url(#st)" stroke-width="1.5"/>
  <rect x="24" y="24" width="56" height="3" rx="1.5" fill="url(#ac)"/>
  <text x="24" y="48" fill="#34d399" font-family="${MONO}" font-size="11" letter-spacing="1">QA PROJECT · OPEN SOURCE · TESTED ON EVERY PUSH</text>
  <text x="24" y="84" fill="#eef2f7" font-family="${SANS}" font-size="26" font-weight="700">QA Lab</text>
  <text x="24" y="107" fill="#a3adbd" font-family="${SANS}" font-size="14">A wallet app tested at every layer</text>
  <text x="24" y="131" fill="#8b96a8" font-family="${MONO}" font-size="11">Playwright · Pactum + Ajv · Newman · Jest · JMeter · OWASP ZAP · axe · Docker · GitHub Actions</text>
  ${stat(400, passed, 'tests passing')}
  ${stat(508, 5, 'browsers &amp; phones')}
  ${stat(648, '8/8', 'seeded faults detected')}
  <path d="M24 148H810" stroke="#fff" stroke-opacity=".1"/>
  <text x="24" y="170" fill="#eef2f7" font-family="${SANS}" font-size="13" font-weight="600">View the code and the live test report  ↗</text>
</svg>
`
try {
  const passed = await passingTests()
  writeFileSync(new URL('../assets/card-qalab.svg', import.meta.url), draw(passed))
  console.log(`QA Lab card: ${passed} tests passing`)
} catch (error) {
  console.log(`::warning title=QA Lab card kept as it was::${error.message}`)
}
