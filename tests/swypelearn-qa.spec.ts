import { test, expect, Page, Browser } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

const BASE_URL = 'https://swypelearn.ca';
const SCREENSHOT_DIR = path.join(__dirname, '../screenshots');

// Ensure screenshot directory exists
if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

async function takeScreenshot(page: Page, name: string): Promise<string> {
  const filename = `${name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.png`;
  const filepath = path.join(SCREENSHOT_DIR, filename);
  await page.screenshot({ path: filepath, fullPage: true });
  return filepath;
}

// =============================================
// 1. Homepage Tests
// =============================================
test.describe('Homepage', () => {
  test('페이지 로드 및 기본 요소', async ({ page }) => {
    const response = await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    expect(response?.status()).toBeLessThan(400);
    await takeScreenshot(page, '01_homepage_full');
  });

  test('타이틀 및 메타 태그', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    const title = await page.title();
    expect(title).not.toBe('');
    expect(title.length).toBeGreaterThan(0);

    const description = await page.$eval(
      'meta[name="description"]',
      (el) => el.getAttribute('content')
    ).catch(() => null);

    const ogTitle = await page.$eval(
      'meta[property="og:title"]',
      (el) => el.getAttribute('content')
    ).catch(() => null);
  });

  test('콘솔 에러 없음', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => {
      errors.push(err.message);
    });
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);
    if (errors.length > 0) {
      await takeScreenshot(page, '01_console_errors');
    }
    expect(errors, `콘솔 에러 발생: ${errors.join(', ')}`).toHaveLength(0);
  });

  test('네트워크 에러 없음', async ({ page }) => {
    const failedRequests: string[] = [];
    page.on('requestfailed', (request) => {
      failedRequests.push(`${request.url()} - ${request.failure()?.errorText}`);
    });
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);
    if (failedRequests.length > 0) {
      await takeScreenshot(page, '01_network_errors');
    }
    expect(failedRequests, `실패한 네트워크 요청: ${failedRequests.join(', ')}`).toHaveLength(0);
  });
});

// =============================================
// 2. Navigation Tests
// =============================================
test.describe('Navigation', () => {
  test('네비게이션 바 표시', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    const nav = page.locator('nav, header, [role="navigation"]').first();
    await takeScreenshot(page, '02_navigation');
    await expect(nav).toBeVisible();
  });

  test('로고 클릭 시 홈으로 이동', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    const logo = page.locator('header a[href="/"], header a[href="' + BASE_URL + '"], nav a[href="/"]').first();
    if (await logo.count() > 0) {
      await logo.click();
      await page.waitForLoadState('networkidle');
      expect(page.url()).toMatch(/swypelearn\.ca\/?$/);
    }
  });

  test('모든 네비게이션 링크 작동', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    const navLinks = await page.$$eval(
      'nav a, header a',
      (links) => links.map((link) => ({
        href: link.getAttribute('href'),
        text: link.textContent?.trim(),
      }))
    );

    const brokenLinks: string[] = [];
    for (const link of navLinks) {
      if (!link.href || link.href.startsWith('#') || link.href.startsWith('mailto:') || link.href.startsWith('tel:')) continue;

      const fullUrl = link.href.startsWith('http') ? link.href : `${BASE_URL}${link.href}`;
      try {
        const response = await page.goto(fullUrl, { waitUntil: 'domcontentloaded', timeout: 15000 });
        if (response && response.status() >= 400) {
          brokenLinks.push(`${link.text}: ${fullUrl} (${response.status()})`);
          await takeScreenshot(page, `02_broken_nav_${link.text}`);
        }
        await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
      } catch (e) {
        brokenLinks.push(`${link.text}: ${fullUrl} (timeout/error)`);
      }
    }
    expect(brokenLinks, `깨진 네비게이션 링크: ${brokenLinks.join(', ')}`).toHaveLength(0);
  });

  test('모바일 햄버거 메뉴', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    await takeScreenshot(page, '02_mobile_nav_closed');

    const hamburger = page.locator('[aria-label*="menu"], [class*="hamburger"], [class*="burger"], button[class*="mobile"]').first();
    if (await hamburger.count() > 0) {
      await hamburger.click();
      await page.waitForTimeout(500);
      await takeScreenshot(page, '02_mobile_nav_open');
    }
  });
});

