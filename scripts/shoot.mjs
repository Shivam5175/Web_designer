import { chromium } from 'playwright'

const URL = 'http://localhost:5173'
const OUT = 'shots'

// Headed = real GPU, so the heavy bloom + reflections render fast enough to capture.
const browser = await chromium.launch({
  headless: false,
  args: ['--ignore-gpu-blocklist'],
})

const page = await browser.newPage({
  viewport: { width: 1600, height: 900 },
  deviceScaleFactor: 1,
})

page.on('console', (m) => {
  if (m.type() === 'error') console.log('PAGE ERROR:', m.text())
})
page.on('pageerror', (e) => console.log('PAGE EXCEPTION:', e.message))

await page.goto(URL, { waitUntil: 'load' })
await page.waitForSelector('canvas')

// Catch the cinematic intro mid-sweep before it settles.
await page.waitForTimeout(1300)
await page.screenshot({ path: `${OUT}/00-intro.png`, timeout: 60000 })
console.log('shot 00-intro')

await page.waitForTimeout(4000) // let the reveal finish + scene settle

// Scroll the drei ScrollControls container to a fraction of its range.
async function setScroll(frac) {
  await page.evaluate((f) => {
    let target = null
    let max = 0
    for (const e of document.querySelectorAll('*')) {
      if (e.scrollHeight > e.clientHeight + 50 && e.scrollHeight > max) {
        max = e.scrollHeight
        target = e
      }
    }
    if (target) target.scrollTop = f * (target.scrollHeight - target.clientHeight)
  }, frac)
  await page.waitForTimeout(1500) // wait out the camera damping
}

const shots = [
  [0.0, '01-hero'],
  [0.2, '02-engine'],
  [0.4, '03-cockpit'],
  [0.6, '04-aero'],
  [0.8, '05-spec'],
  [1.0, '06-contact'],
]
for (const [frac, name] of shots) {
  await setScroll(frac)
  await page.screenshot({ path: `${OUT}/${name}.png`, timeout: 60000 })
  console.log('shot', name)
}

// Verify the top-right nav actually drives the scroll/camera.
await setScroll(0)
await page.getByRole('button', { name: 'Services' }).click()
await page.waitForTimeout(1800)
await page.screenshot({ path: `${OUT}/08-nav-services.png`, timeout: 60000 })
console.log('shot 08-nav-services')

await page.getByRole('button', { name: 'Contact' }).click()
await page.waitForTimeout(1800)
await page.screenshot({ path: `${OUT}/09-nav-contact.png`, timeout: 60000 })
console.log('shot 09-nav-contact')

// Configurator: open, recolour, change finish.
await setScroll(0)
await page.getByRole('button', { name: 'Configurator' }).click()
await page.waitForTimeout(700)
const groups = page.locator('.config__group')
await groups.nth(1).locator('.swatch').nth(1).click() // Paint → Midnight Blue
await groups.nth(3).locator('.swatch').nth(1).click() // Accent → Magenta
await page.locator('.finish-btn', { hasText: 'Matte' }).click()
await page.waitForTimeout(900)
await page.screenshot({ path: `${OUT}/07-configurator.png`, timeout: 60000 })
console.log('shot 07-configurator')

await browser.close()
console.log('done')
