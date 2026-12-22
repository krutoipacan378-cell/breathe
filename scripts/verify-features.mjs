// Курсы, тест задержки, «Помощь сейчас» и вечерний финал. Нужен npm run preview -- --port 4321
import puppeteer from 'puppeteer-core'
const BASE = process.env.BASE ?? 'http://localhost:4321/'
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true, args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'],
})
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const page = await browser.newPage()
const errors = []
page.on('pageerror', (e) => errors.push(String(e)))
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 })
await page.goto(BASE)
await page.evaluate(() => { localStorage.clear(); localStorage.setItem('breathe:settings', JSON.stringify({ safetyAccepted: true })) })
await page.reload(); await wait(900)
const click = (text) => page.evaluate((t) => {
  const el = [...document.querySelectorAll('button, a')].find((b) => b.textContent.trim().startsWith(t))
  if (!el) throw new Error(`нет «${t}»`)
  el.click()
}, text)
const text = () => page.evaluate(() => document.querySelector('main')?.innerText.replace(/\s+/g, ' ').slice(0, 160))
const speed = (k) => page.evaluate((k) => {
  window.__real ??= performance.now.bind(performance)
  const zero = window.__real(), base = performance.now()
  performance.now = () => base + (window.__real() - zero) * k
}, k)

await page.evaluate(() => { location.hash = '/courses' }); await wait(1200)
await page.screenshot({ path: '.shots/f-courses.png' })
await click('Неделя хорошего сна'); await wait(1200)
await page.screenshot({ path: '.shots/f-course.png' })
await click('Начать день 1'); await wait(1500)
await speed(40)
await wait(3500)
await page.screenshot({ path: '.shots/f-dusk.png' })
await page.waitForFunction(() => document.querySelector('[role=status]')?.textContent.startsWith('Готово'), { timeout: 60000 })
await page.evaluate(() => { performance.now = window.__real })
await page.waitForFunction(() => document.body.innerText.includes('Спокойной ночи'), { timeout: 20000 })
await wait(3000)
await page.screenshot({ path: '.shots/f-night.png' })
await page.mouse.click(200, 300); await wait(1200)
await click('Закрыть'); await wait(1500)
console.log('после курса:', await page.evaluate(() => location.hash + ' ' + JSON.stringify(JSON.parse(localStorage['breathe:progress']).courses)))

await page.evaluate(() => { location.hash = '/test' }); await wait(1200)
await click('Начать'); await wait(500)
await click('Сразу к задержке'); await wait(2600)
await click('Захотелось вдохнуть'); await wait(2000)
await page.screenshot({ path: '.shots/f-test.png' })
console.log('тест:', await text(), await page.evaluate(() => localStorage['breathe:progress'].match(/"holds".*/)[0]))

await page.evaluate(() => { location.hash = '/' }); await wait(1200)
await click('Помощь сейчас'); await wait(2000)
console.log('SOS:', await page.evaluate(() => location.hash))
await page.keyboard.press('Escape'); await wait(1000)
console.log(errors.length ? errors : 'ошибок нет')
await browser.close()
