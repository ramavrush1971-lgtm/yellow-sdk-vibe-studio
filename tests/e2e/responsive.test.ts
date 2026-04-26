import assert from 'node:assert/strict'
import test from 'node:test'
import { openPage, screenshot } from './helpers'

const sizes = [
  { name: 'mobile', width: 390, height: 844 },
  { name: 'tablet', width: 820, height: 1180 },
  { name: 'desktop', width: 1440, height: 1000 },
]

test('layout has no horizontal overflow across core viewports', async (t) => {
  const { browser, page } = await openPage('/')
  t.after(() => browser.close())

  for (const size of sizes) {
    await page.setViewport({ width: size.width, height: size.height })
    await page.reload({ waitUntil: 'domcontentloaded' })

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2)
    assert.equal(overflow, false, `${size.name} should not overflow horizontally`)
    await screenshot(page, `responsive-${size.name}`)
  }
})
