/**
 * IndiaRealTime.com — Web Test Suite (Playwright)
 * ─────────────────────────────────────────────────────────────────────────────
 * Target  : https://indiarealtime.com/
 * Runner  : Playwright Test (@playwright/test)
 * Platform: Desktop / Mobile Web (via Playwright browser contexts)
 *
 * Run:
 *   npx playwright test tests/uselessweb/uselessweb.spec.js
 *   npx playwright test tests/uselessweb/uselessweb.spec.js --headed
 */

// @ts-check
const { test, expect } = require('@playwright/test');

const BASE_URL = 'https://indiarealtime.com/';
const TITLE    = /india real time/i;

// The page shows live data, so tests check structure and behaviour, never exact values.
const searchCta   = page => page.locator('#irHeroSearchBtn');
const searchInput = page => page.locator('#irSearchIn');
const suggestions = page => page.locator('#irSugg li');

// ═══════════════════════════════════════════════════════════════════════════════
// Core Functional Tests  (TC-001 – TC-014)
// ═══════════════════════════════════════════════════════════════════════════════
test.describe('Core Functional — TC-001 to TC-014', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
  });

  test('TC-001 · Page loads successfully with correct title and heading', async ({ page }) => {
    await expect(page).toHaveTitle(TITLE);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/aqi, weather, gold and fuel/i);
  });

  test('TC-002 · "Search your city" button focuses the search box', async ({ page }) => {
    await searchCta(page).click();
    await expect(searchInput(page)).toBeFocused();
  });

  test('TC-003 · Hero links — Weather, Air quality, Finance, Culture — are visible', async ({ page }) => {
    const badges = page.locator('.hero-badges');
    for (const name of [/weather/i, /air quality/i, /finance/i, /culture/i]) {
      await expect(badges.getByRole('link', { name })).toBeVisible();
    }
  });

  test('TC-004 · Weather page loads at /weather/', async ({ page }) => {
    await page.locator('.hero-badges').getByRole('link', { name: /weather/i }).click();
    await expect(page).toHaveURL(/\/weather\/$/);
    await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
  });

  test('TC-005 · Searching for a city and picking it opens the city page', async ({ page }) => {
    await searchInput(page).fill('Pune');
    await suggestions(page).filter({ hasText: 'Pune' }).first().click();
    await expect(page).toHaveURL(/\/maharashtra\/pune\/$/);
  });

  test('TC-006 · Trending Now section has ≥ 3 cards with content', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /trending now/i })).toBeVisible();
    const cards = page.locator('.trend a.tcell');
    expect(await cards.count()).toBeGreaterThanOrEqual(3);
    await expect(cards.first()).toHaveText(/\S/);
  });

  test('TC-007 · Popular cities row links to ≥ 5 city pages', async ({ page }) => {
    const cities = page.locator('.popular-row a');
    expect(await cities.count()).toBeGreaterThanOrEqual(5);
    await expect(cities.filter({ hasText: 'Delhi' })).toHaveAttribute('href', /\/delhi\/delhi\/$/);
  });

  test('TC-008 · Menu button opens the menu', async ({ page }) => {
    const item = page.locator('#irMenuDrop').getByRole('link', { name: /browse india/i });
    await expect(item).toBeHidden();
    await page.locator('#irMenuBtn').click();
    await expect(item).toBeVisible();
  });

  test('TC-009 · FAQ has ≥ 4 questions and an answer expands on click', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /frequently asked questions/i })).toBeVisible();
    const items = page.locator('.ir-faq-list details');
    expect(await items.count()).toBeGreaterThanOrEqual(4);

    const answer = items.first().locator('p').first();
    await expect(answer).toBeHidden();
    await items.first().locator('summary').click();
    await expect(answer).toBeVisible();
  });

  test('TC-010 · Fuel and gold cards show a rupee price', async ({ page }) => {
    for (const path of ['fuel-price', 'gold-price']) {
      const card = page.locator(`.trend a.tcell[href*="/${path}/"]`).first();
      await expect(card).toContainText(/₹\s?[1-9][\d,.]*/);
    }
  });

  test('TC-011 · Footer contains ≥ 2 social media links', async ({ page }) => {
    const social = page.locator('footer .foot-social a[href^="https://"]');
    expect(await social.count()).toBeGreaterThanOrEqual(2);
    await expect(social.first()).toBeVisible();
  });

  test('TC-012 · Air quality page loads at /air-quality/', async ({ page }) => {
    await page.locator('.hero-badges').getByRole('link', { name: /air quality/i }).click();
    await expect(page).toHaveURL(/\/air-quality\/$/);
    await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
  });

  test('TC-013 · State picker lists all 36 states and union territories', async ({ page }) => {
    const options = page.getByLabel('Choose a state').locator('option[value]:not([value=""])');
    await expect(options).toHaveCount(36);
  });

  test('TC-014 · How It Works section shows its 4 steps', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /how it works/i })).toBeVisible();
    await expect(page.locator('.hiw-step')).toHaveCount(4);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// Edge Cases  (TC-E01 – TC-E06)
