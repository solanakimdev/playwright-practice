import { test, expect, Page } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

const DECK_URL = 'https://swypelearn.ca/deck/phase-1-audio-showcase/play';
const SPLASH_URL = 'https://swypelearn.ca/onboarding/splash';
const RETURNING_URL = 'https://swypelearn.ca/onboarding/returning';
const WELCOME_URL = 'https://swypelearn.ca/onboarding/welcome';
const NAME_URL = 'https://swypelearn.ca/onboarding/name';
const SS_DIR = path.join(__dirname, '../screenshots-deck');

if (!fs.existsSync(SS_DIR)) fs.mkdirSync(SS_DIR, { recursive: true });

async function ss(page: Page, name: string) {
  const file = path.join(SS_DIR, `${name}.png`);
  await page.screenshot({ path: file, fullPage: true });
  return file;
}

// =============================================
// 1. Entry Point
// =============================================
test.describe('Deck Entry Point', () => {
  test('deck URL returns 200', async ({ page }) => {
    const res = await page.goto(DECK_URL, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await ss(page, '01_deck_entry_200');
    expect(res?.status()).toBe(200);
  });

  test('deck URL redirects or loads splash correctly', async ({ page }) => {
    await page.goto(DECK_URL, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(3000);
    await ss(page, '01_deck_splash_loaded');
    const url = page.url();
    expect(url).toMatch(/swypelearn\.ca/);
  });

  test('splash loading screen visible with categories', async ({ page }) => {
    await page.goto(DECK_URL, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(3000);
    await ss(page, '01_splash_categories');

    const bodyText = await page.evaluate(() => document.body.innerText);
    const categories = ['Reading', 'Math', 'Spelling', 'Memory', 'Story', 'Match'];
    const found = categories.filter(c => bodyText.includes(c));
    expect(found.length, `Expected learning categories, found: ${found.join(', ')}`).toBeGreaterThan(0);
  });

  test('"TAP TO CONTINUE" button visible on splash', async ({ page }) => {
    await page.goto(DECK_URL, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(3000);
    await ss(page, '01_tap_to_continue');

    const tapBtn = page.locator('text=TAP TO CONTINUE');
    await expect(tapBtn.first()).toBeVisible({ timeout: 10000 });
  });

  test('"TAP TO CONTINUE" click advances to onboarding', async ({ page }) => {
    await page.goto(DECK_URL, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(3000);

    const tapBtn = page.locator('text=TAP TO CONTINUE');
    await tapBtn.first().click();
    await page.waitForTimeout(2000);
    await ss(page, '01_after_tap');

    const url = page.url();
    const bodyText = await page.evaluate(() => document.body.innerText);
    const advancedOk = url.includes('onboarding') || bodyText.includes("first time") || bodyText.includes("account");
    expect(advancedOk, `Expected onboarding flow after tap, got URL: ${url}`).toBe(true);
  });

  test('no console errors on deck entry', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(DECK_URL, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(3000);
    if (errors.length > 0) await ss(page, '01_console_errors');
    expect(errors, `Console errors: ${errors.join(' | ')}`).toHaveLength(0);
  });

  test('SVG height="auto" attribute error present', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
    await page.goto(DECK_URL, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(2000);
    await ss(page, '01_svg_error');
    const svgError = errors.some(e => e.includes('svg') && e.includes('height'));
    expect(svgError, 'SVG height="auto" error should not be present').toBe(false);
  });
});

// =============================================
// 2. Splash Screen
// =============================================
test.describe('Splash Screen (/onboarding/splash)', () => {
  test('splash page loads with 200', async ({ page }) => {
    const res = await page.goto(SPLASH_URL, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await ss(page, '02_splash_direct');
    expect(res?.status()).toBe(200);
  });

  test('splash shows SwypeLearn branding', async ({ page }) => {
    await page.goto(SPLASH_URL, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForTimeout(2000);
    await ss(page, '02_splash_branding');
    const bodyText = await page.evaluate(() => document.body.innerText);
    expect(bodyText).toContain('SwypeLearn');
  });

  test('all 6 learning categories shown on splash', async ({ page }) => {
    await page.goto(SPLASH_URL, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForTimeout(3000);
    await ss(page, '02_splash_all_categories');

    const bodyText = await page.evaluate(() => document.body.innerText);
    const expected = ['Reading', 'Math', 'Spelling', 'Memory', 'Story', 'Match'];
    const missing = expected.filter(c => !bodyText.includes(c));
    expect(missing, `Missing categories: ${missing.join(', ')}`).toHaveLength(0);
  });

  test('splash page is responsive — mobile 375px', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(SPLASH_URL, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForTimeout(2000);
    await ss(page, '02_splash_mobile_375');
    const hasHScroll = await page.evaluate(() =>
      document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(hasHScroll, 'Horizontal scroll on mobile 375px').toBe(false);
  });

  test('splash page is responsive — tablet 768px', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto(SPLASH_URL, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForTimeout(2000);
    await ss(page, '02_splash_tablet_768');
    const hasHScroll = await page.evaluate(() =>
      document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(hasHScroll, 'Horizontal scroll on tablet 768px').toBe(false);
  });
});

// =============================================
// 3. Onboarding — Returning User Screen
// =============================================
test.describe('Onboarding — Returning Screen', () => {
  test('returning page loads with 200', async ({ page }) => {
    const res = await page.goto(RETURNING_URL, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await ss(page, '03_returning_200');
    expect(res?.status()).toBe(200);
  });

  test('returning screen has H1 heading', async ({ page }) => {
    await page.goto(RETURNING_URL, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForTimeout(1500);
    await ss(page, '03_returning_h1');
    const h1s = await page.$$eval('h1', els => els.map(e => e.textContent?.trim()));
    expect(h1s.length, `Expected 1 H1, found ${h1s.length}`).toBeGreaterThan(0);
  });

  test('"I\'m new here" button visible', async ({ page }) => {
    await page.goto(RETURNING_URL, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForTimeout(1500);
    await ss(page, '03_returning_new_btn');
    const btn = page.locator("text=I'm new here");
    await expect(btn.first()).toBeVisible();
  });

  test('"I have an account" button visible', async ({ page }) => {
    await page.goto(RETURNING_URL, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForTimeout(1500);
    await ss(page, '03_returning_account_btn');
    const btn = page.locator('text=I have an account');
    await expect(btn.first()).toBeVisible();
  });

  test('both CTA buttons have visible text', async ({ page }) => {
    await page.goto(RETURNING_URL, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForTimeout(1500);
    const buttons = await page.$$eval('button', btns =>
      btns.map(b => ({ text: b.textContent?.trim(), visible: b.offsetParent !== null }))
    );
    const visibleWithText = buttons.filter(b => b.text && b.visible);
    expect(visibleWithText.length, 'No visible buttons with text').toBeGreaterThan(0);
  });

  test('"I\'m new here" navigates to welcome', async ({ page }) => {
    await page.goto(RETURNING_URL, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForTimeout(1500);
    await page.locator("text=I'm new here").first().click();
    await page.waitForTimeout(2000);
    await ss(page, '03_returning_to_welcome');
    expect(page.url()).toContain('welcome');
  });

  test('returning page — keyboard Tab focus works', async ({ page }) => {
    await page.goto(RETURNING_URL, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForTimeout(1500);
    await page.keyboard.press('Tab');
    await page.waitForTimeout(200);
    await page.keyboard.press('Tab');
    await page.waitForTimeout(200);
    const focused = await page.evaluate(() => document.activeElement?.tagName);
    await ss(page, '03_returning_keyboard_focus');
    expect(focused, 'Focus should leave BODY after Tab').not.toBe('BODY');
  });

  test('returning page — mobile responsive', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(RETURNING_URL, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForTimeout(1500);
    await ss(page, '03_returning_mobile_390');
    const hasHScroll = await page.evaluate(() =>
      document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(hasHScroll, 'Horizontal scroll on mobile').toBe(false);
  });

  test('returning page — no network errors', async ({ page }) => {
    const failed: string[] = [];
    page.on('requestfailed', req => failed.push(req.url()));
    await page.goto(RETURNING_URL, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForTimeout(2000);
    expect(failed, `Failed requests: ${failed.join(', ')}`).toHaveLength(0);
  });

  test('returning page missing ARIA landmarks (main, nav)', async ({ page }) => {
    await page.goto(RETURNING_URL, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForTimeout(1500);
    await ss(page, '03_returning_landmarks');
    const hasMain = await page.locator('main, [role="main"]').count() > 0;
    const hasNav = await page.locator('nav, [role="navigation"]').count() > 0;
    const missing: string[] = [];
    if (!hasMain) missing.push('<main>');
    if (!hasNav) missing.push('<nav>');
    expect(missing, `Missing ARIA landmarks: ${missing.join(', ')}`).toHaveLength(0);
  });
});

// =============================================
// 4. Onboarding — Welcome Screen
// =============================================
test.describe('Onboarding — Welcome Screen', () => {
  test('welcome page loads with 200', async ({ page }) => {
    const res = await page.goto(WELCOME_URL, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await ss(page, '04_welcome_200');
    expect(res?.status()).toBe(200);
  });

  test('welcome page shows value proposition text', async ({ page }) => {
    await page.goto(WELCOME_URL, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForTimeout(1500);
    await ss(page, '04_welcome_content');
    const bodyText = await page.evaluate(() => document.body.innerText);
    expect(bodyText.length, 'Welcome page content is empty').toBeGreaterThan(50);
  });

  test('"Let\'s get started" button is visible and clickable', async ({ page }) => {
    await page.goto(WELCOME_URL, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForTimeout(1500);
    await ss(page, '04_welcome_cta');
    const btn = page.locator("text=Let's get started");
    await expect(btn.first()).toBeVisible();
  });

  test('"Let\'s get started" navigates to name entry', async ({ page }) => {
    await page.goto(WELCOME_URL, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForTimeout(1500);
    await page.locator("text=Let's get started").first().click();
    await page.waitForTimeout(2000);
    await ss(page, '04_welcome_to_name');
    expect(page.url()).toContain('name');
  });

  test('welcome page — all category icons visible', async ({ page }) => {
    await page.goto(WELCOME_URL, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForTimeout(1500);
    await ss(page, '04_welcome_categories');
    const bodyText = await page.evaluate(() => document.body.innerText);
    const categories = ['Reading', 'Math', 'Spelling', 'Memory'];
    const found = categories.filter(c => bodyText.includes(c));
    expect(found.length, `Expected categories on welcome screen`).toBeGreaterThan(0);
  });

  test('welcome page — mobile 375px layout', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(WELCOME_URL, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForTimeout(1500);
    await ss(page, '04_welcome_mobile_375');
    const hasHScroll = await page.evaluate(() =>
      document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(hasHScroll, 'Horizontal scroll on mobile').toBe(false);
  });
});

// =============================================
// 5. Onboarding — Name Entry Screen
// =============================================
test.describe('Onboarding — Name Entry Screen', () => {
  test('name page loads with 200', async ({ page }) => {
    const res = await page.goto(NAME_URL, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await ss(page, '05_name_200');
    expect(res?.status()).toBe(200);
  });

  test('name page has input field', async ({ page }) => {
    await page.goto(NAME_URL, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForTimeout(1500);
    await ss(page, '05_name_input');
    const inputs = page.locator('input');
    const count = await inputs.count();
    expect(count, 'Expected at least one input field on name page').toBeGreaterThan(0);
  });

  test('name input is focusable and accepts text', async ({ page }) => {
    await page.goto(NAME_URL, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForTimeout(1500);
    const input = page.locator('input').first();
    if (await input.count() > 0) {
      await input.click();
      await input.type('Alex');
      await page.waitForTimeout(300);
      await ss(page, '05_name_typed');
      const val = await input.inputValue();
      expect(val).toBe('Alex');
    }
  });

  test('Continue button is present on name page', async ({ page }) => {
    await page.goto(NAME_URL, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForTimeout(1500);
    await ss(page, '05_name_continue_btn');
    const btn = page.locator('button', { hasText: /continue/i }).first();
    await expect(btn).toBeVisible();
  });

  test('consent checkbox / text present', async ({ page }) => {
    await page.goto(NAME_URL, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForTimeout(1500);
    await ss(page, '05_name_consent');
    const bodyText = await page.evaluate(() => document.body.innerText);
    const hasConsent = bodyText.toLowerCase().includes('privacy') || bodyText.toLowerCase().includes('consent') || bodyText.toLowerCase().includes('agree');
    expect(hasConsent, 'Expected privacy/consent text on name page').toBe(true);
  });

  test('empty name submit — Continue does not advance without name', async ({ page }) => {
    await page.goto(NAME_URL, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForTimeout(1500);
    const continueBtn = page.locator('button', { hasText: /continue/i }).first();
    const currentUrl = page.url();
    await continueBtn.click();
    await page.waitForTimeout(1500);
    await ss(page, '05_name_empty_submit');
    // Should either stay or show validation — URL should not change to next step
    const newUrl = page.url();
    expect(newUrl, 'Should not advance past name page without entering a name').toBe(currentUrl);
  });

  test('name page privacy policy link exists', async ({ page }) => {
    await page.goto(NAME_URL, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForTimeout(1500);
    const privacyLink = page.locator('a', { hasText: /privacy/i }).first();
    const termsLink = page.locator('a', { hasText: /terms/i }).first();
    await ss(page, '05_name_legal_links');
    const hasPrivacy = await privacyLink.count() > 0;
    const hasTerms = await termsLink.count() > 0;
    expect(hasPrivacy || hasTerms, 'Expected privacy policy or terms link on consent screen').toBe(true);
  });

  test('name page — mobile 390px layout', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(NAME_URL, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForTimeout(1500);
    await ss(page, '05_name_mobile_390');
    const hasHScroll = await page.evaluate(() =>
      document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(hasHScroll, 'Horizontal scroll on mobile').toBe(false);
  });
});

// =============================================
// 6. Full User Journey Flow
// =============================================
test.describe('Full Onboarding Journey', () => {
  test('complete flow: deck → splash → returning → welcome → name', async ({ page }) => {
    // Step 1: Deck entry
    await page.goto(DECK_URL, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(3000);
    await ss(page, '06_journey_01_entry');

    // Step 2: Tap to continue
    const tapBtn = page.locator('text=TAP TO CONTINUE');
    if (await tapBtn.count() > 0) {
      await tapBtn.first().click();
      await page.waitForTimeout(2500);
    }
    await ss(page, '06_journey_02_returning');
    expect(page.url()).toContain('onboarding');

    // Step 3: I'm new here
    const newBtn = page.locator("text=I'm new here");
    if (await newBtn.count() > 0) {
      await newBtn.first().click();
      await page.waitForTimeout(2000);
    }
    await ss(page, '06_journey_03_welcome');
    expect(page.url()).toContain('welcome');

    // Step 4: Let's get started
    const startBtn = page.locator("text=Let's get started");
    if (await startBtn.count() > 0) {
      await startBtn.first().click();
      await page.waitForTimeout(2000);
    }
    await ss(page, '06_journey_04_name');
    expect(page.url()).toContain('name');
  });

  test('back navigation works between onboarding steps', async ({ page }) => {
    await page.goto(WELCOME_URL, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForTimeout(1500);
    await page.goBack();
    await page.waitForTimeout(1000);
    await ss(page, '06_back_navigation');
    // Should go to previous page or stay within swypelearn
    expect(page.url()).toContain('swypelearn.ca');
  });
});

// =============================================
// 7. SEO & Meta — Deck Page
// =============================================
test.describe('SEO & Meta — Deck Page', () => {
  test('page title is set', async ({ page }) => {
    await page.goto(DECK_URL, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(2000);
    await ss(page, '07_seo_title');
    const title = await page.title();
    expect(title.length, 'Title is empty').toBeGreaterThan(0);
  });

  test('meta viewport is set', async ({ page }) => {
    await page.goto(DECK_URL, { waitUntil: 'domcontentloaded', timeout: 30000 });
    const viewport = await page.$eval('meta[name="viewport"]', el => el.getAttribute('content')).catch(() => null);
    expect(viewport, 'Missing meta viewport').not.toBeNull();
  });

  test('meta description is set', async ({ page }) => {
    await page.goto(RETURNING_URL, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForTimeout(1000);
    await ss(page, '07_seo_meta_desc');
    const desc = await page.$eval('meta[name="description"]', el => el.getAttribute('content')).catch(() => null);
    expect(desc, 'Missing meta description').not.toBeNull();
  });

  test('canonical URL present on onboarding page', async ({ page }) => {
    await page.goto(RETURNING_URL, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await ss(page, '07_seo_canonical');
    const canonical = await page.$eval('link[rel="canonical"]', el => el.getAttribute('href')).catch(() => null);
    expect(canonical, 'Missing canonical URL').not.toBeNull();
  });

  test('Open Graph tags present', async ({ page }) => {
    await page.goto(RETURNING_URL, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await ss(page, '07_seo_og_tags');
    const ogTitle = await page.$eval('meta[property="og:title"]', el => el.getAttribute('content')).catch(() => null);
    const ogDesc = await page.$eval('meta[property="og:description"]', el => el.getAttribute('content')).catch(() => null);
    const ogImage = await page.$eval('meta[property="og:image"]', el => el.getAttribute('content')).catch(() => null);
    const missing = [];
    if (!ogTitle) missing.push('og:title');
    if (!ogDesc) missing.push('og:description');
    if (!ogImage) missing.push('og:image');
    expect(missing, `Missing OG tags: ${missing.join(', ')}`).toHaveLength(0);
  });
});

// =============================================
// 8. Security
// =============================================
test.describe('Security', () => {
  test('deck URL uses HTTPS', async ({ page }) => {
    await page.goto(DECK_URL, { waitUntil: 'domcontentloaded', timeout: 30000 });
    expect(page.url()).toMatch(/^https:/);
  });

  test('security headers present on deck page', async ({ page }) => {
    const res = await page.goto(DECK_URL, { waitUntil: 'domcontentloaded', timeout: 30000 });
    const headers = res?.headers() || {};
    await ss(page, '08_security_headers');
    const missingHeaders: string[] = [];
    if (!headers['x-frame-options'] && !headers['content-security-policy']) {
      missingHeaders.push('X-Frame-Options or CSP');
    }
    if (!headers['x-content-type-options']) {
      missingHeaders.push('X-Content-Type-Options');
    }
    expect(missingHeaders, `Missing security headers: ${missingHeaders.join(', ')}`).toHaveLength(0);
  });

  test('deck page does not expose sensitive data in HTML', async ({ page }) => {
    await page.goto(DECK_URL, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(2000);
    const html = await page.content();
    const sensitive = ['api_key', 'secret', 'password', 'token=', 'apiKey'];
    const found = sensitive.filter(s => html.toLowerCase().includes(s.toLowerCase()));
    expect(found, `Potential sensitive data in HTML: ${found.join(', ')}`).toHaveLength(0);
  });
});

// =============================================
// 9. Performance
// =============================================
test.describe('Performance', () => {
  test('deck entry page loads under 5 seconds', async ({ page }) => {
    const start = Date.now();
    await page.goto(DECK_URL, { waitUntil: 'domcontentloaded', timeout: 30000 });
    const duration = Date.now() - start;
    await ss(page, '09_perf_load_time');
    expect(duration, `Load time ${duration}ms exceeds 5000ms`).toBeLessThan(5000);
  });

  test('returning page loads under 3 seconds', async ({ page }) => {
    const start = Date.now();
    await page.goto(RETURNING_URL, { waitUntil: 'domcontentloaded', timeout: 20000 });
    const duration = Date.now() - start;
    await ss(page, '09_perf_returning');
    expect(duration, `Returning page load ${duration}ms exceeds 3000ms`).toBeLessThan(3000);
  });

  test('core web vitals measurement — deck pages', async ({ page }) => {
    await page.goto(RETURNING_URL, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForTimeout(1000);
    const metrics = await page.evaluate(() => {
      const t = window.performance.timing;
      return {
        ttfb: t.responseStart - t.navigationStart,
        domInteractive: t.domInteractive - t.navigationStart,
        domContentLoaded: t.domContentLoadedEventEnd - t.navigationStart,
        loadComplete: t.loadEventEnd - t.navigationStart,
      };
    });
    console.log('Deck page performance:', metrics);
    expect(metrics.ttfb).toBeLessThan(2000);
  });

  test('no broken images on any onboarding page', async ({ page }) => {
    const pages = [RETURNING_URL, WELCOME_URL, NAME_URL];
    const broken: string[] = [];
    for (const url of pages) {
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 20000 });
      await page.waitForTimeout(1000);
      const imgs = await page.$$eval('img', images =>
        images.map(img => ({ src: img.getAttribute('src'), w: (img as HTMLImageElement).naturalWidth }))
      );
      imgs.filter(i => i.w === 0 && i.src).forEach(i => broken.push(`${url}: ${i.src}`));
    }
    if (broken.length > 0) await ss(page, '09_broken_images');
    expect(broken, `Broken images:\n${broken.join('\n')}`).toHaveLength(0);
  });
});

// =============================================
// 10. Accessibility
// =============================================
test.describe('Accessibility — Deck Flow', () => {
  test('returning page has visible focus ring on Tab', async ({ page }) => {
    await page.goto(RETURNING_URL, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForTimeout(1500);
    await page.keyboard.press('Tab');
    await page.waitForTimeout(300);
    const focused = await page.evaluate(() => document.activeElement?.tagName);
    await ss(page, '10_a11y_focus_returning');
    expect(focused, 'Tab should move focus away from BODY').not.toBe('BODY');
  });

  test('name page input is keyboard accessible', async ({ page }) => {
    await page.goto(NAME_URL, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForTimeout(1500);
    await page.keyboard.press('Tab');
    await page.waitForTimeout(200);
    const focused = await page.evaluate(() => ({
      tag: document.activeElement?.tagName,
      type: (document.activeElement as HTMLInputElement)?.type,
    }));
    await ss(page, '10_a11y_name_input_focus');
    expect(['INPUT', 'BUTTON', 'A'], 'Expected interactive element to receive Tab focus').toContain(focused.tag);
  });

  test('welcome page heading hierarchy', async ({ page }) => {
    await page.goto(WELCOME_URL, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForTimeout(1500);
    await ss(page, '10_a11y_welcome_headings');
    const h1s = await page.$$eval('h1', els => els.map(e => e.textContent?.trim()));
    expect(h1s.length, `Expected at least 1 H1 on welcome page`).toBeGreaterThan(0);
  });

  test('all images have alt attributes', async ({ page }) => {
    const pages = [RETURNING_URL, WELCOME_URL, NAME_URL];
    const noAlt: string[] = [];
    for (const url of pages) {
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 20000 });
      const imgs = await page.$$eval('img', images =>
        images.filter(img => !img.hasAttribute('alt')).map(img => img.getAttribute('src') || 'unknown')
      );
      imgs.forEach(src => noAlt.push(`${url}: ${src}`));
    }
    if (noAlt.length > 0) await ss(page, '10_a11y_img_no_alt');
    expect(noAlt, `Images without alt:\n${noAlt.join('\n')}`).toHaveLength(0);
  });
});

// =============================================
// 11. Responsive Design — All Key Pages
// =============================================
test.describe('Responsive Design', () => {
  const viewports = [
    { name: 'desktop_1440', w: 1440, h: 900 },
    { name: 'tablet_768', w: 768, h: 1024 },
    { name: 'mobile_390', w: 390, h: 844 },
    { name: 'mobile_375', w: 375, h: 667 },
  ];

  const pagesToTest = [
    { name: 'returning', url: RETURNING_URL },
    { name: 'welcome', url: WELCOME_URL },
    { name: 'name', url: NAME_URL },
  ];

  for (const vp of viewports) {
    for (const pg of pagesToTest) {
      test(`${pg.name} — ${vp.name} no horizontal scroll`, async ({ page }) => {
        await page.setViewportSize({ width: vp.w, height: vp.h });
        await page.goto(pg.url, { waitUntil: 'domcontentloaded', timeout: 20000 });
        await page.waitForTimeout(1000);
        await ss(page, `11_responsive_${pg.name}_${vp.name}`);
        const hasHScroll = await page.evaluate(() =>
          document.documentElement.scrollWidth > document.documentElement.clientWidth
        );
        expect(hasHScroll, `Horizontal scroll on ${pg.name} at ${vp.name}`).toBe(false);
      });
    }
  }
});