// =============================================
// 3. Responsive Design Tests
// =============================================
test.describe('Responsive Design', () => {
  const viewports = [
    { name: 'desktop_1920', width: 1920, height: 1080 },
    { name: 'desktop_1366', width: 1366, height: 768 },
    { name: 'tablet_768', width: 768, height: 1024 },
    { name: 'mobile_390', width: 390, height: 844 },
    { name: 'mobile_375', width: 375, height: 667 },
  ];

  for (const vp of viewports) {
    test(`${vp.name} 뷰포트 레이아웃`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto(BASE_URL, { waitUntil: 'networkidle' });
      await page.waitForTimeout(1000);
      await takeScreenshot(page, `03_responsive_${vp.name}`);

      // 가로 스크롤 체크
      const hasHorizontalScroll = await page.evaluate(() => {
        return document.documentElement.scrollWidth > document.documentElement.clientWidth;
      });

      if (hasHorizontalScroll) {
        await takeScreenshot(page, `03_horizontal_scroll_${vp.name}`);
      }
      expect(hasHorizontalScroll, `${vp.name}에서 가로 스크롤 발생`).toBe(false);
    });
  }
});

// =============================================
// 4. Links & Buttons Tests
// =============================================
test.describe('Links and Buttons', () => {
  test('모든 내부 링크 유효성', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });

    const links = await page.$$eval('a[href]', (anchors) =>
      anchors
        .map((a) => ({ href: a.getAttribute('href'), text: a.textContent?.trim() }))
        .filter((l) => l.href && !l.href.startsWith('#') && !l.href.startsWith('mailto:') && !l.href.startsWith('tel:') && !l.href.startsWith('javascript:'))
    );

    const brokenLinks: string[] = [];
    const checked = new Set<string>();

    for (const link of links.slice(0, 30)) {
      const fullUrl = link.href!.startsWith('http') ? link.href! : `${BASE_URL}${link.href}`;
      if (checked.has(fullUrl)) continue;
      checked.add(fullUrl);

      try {
        const response = await page.request.get(fullUrl, { timeout: 10000 });
        if (response.status() >= 400) {
          brokenLinks.push(`"${link.text}" -> ${fullUrl} (${response.status()})`);
        }
      } catch (e) {
        brokenLinks.push(`"${link.text}" -> ${fullUrl} (error)`);
      }
    }

    if (brokenLinks.length > 0) {
      await takeScreenshot(page, '04_broken_links');
    }
    expect(brokenLinks, `깨진 링크:\n${brokenLinks.join('\n')}`).toHaveLength(0);
  });

  test('CTA 버튼 표시 및 클릭 가능', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    const ctaButtons = page.locator('button, a[class*="btn"], a[class*="button"], [class*="cta"]');
    const count = await ctaButtons.count();

    await takeScreenshot(page, '04_cta_buttons');

    if (count === 0) {
      // CTA 버튼이 없는 경우 확인
      await takeScreenshot(page, '04_no_cta_found');
    }

    for (let i = 0; i < Math.min(count, 5); i++) {
      const btn = ctaButtons.nth(i);
      await expect(btn).toBeVisible();
    }
  });
});

// =============================================
// 5. Images & Media Tests
// =============================================
test.describe('Images and Media', () => {
  test('이미지 로드 실패 없음', async ({ page }) => {
    const brokenImages: string[] = [];

    await page.goto(BASE_URL, { waitUntil: 'networkidle' });

    const images = await page.$$eval('img', (imgs) =>
      imgs.map((img) => ({
        src: img.getAttribute('src'),
        alt: img.getAttribute('alt'),
        naturalWidth: (img as HTMLImageElement).naturalWidth,
      }))
    );

    for (const img of images) {
      if (img.naturalWidth === 0 && img.src) {
        brokenImages.push(`src: ${img.src}, alt: ${img.alt}`);
      }
    }

    if (brokenImages.length > 0) {
      await takeScreenshot(page, '05_broken_images');
    }
    expect(brokenImages, `깨진 이미지:\n${brokenImages.join('\n')}`).toHaveLength(0);
  });

  test('이미지 alt 속성 존재', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });

    const imagesWithoutAlt = await page.$$eval('img', (imgs) =>
      imgs
        .filter((img) => !img.hasAttribute('alt') || img.getAttribute('alt') === null)
        .map((img) => img.getAttribute('src') || 'unknown src')
    );

    if (imagesWithoutAlt.length > 0) {
      await takeScreenshot(page, '05_images_no_alt');
    }
    expect(imagesWithoutAlt, `alt 없는 이미지: ${imagesWithoutAlt.join(', ')}`).toHaveLength(0);
  });
});

