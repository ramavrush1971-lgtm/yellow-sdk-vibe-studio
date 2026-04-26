import assert from 'node:assert/strict'
import test from 'node:test'
import { openPage, text } from './helpers'

test('review ledger explains adversarial loop evidence', async (t) => {
  const { browser, page } = await openPage('/')
  t.after(() => browser.close())

  await page.waitForSelector('[data-testid="review-ledger"]')
  const ledger = await text(page, '[data-testid="review-ledger"]')

  assert.match(ledger, /review/i)
  assert.match(ledger, /fix/i)
  assert.match(ledger, /test/i)
})
