import assert from 'node:assert/strict'
import test from 'node:test'
import { openPage, screenshot, text } from './helpers'

test('hero renders a designed Yellow SDK story', async (t) => {
  const { browser, page } = await openPage('/')
  t.after(() => browser.close())

  await page.setViewport({ width: 1440, height: 1000 })
  await page.reload({ waitUntil: 'domcontentloaded' })

  const title = await text(page, '[data-testid="hero-title"]')
  assert.match(title, /Yellow|channel/i)

  await page.waitForSelector('[data-testid="hero-primary-cta"]')
  await page.waitForSelector('[data-testid="mcp-journey"]')
  await screenshot(page, 'hero-desktop')
})
