import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import puppeteer from 'puppeteer'

const baseUrl = process.env.E2E_BASE_URL ?? 'http://127.0.0.1:4173'

export async function openPage(pathname = '/') {
  const browser = await puppeteer.launch({
    headless: true,
  })
  const page = await browser.newPage()
  page.setDefaultTimeout(10_000)
  page.setDefaultNavigationTimeout(15_000)
  await page.goto(new URL(pathname, baseUrl).toString(), {
    waitUntil: 'domcontentloaded',
  })

  return { browser, page }
}

export async function screenshot(page: Awaited<ReturnType<typeof openPage>>['page'], name: string) {
  const directory = join(process.cwd(), 'docs', 'screenshots')
  mkdirSync(directory, { recursive: true })
  await page.screenshot({
    fullPage: true,
    path: join(directory, `${name}.png`),
  })
}

export async function text(page: Awaited<ReturnType<typeof openPage>>['page'], selector: string) {
  return page.$eval(selector, (element) => element.textContent ?? '')
}

export async function waitForText(
  page: Awaited<ReturnType<typeof openPage>>['page'],
  selector: string,
  expected: string,
) {
  await page.waitForFunction(
    ({ hook, needle }) => {
      const node = document.querySelector(hook)
      return Boolean(node?.textContent?.toLowerCase().includes(needle))
    },
    {},
    {
      hook: selector,
      needle: expected.toLowerCase(),
    },
  )
}
