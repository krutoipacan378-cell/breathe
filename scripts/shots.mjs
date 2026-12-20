// Снимки и проверка сценариев в настоящем Chrome: node scripts/shots.mjs (нужен запущенный npm run preview -- --port 4321)
import puppeteer from 'puppeteer-core'

const BASE = process.env.BASE ?? 'http://localhost:4321/'
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-renderer-backgrounding'],
})
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const errors = []

const seed = () => {
  const sessions = []
  for (let d = 80; d >= 0; d--) {
    if (d > 11 && (d * 7) % 5 < 2) continue
    const at = new Date(Date.now() - d * 864e5)
    const wim = d % 6 === 0
    sessions.push({
      id: String(d), practiceId: wim ? 'wim-hof' : 'box', title: wim ? 'Метод Вима Хофа' : 'Квадратное дыхание',
      startedAt: at.toISOString(), seconds: 150 + ((d * 137) % 800), completed: true,
      retentions: wim ? [50 + (80 - d) * 0.6, 62 + (80 - d) + ((d * 13) % 17), 70 + (80 - d) * 0.9] : [],
      mood: 1 + ((d * 3) % 5), note: d % 4 === 0 ? 'Руки тёплые, в голове тихо' : undefined,
    })
  }
  localStorage.setItem('breathe:progress', JSON.stringify({ sessions, favorites: ['nadi'], last: { practiceId: '4-7-8', amount: 5 } }))
}

async function open(width, height, { theme = 'night', data = true, reduced = false } = {}) {
  const page = await browser.newPage()
  await page.setViewport({ width, height, deviceScaleFactor: 2, isMobile: width < 700, hasTouch: width < 700 })
  if (reduced) await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }])
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => ['error', 'warn'].includes(m.type()) && errors.push(m.text()))
  await page.goto(BASE)
  await page.evaluate(() => localStorage.clear())
  if (data) await page.evaluate(seed)
  await page.evaluate((t) => localStorage.setItem('breathe:settings', JSON.stringify({ theme: t })), theme)
  await page.reload()
  await wait(900)
  return page
}
const go = async (page, hash) => {
  await page.evaluate((h) => { location.hash = h }, hash)
  await wait(1100)
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
  if (overflow > 0) errors.push(`горизонтальный скролл ${overflow}px: ${hash}`)
}
const shot = (page, name, fullPage = false) => page.screenshot({ path: `.shots/${name}.png`, fullPage })
const click = (page, text) => page.evaluate((t) => {
  const el = [...document.querySelectorAll('button, a')].find((b) => b.textContent.trim() === t)
  if (!el) throw new Error(`нет кнопки «${t}»`)
  el.click()
}, text)

const sizes = { phone: [390, 844], desktop: [1280, 860] }
const screens = { home: '/', library: '/library', details: '/practice/wim-hof', cotton: '/practice/cotton', builder: '/create', stats: '/stats', settings: '/settings' }
const only = process.argv[2]
for (const [device, size] of Object.entries(sizes)) {
  for (const theme of ['night', 'dawn']) {
    const page = await open(...size, { theme })
    for (const [name, hash] of Object.entries(screens)) {
      if (only && only !== name) continue
      await go(page, hash)
      await shot(page, `${device}-${theme}-${name}`)
    }
    if (!only || only === 'session') {
      await go(page, '/session/box?amount=3')
      await wait(5600)
      await shot(page, `${device}-${theme}-session`)
      await page.evaluate(() => localStorage.setItem('breathe:settings', JSON.stringify({ ...JSON.parse(localStorage['breathe:settings']), safetyAccepted: true })))
      await page.reload()
      await go(page, '/session/cotton')
      await wait(9000)
      await shot(page, `${device}-${theme}-float`)
    }
    await page.close()
  }
}
if (!only || only === 'flow') {
  const page = await open(390, 844, { data: false })
  await go(page, '/session/wim-hof')
  console.log('без согласия сессия закрыта:', await page.evaluate(() => location.hash))
  await wait(600)
  await click(page, 'Начать')
  await wait(800)
  await shot(page, 'phone-safety')
  await page.click('dialog[open] input[type=checkbox]')
  await click(page, 'Продолжить')
  await wait(7000)
  await shot(page, 'phone-wim')
  console.log('согласие:', await page.evaluate(() => JSON.parse(localStorage['breathe:settings']).safetyAccepted))
  await page.keyboard.press('Escape')
  await wait(1200)
  await go(page, '/session/nadi?amount=3')
  await wait(8500)
  await shot(page, 'phone-nadi')
  await page.keyboard.press('Space')
  await wait(500)
  const read = () => page.evaluate(() => document.querySelector('.orb-scale').style.transform)
  const a = await read(); await wait(700); const b = await read()
  console.log('пауза держит орб:', a === b)
  await shot(page, 'phone-pause')
  await page.keyboard.press('Space')
  await wait(14000)
  await shot(page, 'phone-idle')
  await page.keyboard.press('Escape')
  await wait(1300)
  await page.click('label:has(input[value="4"])')
  await wait(700)
  await shot(page, 'phone-feeling')
  await click(page, 'Сохранить')
  await wait(1000)
  console.log('сессия:', await page.evaluate(() => JSON.stringify(JSON.parse(localStorage['breathe:progress']).sessions)))
  await page.close()
  const calm = await open(390, 844, { reduced: true })
  await go(calm, '/session/coherent')
  await wait(5000)
  await shot(calm, 'phone-reduced')
  await calm.close()
}
console.log(errors.length ? errors : 'ошибок нет')
await browser.close()
