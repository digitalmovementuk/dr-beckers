import fs from 'node:fs/promises'
import path from 'node:path'
import puppeteer from 'puppeteer-core'
import { AxePuppeteer } from '@axe-core/puppeteer'

const baseUrl = process.env.QA_BASE_URL || 'http://127.0.0.1:4273/dr-beckers/homepage-prototype-v1/'
const outputDir = path.resolve('tests/screenshots')
await fs.mkdir(outputDir, { recursive: true })

const browser = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9222' })
const allViewports = [
  { name: 'desktop-1728', width: 1728, height: 1117 },
  { name: 'desktop-1440', width: 1440, height: 900 },
  { name: 'laptop-1366', width: 1366, height: 768 },
  { name: 'mobile-390', width: 390, height: 844, mobile: true },
  { name: 'mobile-360', width: 360, height: 740, mobile: true },
]
const viewports = process.env.QA_VIEWPORT
  ? allViewports.filter((viewport) => viewport.name === process.env.QA_VIEWPORT)
  : allViewports

const results = []

async function settle(page) {
  await new Promise((resolve) => setTimeout(resolve, 1300))
  await page.evaluate(() => document.fonts.ready)
}

async function scrollAll(page, viewportHeight) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight)
  for (let y = 0; y < height; y += Math.max(420, Math.floor(viewportHeight * 0.72))) {
    await page.evaluate((nextY) => window.scrollTo(0, nextY), y)
    await new Promise((resolve) => setTimeout(resolve, 80))
  }
  await page.evaluate(() => window.scrollTo(0, 0))
  await new Promise((resolve) => setTimeout(resolve, 250))
}

for (const viewport of viewports) {
  const page = await browser.newPage()
  const errors = []
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`)
  })
  page.on('pageerror', (error) => errors.push(`page: ${error.message}`))

  await page.setViewport({
    width: viewport.width,
    height: viewport.height,
    deviceScaleFactor: 1,
    isMobile: Boolean(viewport.mobile),
    hasTouch: Boolean(viewport.mobile),
  })
  await page.goto(baseUrl, { waitUntil: 'domcontentloaded', timeout: 30000 })
  await settle(page)

  const hero = await page.evaluate(() => {
    const nav = document.querySelector('.site-header')?.getBoundingClientRect()
    const content = document.querySelector('.hero__copy')?.getBoundingClientRect()
    const metrics = document.querySelector('.hero__metrics')?.getBoundingClientRect()
    const heroBox = document.querySelector('.hero')?.getBoundingClientRect()
    const video = document.querySelector('video.hero__video')
    const heroCopyStyle = getComputedStyle(document.querySelector('.hero__copy'))
    const eyebrowStyle = getComputedStyle(document.querySelector('.hero__copy .kicker'))
    return {
      navBottom: nav?.bottom,
      contentTop: content?.top,
      meaningfulBottom: metrics?.bottom,
      heroBottom: heroBox?.bottom,
      bottomGap: heroBox && metrics ? heroBox.bottom - metrics.bottom : null,
      video: video ? { paused: video.paused, muted: video.muted, readyState: video.readyState } : null,
      textAlign: heroCopyStyle.textAlign,
      eyebrowJustify: eyebrowStyle.justifyContent,
      documentWidth: document.documentElement.scrollWidth,
      viewportWidth: window.innerWidth,
    }
  })

  await page.screenshot({ path: path.join(outputDir, `${viewport.name}-hero.png`) })
  await scrollAll(page, viewport.height)

  const media = await page.evaluate(() => ({
    brokenImages: [...document.images].filter((item) => item.complete && item.naturalWidth === 0).map((item) => item.src),
    documentWidth: document.documentElement.scrollWidth,
    viewportWidth: window.innerWidth,
  }))

  let axeViolations = []
  let axeError = ''
  try {
    if (process.env.SKIP_AXE === '1') throw new Error('Skipped for visual-only run')
    const axe = await new AxePuppeteer(page).analyze()
    axeViolations = axe.violations
  } catch (error) {
    axeError = error instanceof Error ? error.message : String(error)
  }

  if (viewport.name === 'desktop-1440' || viewport.name === 'mobile-390') {
    await page.screenshot({ path: path.join(outputDir, `${viewport.name}-full.png`), fullPage: true })
  }

  if (viewport.name === 'mobile-390') {
    await page.click('.menu-toggle')
    await new Promise((resolve) => setTimeout(resolve, 350))
    await page.screenshot({ path: path.join(outputDir, 'mobile-390-menu.png') })
    await page.click('.menu-toggle')

    await page.evaluate(() => window.scrollTo(0, window.innerHeight + 220))
    await new Promise((resolve) => setTimeout(resolve, 450))
    const sticky = await page.$eval('.sticky-cta', (element) => ({
      visible: element.classList.contains('sticky-cta--visible'),
      rect: element.getBoundingClientRect().toJSON(),
    }))
    await page.screenshot({ path: path.join(outputDir, 'mobile-390-sticky.png') })

    if (process.env.RUN_FORM === '1') {
      await page.$eval('#praxis-check', (element) => element.scrollIntoView())
      await new Promise((resolve) => setTimeout(resolve, 300))
      await page.type('input[name="name"]', 'Test Praxis')
      await page.type('input[name="practice"]', 'QA Zahnarztpraxis')
      await page.type('input[name="email"]', 'qa@example.com')
      await page.click('input[name="consent"]')
      await page.click('.check-form .button--full')
      await page.waitForFunction(() => document.querySelector('.form-error, .form-success')?.textContent?.trim(), { timeout: 5000 })
      const formMessage = await page.$eval('.form-error, .form-success', (element) => element.textContent?.trim())
      results.push({ viewport: viewport.name, sticky, formMessage })
    } else {
      results.push({ viewport: viewport.name, sticky })
    }
  }

  results.push({
    viewport: viewport.name,
    hero,
    media,
    clearAxeViolations: axeViolations.map((violation) => ({
      id: violation.id,
      impact: violation.impact,
      description: violation.description,
      nodes: violation.nodes.length,
    })),
    axeError,
    errors,
  })
  await page.close()
}

await fs.writeFile('tests/qa-results.json', JSON.stringify(results, null, 2))
await browser.disconnect()

console.log(JSON.stringify(results, null, 2))
