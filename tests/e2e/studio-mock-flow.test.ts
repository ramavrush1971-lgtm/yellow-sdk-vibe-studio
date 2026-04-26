import assert from 'node:assert/strict'
import test from 'node:test'
import { openPage, screenshot, text, waitForText } from './helpers'

test('mock studio completes config, deposit, checkpoint, transfer, acknowledge, and session demos', async (t) => {
  const { browser, page } = await openPage('/')
  t.after(() => browser.close())

  await page.click('[data-testid="hero-primary-cta"]')
  await page.waitForSelector('[data-testid="studio"]')

  await page.click('[data-testid="mode-toggle-mock"]')
  await page.click('[data-testid="connect-wallet"]')
  await waitForText(page, '[data-testid="operation-log"]', 'mock wallet connected')

  await page.click('[data-testid="fetch-config"]')
  await waitForText(page, '[data-testid="operation-log"]', 'fetched yellow config')

  await page.click('[data-testid="deposit-action"]')
  await waitForText(page, '[data-testid="operation-log"]', 'deposit signed')

  await page.click('[data-testid="checkpoint-action"]')
  await waitForText(page, '[data-testid="operation-log"]', 'checkpoint confirmed')

  await page.click('[data-testid="transfer-action"]')
  await waitForText(page, '[data-testid="operation-log"]', 'transfer queued')

  await page.click('[data-testid="acknowledge-action"]')
  await waitForText(page, '[data-testid="operation-log"]', 'acknowledged')

  await page.click('[data-testid="session-key-demo"]')
  await waitForText(page, '[data-testid="operation-log"]', 'session-key demo enabled')

  await page.click('[data-testid="app-session-demo"]')
  await waitForText(page, '[data-testid="operation-log"]', 'app-session blueprint')

  const logText = await text(page, '[data-testid="operation-log"]')
  assert.match(logText, /deposit/i)
  assert.match(logText, /checkpoint/i)
  assert.match(logText, /transfer/i)
  assert.match(logText, /acknowledge/i)
  assert.match(logText, /session/i)

  await screenshot(page, 'studio-mock-flow')
})
