// Сквозная проверка в Chrome: точность фаз, звук, полный Вим Хоф, офлайн.
// Нужен npm run build && npm run preview -- --port 4321
import puppeteer from 'puppeteer-core'
const BASE = process.env.BASE ?? 'http://localhost:4321/'
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true, args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'],
})
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const page = await browser.newPage()
const errors = []
page.on('pageerror', (e) => errors.push(String(e)))
await page.setViewport({ width: 390, height: 844 })
// Подсматриваем за аудио: запоминаем последний узел громкости и частоты.
await page.evaluateOnNewDocument(() => {
  window.__osc = []
  const make = AudioContext.prototype.createOscillator
  AudioContext.prototype.createOscillator = function () { const o = make.call(this); window.__osc.push(o); window.__ctx = this; return o }
})
await page.goto(BASE)
await page.evaluate(() => localStorage.setItem('breathe:settings', JSON.stringify({ safetyAccepted: true })))
await page.reload(); await wait(800)

// 1. Смена фаз и согласие звука с орбом на квадрате 4-4-4-4.
const marks = await page.evaluate(async () => {
  location.hash = '/session/box?amount=3'
  const out = []; let last = ''; let worst = 0
  const begin = performance.now()
  while (performance.now() - begin < 38000) {
    await new Promise(requestAnimationFrame)
    const label = document.querySelector('[role=status]')?.textContent
    if (label && label !== last) { out.push([label, performance.now()]); last = label }
    const scale = Number(/scale\(([\d.]+)/.exec(document.querySelector('.orb-scale')?.style.transform ?? '')?.[1])
    if (out.length > 2 && scale && (last === 'Вдох' || last === 'Выдох')) {
      const audioLevel = (12 * Math.log2(window.__osc[0].frequency.value / 146.83)) / 7
      worst = Math.max(worst, Math.abs(audioLevel - (scale - 0.56) / 0.44))
    }
  }
  return { out, worst, state: window.__ctx.state }
})
const phases = marks.out.slice(1)
console.log('фазы, мс:', phases.slice(1).map(([l, t], i) => `${phases[i][0]} ${Math.round(t - phases[i][1])}`).join(', '))
console.log('наибольшее расхождение тона и орба, доля вдоха:', marks.worst.toFixed(3), 'аудио:', marks.state)

// 2. Вим Хоф целиком на ускоренных часах.
await page.evaluate(() => { location.hash = '/' }); await wait(1200)
await page.evaluate(() => { location.hash = '/session/wim-hof?amount=30' }); await wait(1500)
await page.evaluate(() => {
  window.__real = performance.now.bind(performance)
  const zero = window.__real()
  performance.now = () => zero + (window.__real() - zero) * 25
})
for (let i = 0; i < 3; i++) {
  await page.waitForFunction(() => [...document.querySelectorAll('button')].some((b) => b.textContent === 'Вдохнуть'), { timeout: 30000 })
  await wait(1500 + i * 600)
  if (i === 0) await page.screenshot({ path: '.shots/phone-wim-hold.png' })
  if (i === 1) await page.keyboard.press('Space')
  else await page.evaluate(() => [...document.querySelectorAll('button')].find((b) => b.textContent === 'Вдохнуть').click())
}
await page.waitForFunction(() => document.querySelector('[role=status]')?.textContent === 'Готово', { timeout: 30000 })
await page.evaluate(() => { performance.now = window.__real })
await page.waitForFunction(() => document.body.textContent.includes('Как ты себя чувствуешь'), { timeout: 30000 })
await wait(700)
await page.screenshot({ path: '.shots/phone-wim-done.png' })
console.log('Вим Хоф:', await page.evaluate(() => JSON.stringify(JSON.parse(localStorage['breathe:progress']).sessions.at(-1))))

// 3. Конструктор.
await page.evaluate(() => { location.hash = '/create' }); await wait(1200)
await page.type('input[placeholder="Моя практика"]', 'Вечерняя')
await page.click('input[aria-label="Вдох, секунд"]', { clickCount: 3 })
await page.keyboard.type('7,5')
await page.keyboard.press('Enter')
await wait(1200)
console.log('конструктор:', await page.evaluate(() => document.querySelector('h1').textContent + ': ' + document.querySelector('h1 + p').textContent))

// 4. Офлайн.
await page.evaluate(() => navigator.serviceWorker.ready); await page.reload(); await wait(800)
await page.setOfflineMode(true); await page.reload(); await wait(1200)
console.log('офлайн:', await page.evaluate(() => document.querySelector('h1')?.textContent))
console.log(errors.length ? errors : 'ошибок нет')
await browser.close()