// =============================================
// 6. Forms Tests
// =============================================
test.describe('Forms', () => {
  test('폼 요소 감지 및 기본 검증', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });

    const forms = page.locator('form');
    const formCount = await forms.count();

    if (formCount > 0) {
      await takeScreenshot(page, '06_forms_found');

      for (let i = 0; i < formCount; i++) {
        const form = forms.nth(i);
        await expect(form).toBeVisible();

        const submitBtn = form.locator('[type="submit"], button[type="submit"]');
        if (await submitBtn.count() > 0) {
          await takeScreenshot(page, `06_form_${i}_submit_btn`);
        }
      }
    }
  });

  test('이메일 폼 유효성 검사', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });

    const emailInputs = page.locator('input[type="email"]');
    const count = await emailInputs.count();

    if (count > 0) {
      const emailInput = emailInputs.first();
      await emailInput.fill('invalid-email');

      const submitBtn = page.locator('[type="submit"], button[type="submit"]').first();
      if (await submitBtn.count() > 0) {
        await submitBtn.click();
        await page.waitForTimeout(500);
        await takeScreenshot(page, '06_email_validation');
      }
    }
  });

  test('빈 폼 제출 처리', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });

    const forms = page.locator('form');
    const formCount = await forms.count();

    if (formCount > 0) {
      const submitBtn = forms.first().locator('[type="submit"], button');
      if (await submitBtn.count() > 0) {
        await submitBtn.first().click();
        await page.waitForTimeout(1000);
        await takeScreenshot(page, '06_empty_form_submit');
      }
    }
  });
});

// =============================================
// 7. Performance Tests
// =============================================
test.describe('Performance', () => {
  test('페이지 로드 시간 3초 이내', async ({ page }) => {
    const startTime = Date.now();
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    const loadTime = Date.now() - startTime;

    if (loadTime > 3000) {
      await takeScreenshot(page, '07_slow_load');
    }
    expect(loadTime, `페이지 로드 시간: ${loadTime}ms (3000ms 초과)`).toBeLessThan(3000);
  });

  test('Core Web Vitals 측정', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });

    const metrics = await page.evaluate(() => {
      return new Promise((resolve) => {
        const result: Record<string, number> = {};

        if (window.performance) {
          const timing = window.performance.timing;
          result.domContentLoaded = timing.domContentLoadedEventEnd - timing.navigationStart;
          result.loadComplete = timing.loadEventEnd - timing.navigationStart;
          result.firstByte = timing.responseStart - timing.navigationStart;
          result.domInteractive = timing.domInteractive - timing.navigationStart;
        }

        resolve(result);
      });
    });

    console.log('Performance metrics:', metrics);
  });
});

// =============================================
// 8. Accessibility Tests
// =============================================
test.describe('Accessibility', () => {
  test('키보드 네비게이션 가능', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });

    await page.keyboard.press('Tab');
    await page.waitForTimeout(200);
    await page.keyboard.press('Tab');
    await page.waitForTimeout(200);

    const focusedElement = await page.evaluate(() => {
      const el = document.activeElement;
      return el ? el.tagName + (el.id ? '#' + el.id : '') : 'none';
    });

    await takeScreenshot(page, '08_keyboard_focus');
    expect(focusedElement).not.toBe('BODY');
  });

  test('색상 대비 기본 체크 - 헤더 텍스트 가시성', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });

    const headings = page.locator('h1, h2, h3');
    const count = await headings.count();

    for (let i = 0; i < Math.min(count, 3); i++) {
      await expect(headings.nth(i)).toBeVisible();
    }
    await takeScreenshot(page, '08_accessibility_headings');
  });

  test('ARIA 역할 및 랜드마크', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });

    const hasMain = await page.locator('main, [role="main"]').count() > 0;
    const hasNav = await page.locator('nav, [role="navigation"]').count() > 0;

    const missing: string[] = [];
    if (!hasMain) missing.push('main 랜드마크 없음');
    if (!hasNav) missing.push('navigation 랜드마크 없음');

    if (missing.length > 0) {
      await takeScreenshot(page, '08_missing_landmarks');
    }
    expect(missing, `접근성 랜드마크 누락: ${missing.join(', ')}`).toHaveLength(0);
  });

  test('폼 레이블 연결', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });

    const unlabeledInputs = await page.$$eval('input:not([type="hidden"]):not([type="submit"]):not([type="button"])', (inputs) => {
      return inputs
        .filter((input) => {
          const id = input.getAttribute('id');
          const hasLabel = id ? document.querySelector(`label[for="${id}"]`) !== null : false;
          const hasAriaLabel = input.hasAttribute('aria-label') || input.hasAttribute('aria-labelledby');
          const hasPlaceholder = input.hasAttribute('placeholder');
          return !hasLabel && !hasAriaLabel && !hasPlaceholder;
        })
        .map((input) => input.getAttribute('name') || input.getAttribute('type') || 'unknown');
    });

    if (unlabeledInputs.length > 0) {
      await takeScreenshot(page, '08_unlabeled_inputs');
    }
  });
});