// ═══════════════════════════════════════════════════════════════════════════════
test.describe('Edge Cases — TC-E01 to TC-E06', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
  });

  test('TC-E01 · Rapid CTA clicks (5×) produce no JS errors', async ({ page }) => {
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    for (let i = 0; i < 5; i++) await searchCta(page).click();
    await expect(searchInput(page)).toBeFocused();
    // The embedded Google News script reports its own network failures; those are not site errors.
    expect(errors.filter(e => !/ResizeObserver|news\.google\.com/.test(e))).toEqual([]);
  });

  test('TC-E02 · CTA visible above the fold on a tablet viewport (768px)', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await expect(searchCta(page)).toBeInViewport();
  });

  test('TC-E03 · Search with no match shows no suggestions and stays on the page', async ({ page }) => {
    // Get real suggestions first, so an empty list means "no match" and not "not loaded yet".
    await searchInput(page).fill('Pune');
    await expect(suggestions(page).first()).toBeVisible();
    await searchInput(page).fill('zzzzqqq');
    await expect(suggestions(page).first()).toBeHidden();
    await expect(page).toHaveURL(BASE_URL);
  });

  test('TC-E05 · Hard-refresh retains correct page content', async ({ page }) => {
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(searchCta(page)).toBeVisible();
    await expect(page).toHaveTitle(TITLE);
  });

  // ── TC-E06 ──────────────────────────────────────────────────────────────────
  test('TC-E06 · Wide viewport (1920px) — layout does not overflow', async ({ browser }) => {
    const ctx  = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
    const page = await ctx.newPage();
    await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(overflow).toBe(false);
    await ctx.close();
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// Accessibility  (TC-A01 – TC-A04)
// ═══════════════════════════════════════════════════════════════════════════════
test.describe('Accessibility — TC-A01 to TC-A04', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
  });

  // ── TC-A01 ──────────────────────────────────────────────────────────────────
  test('TC-A01 · Tab key reaches interactive elements (nav + CTA)', async ({ page }) => {
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    const focused = await page.evaluate(() =>
      (document.activeElement?.tagName + ':' + (document.activeElement?.textContent?.trim() || ''))
    );
    // At least something received focus — a link or button
    expect(focused).toMatch(/^(A|BUTTON):/);
  });

  test('TC-A02 · Search button and search box have accessible names', async ({ page }) => {
    await expect(page.getByRole('button', { name: /search your city/i })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Search location' })).toBeVisible();
  });

  // ── TC-A03 ──────────────────────────────────────────────────────────────────
  test('TC-A03 · Page has a <main> landmark', async ({ page }) => {
    const main = page.locator('main, [role="main"]');
    await expect(main.first()).toBeAttached();
  });

  // ── TC-A04 ──────────────────────────────────────────────────────────────────
  test('TC-A04 · All images have alt attributes', async ({ page }) => {
    const missingAlt = await page.$$eval('img:not([alt])', imgs => imgs.map(i => i.src));
    if (missingAlt.length > 0) {
      console.warn('Images missing alt:', missingAlt);
    }
    // Allow decorative images to have empty alt — just none should be missing entirely
    expect(missingAlt).toHaveLength(0);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// Performance  (TC-P01 – TC-P03)
// ═══════════════════════════════════════════════════════════════════════════════
test.describe('Performance — TC-P01 to TC-P03', () => {
  // ── TC-P01 ──────────────────────────────────────────────────────────────────
  test('TC-P01 · First Contentful Paint < 4 s', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'load' });
    const fcp = await page.evaluate(() => {
      const entries = performance.getEntriesByType('paint');
      const fcpEntry = entries.find(e => e.name === 'first-contentful-paint');
      return fcpEntry ? fcpEntry.startTime : null;
    });
    if (fcp !== null) {
      expect(fcp).toBeLessThan(4000);
    }
  });

  // ── TC-P02 ──────────────────────────────────────────────────────────────────
  test('TC-P02 · Page weight — fewer than 200 resource requests', async ({ page }) => {
    const requests = [];
    page.on('request', req => requests.push(req.url()));
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    expect(requests.length).toBeLessThan(200);
  });

  // ── TC-P03 ──────────────────────────────────────────────────────────────────
  test('TC-P03 · No console errors on initial page load', async ({ page }) => {
    const consoleErrors = [];
    page.on('console', msg => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    const critical = consoleErrors.filter(e =>
      !e.includes('favicon') &&
      !e.includes('net::ERR') &&
      !e.includes('ResizeObserver')
    );
    if (critical.length > 0) console.warn('Console errors:', critical);
    expect(critical.length).toBeLessThan(3); // tolerate minor 3rd-party errors
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// Mobile Viewport  (TC-M01 – TC-M06)
// ═══════════════════════════════════════════════════════════════════════════════
test.describe('Mobile Viewport — TC-M01 to TC-M06', () => {
  // Elements (other than those in `ignore`) that stick out past the right edge.
  const overflowing = (page, ignore = '') => page.evaluate(skip =>
    [...document.querySelectorAll('main *')]
      .filter(el => !(skip && el.closest(skip)))
      .filter(el => { const r = el.getBoundingClientRect(); return r.width && r.left < innerWidth && r.right > innerWidth + 1; })
      .map(el => el.tagName + '#' + el.id + '.' + el.getAttribute('class')), ignore);

  test('TC-M01 · Portrait 390×844 — content fits the screen', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
    await expect(searchCta(page)).toBeVisible();
    // #irDetect ("My city") is a known site bug, tracked by TC-M06.
    expect(await overflowing(page, '#irDetect')).toEqual([]);
  });

  test('TC-M02 · CTA touch target ≥ 44×44 px on 390px viewport', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
    await expect(searchCta(page)).toBeVisible();
    const box = await searchCta(page).boundingBox();
    expect(box?.width).toBeGreaterThanOrEqual(44);
    expect(box?.height).toBeGreaterThanOrEqual(44);
  });

  // ── TC-M03 ──────────────────────────────────────────────────────────────────
  test('TC-M03 · Meta viewport does not disable user scaling', async ({ page }) => {
    await page.goto(BASE_URL);
    const metaContent = await page.$eval(
      'meta[name="viewport"]',
      el => el.getAttribute('content') || ''
    ).catch(() => '');
    expect(metaContent.toLowerCase()).not.toMatch(/user-scalable\s*=\s*no/);
    expect(metaContent.toLowerCase()).not.toMatch(/maximum-scale\s*=\s*1[^0-9]/);
  });

  test('TC-M04 · Small screen 320px — CTA sits below the header', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
    await expect(searchCta(page)).toBeVisible();
    const header = await page.locator('header.hdr').boundingBox();
    const cta    = await searchCta(page).boundingBox();
    expect(cta?.y).toBeGreaterThanOrEqual((header?.y ?? 0) + (header?.height ?? 0));
  });

  test('TC-M05 · Landscape 844×390 — page still usable', async ({ page }) => {
    await page.setViewportSize({ width: 844, height: 390 });
    await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
    await expect(page).toHaveTitle(TITLE);
    expect(await overflowing(page)).toEqual([]);
  });

  test('TC-M06 · Small screen 320px — "My city" button fits the screen', async ({ page }) => {
    test.fail(true, 'Known site bug: the button is cut off at 320px. Remove this line once it is fixed.');
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
    const box = await page.locator('#irDetect').boundingBox();
    expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(320);
  });
});