// =============================================
// 9. SEO Tests
// =============================================
test.describe('SEO', () => {
  test('필수 메타 태그 존재', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });

    const title = await page.title();
    const description = await page.$eval('meta[name="description"]', el => el.getAttribute('content')).catch(() => null);
    const canonical = await page.$eval('link[rel="canonical"]', el => el.getAttribute('href')).catch(() => null);
    const viewport = await page.$eval('meta[name="viewport"]', el => el.getAttribute('content')).catch(() => null);

    const missing: string[] = [];
    if (!title || title.length === 0) missing.push('title');
    if (!description) missing.push('meta description');
    if (!canonical) missing.push('canonical URL');
    if (!viewport) missing.push('viewport meta');

    if (missing.length > 0) {
      await takeScreenshot(page, '09_seo_missing_meta');
    }
    expect(missing, `누락된 SEO 메타 태그: ${missing.join(', ')}`).toHaveLength(0);
  });

  test('H1 태그 존재 및 유일성', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });

    const h1s = await page.$$eval('h1', (els) => els.map((el) => el.textContent?.trim()));

    if (h1s.length === 0) {
      await takeScreenshot(page, '09_no_h1');
    }
    if (h1s.length > 1) {
      await takeScreenshot(page, '09_multiple_h1');
    }
    expect(h1s.length, `H1 태그 수: ${h1s.length} (정확히 1개여야 함)`).toBe(1);
  });

  test('Open Graph 태그', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });

    const ogTitle = await page.$eval('meta[property="og:title"]', el => el.getAttribute('content')).catch(() => null);
    const ogDescription = await page.$eval('meta[property="og:description"]', el => el.getAttribute('content')).catch(() => null);
    const ogImage = await page.$eval('meta[property="og:image"]', el => el.getAttribute('content')).catch(() => null);

    const missing: string[] = [];
    if (!ogTitle) missing.push('og:title');
    if (!ogDescription) missing.push('og:description');
    if (!ogImage) missing.push('og:image');

    if (missing.length > 0) {
      await takeScreenshot(page, '09_og_tags_missing');
    }
    expect(missing, `누락된 OG 태그: ${missing.join(', ')}`).toHaveLength(0);
  });
});

// =============================================
// 10. Security Tests
// =============================================
test.describe('Security', () => {
  test('HTTPS 사용', async ({ page }) => {
    const response = await page.goto(BASE_URL);
    expect(page.url()).toMatch(/^https:/);
  });

  test('HTTP -> HTTPS 리다이렉트', async ({ page }) => {
    const httpUrl = BASE_URL.replace('https://', 'http://');
    try {
      const response = await page.goto(httpUrl, { waitUntil: 'domcontentloaded' });
      expect(page.url()).toMatch(/^https:/);
    } catch (e) {
      // HTTPS only 사이트는 HTTP 접근 자체가 거부될 수 있음
    }
  });

  test('보안 헤더 확인', async ({ page }) => {
    const response = await page.goto(BASE_URL);
    const headers = response?.headers() || {};

    const missingHeaders: string[] = [];
    if (!headers['x-frame-options'] && !headers['content-security-policy']) {
      missingHeaders.push('X-Frame-Options 또는 CSP');
    }
    if (!headers['x-content-type-options']) {
      missingHeaders.push('X-Content-Type-Options');
    }

    if (missingHeaders.length > 0) {
      await takeScreenshot(page, '10_security_headers');
    }
    expect(missingHeaders, `누락된 보안 헤더: ${missingHeaders.join(', ')}`).toHaveLength(0);
  });
});

// =============================================
// 11. Content Tests
// =============================================
test.describe('Content', () => {
  test('주요 콘텐츠 섹션 표시', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    await takeScreenshot(page, '11_content_overview');

    const sections = page.locator('section, article, .section, [class*="section"]');
    const count = await sections.count();
    expect(count, '콘텐츠 섹션이 없음').toBeGreaterThan(0);
  });

  test('푸터 존재 및 콘텐츠', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });

    const footer = page.locator('footer');
    const hasFooter = await footer.count() > 0;

    if (!hasFooter) {
      await takeScreenshot(page, '11_no_footer');
    }

    expect(hasFooter, '푸터 없음').toBe(true);

    if (hasFooter) {
      await footer.scrollIntoViewIfNeeded();
      await takeScreenshot(page, '11_footer');
    }
  });

  test('깨진 텍스트 / placeholder 텍스트 없음', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });

    const bodyText = await page.textContent('body') || '';
    const placeholders = ['Lorem ipsum', 'placeholder', 'TODO', 'FIXME', 'COMING SOON', 'TBD'];
    const found: string[] = [];

    for (const ph of placeholders) {
      if (bodyText.toLowerCase().includes(ph.toLowerCase())) {
        found.push(ph);
      }
    }

    if (found.length > 0) {
      await takeScreenshot(page, '11_placeholder_text');
    }
    expect(found, `Placeholder 텍스트 발견: ${found.join(', ')}`).toHaveLength(0);
  });
});

// =============================================
// 12. Interactive Features Tests
// =============================================
test.describe('Interactive Features', () => {
  test('버튼 hover 상태', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });

    const buttons = page.locator('button, a[class*="btn"], a[class*="button"]');
    const count = await buttons.count();

    if (count > 0) {
      await buttons.first().hover();
      await page.waitForTimeout(300);
      await takeScreenshot(page, '12_button_hover');
    }
  });

  test('스크롤 동작', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });

    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight / 2));
    await page.waitForTimeout(500);
    await takeScreenshot(page, '12_mid_scroll');

    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(500);
    await takeScreenshot(page, '12_bottom_scroll');
  });

  test('모달/팝업 기능', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });

    const modalTriggers = page.locator('[data-modal], [data-toggle="modal"], [class*="modal-trigger"], [aria-haspopup="dialog"]');
    const count = await modalTriggers.count();

    if (count > 0) {
      await modalTriggers.first().click();
      await page.waitForTimeout(1000);
      await takeScreenshot(page, '12_modal_open');

      const closeBtn = page.locator('[aria-label="close"], [class*="close"], .modal-close');
      if (await closeBtn.count() > 0) {
        await closeBtn.first().click();
        await page.waitForTimeout(500);
        await takeScreenshot(page, '12_modal_closed');
      }
    }
  });
});

// =============================================
// 13. Sub Pages Tests
// =============================================
test.describe('Sub Pages', () => {
  test('주요 서브페이지 접근 가능', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });

    // 모든 내부 링크 수집
    const internalLinks = await page.$$eval('a[href]', (anchors, base) =>
      [...new Set(
        anchors
          .map((a) => a.getAttribute('href'))
          .filter((href): href is string =>
            !!href &&
            !href.startsWith('#') &&
            !href.startsWith('mailto:') &&
            !href.startsWith('tel:') &&
            !href.startsWith('javascript:') &&
            (href.startsWith('/') || href.includes('swypelearn.ca'))
          )
          .map((href) => href.startsWith('http') ? href : `${base}${href}`)
      )],
      BASE_URL
    );

    const failedPages: string[] = [];

    for (const url of internalLinks.slice(0, 10)) {
      try {
        const response = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 15000 });
        if (response && response.status() >= 400) {
          failedPages.push(`${url} (${response.status()})`);
          await takeScreenshot(page, `13_failed_page_${failedPages.length}`);
        } else {
          const pageName = url.replace(BASE_URL, '').replace(/\//g, '_') || '_home';
          await takeScreenshot(page, `13_subpage${pageName}`);
        }
        await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
      } catch (e) {
        failedPages.push(`${url} (timeout)`);
      }
    }

    expect(failedPages, `접근 불가 페이지:\n${failedPages.join('\n')}`).toHaveLength(0);
  });
});
