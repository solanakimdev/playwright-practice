const fs = require('fs');
const path = require('path');

const screenshotDir = './screenshots';
const screenshots = {};

fs.readdirSync(screenshotDir).forEach(file => {
  if (file.endsWith('.png')) {
    const name = path.basename(file, '.png');
    const data = fs.readFileSync(path.join(screenshotDir, file));
    screenshots[name] = data.toString('base64');
  }
});

const testResultDirs = [
  'test-results/swypelearn-qa-Homepage-페이지-로드-및-기본-요소-chromium',
  'test-results/swypelearn-qa-Navigation-네비게이션-바-표시-chromium',
  'test-results/swypelearn-qa-Accessibility-키보드-네비게이션-가능-chromium',
  'test-results/swypelearn-qa-Accessibility-ARIA-역할-및-랜드마크-chromium',
  'test-results/swypelearn-qa-SEO-H1-태그-존재-및-유일성-chromium',
  'test-results/swypelearn-qa-SEO-Open-Graph-태그-chromium',
  'test-results/swypelearn-qa-Security-보안-헤더-확인-chromium',
  'test-results/swypelearn-qa-Content-푸터-존재-및-콘텐츠-chromium',
];

for (const dir of testResultDirs) {
  const failedShot = path.join(dir, 'test-failed-1.png');
  const dirName = path.basename(dir).replace('-chromium', '');
  if (fs.existsSync(failedShot)) {
    const data = fs.readFileSync(failedShot);
    screenshots['tr_' + dirName] = data.toString('base64');
  }
}

function img(key, caption) {
  if (!screenshots[key]) return `<span class="no-screenshot">No screenshot available</span>`;
  return `<figure>
    <img src="data:image/png;base64,${screenshots[key]}" alt="${caption}" loading="lazy" onclick="openModal(this)">
    <figcaption>${caption}</figcaption>
  </figure>`;
}

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>QA Report — swypelearn.ca</title>
<style>
  :root {
    --red: #e53e3e;
    --orange: #dd6b20;
    --yellow: #d69e2e;
    --green: #38a169;
    --blue: #3182ce;
    --gray: #718096;
    --bg: #f7fafc;
    --card: #ffffff;
    --border: #e2e8f0;
    --text: #1a202c;
    --muted: #718096;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: var(--bg); color: var(--text); line-height: 1.6; }

  .header { background: linear-gradient(135deg, #1a202c 0%, #2d3748 100%); color: white; padding: 40px; }
  .header h1 { font-size: 2rem; margin-bottom: 8px; }
  .header .subtitle { opacity: 0.7; font-size: 1rem; }
  .header .meta { display: flex; gap: 24px; margin-top: 20px; flex-wrap: wrap; }
  .header .meta-item { display: flex; flex-direction: column; }
  .header .meta-item .label { font-size: 0.75rem; opacity: 0.6; text-transform: uppercase; letter-spacing: 1px; }
  .header .meta-item .value { font-size: 1.1rem; font-weight: 600; }

  .summary-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 16px; padding: 24px 40px; }
  .summary-card { background: var(--card); border-radius: 12px; padding: 20px; border-left: 4px solid; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
  .summary-card .num { font-size: 2.5rem; font-weight: 700; }
  .summary-card .label { font-size: 0.85rem; color: var(--muted); margin-top: 4px; }
  .card-total { border-color: var(--blue); }
  .card-total .num { color: var(--blue); }
  .card-pass { border-color: var(--green); }
  .card-pass .num { color: var(--green); }
  .card-fail { border-color: var(--red); }
  .card-fail .num { color: var(--red); }
  .card-critical { border-color: #9b2c2c; }
  .card-critical .num { color: #9b2c2c; }
  .card-high { border-color: var(--orange); }
  .card-high .num { color: var(--orange); }
  .card-medium { border-color: var(--yellow); }
  .card-medium .num { color: var(--yellow); }

  .toc { background: var(--card); margin: 0 40px 24px; border-radius: 12px; padding: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
  .toc h2 { font-size: 1rem; color: var(--muted); text-transform: uppercase; letter-spacing: 1px; margin-bottom: 16px; }
  .toc-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 8px; }
  .toc a { display: flex; align-items: center; gap: 8px; padding: 8px 12px; border-radius: 6px; text-decoration: none; color: var(--text); border: 1px solid var(--border); transition: all 0.2s; font-size: 0.9rem; }
  .toc a:hover { background: var(--bg); }
  .toc a .sev { font-size: 0.75rem; padding: 2px 8px; border-radius: 20px; font-weight: 600; color: white; white-space: nowrap; }
  .sev-critical { background: #9b2c2c; }
  .sev-high { background: var(--orange); }
  .sev-medium { background: var(--yellow); color: #744210 !important; }
  .sev-info { background: var(--blue); }

  .section { margin: 0 40px 32px; }
  .section-header { font-size: 0.8rem; color: var(--muted); text-transform: uppercase; letter-spacing: 1px; font-weight: 600; padding: 8px 0; border-bottom: 2px solid var(--border); margin-bottom: 20px; }

  .bug-card { background: var(--card); border-radius: 12px; margin-bottom: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); overflow: hidden; border-top: 4px solid; }
  .bug-card.critical { border-color: #9b2c2c; }
  .bug-card.high { border-color: var(--orange); }
  .bug-card.medium { border-color: var(--yellow); }
  .bug-card.info { border-color: var(--blue); }

  .bug-header { display: flex; align-items: flex-start; gap: 16px; padding: 20px 24px; }
  .bug-num { font-size: 1.5rem; font-weight: 800; color: var(--muted); min-width: 48px; }
  .bug-title-block { flex: 1; }
  .bug-title { font-size: 1.15rem; font-weight: 700; margin-bottom: 6px; }
  .bug-tags { display: flex; gap: 8px; flex-wrap: wrap; }
  .tag { font-size: 0.75rem; padding: 2px 10px; border-radius: 20px; font-weight: 600; }
  .tag-category { background: #ebf8ff; color: #2b6cb0; }
  .tag-sev-critical { background: #fff5f5; color: #9b2c2c; border: 1px solid #fed7d7; }
  .tag-sev-high { background: #fffaf0; color: #c05621; border: 1px solid #feebc8; }
  .tag-sev-medium { background: #fffff0; color: #975a16; border: 1px solid #fefcbf; }
  .tag-pass { background: #f0fff4; color: #276749; border: 1px solid #c6f6d5; }

  .bug-body { padding: 0 24px 24px; }
  .bug-body h4 { font-size: 0.8rem; text-transform: uppercase; letter-spacing: 1px; color: var(--muted); margin: 16px 0 6px; }
  .bug-body p { font-size: 0.95rem; color: #2d3748; }
  .bug-body code { background: #f7fafc; border: 1px solid #e2e8f0; padding: 1px 6px; border-radius: 4px; font-size: 0.85rem; font-family: monospace; }
  .steps { list-style: none; counter-reset: steps; }
  .steps li { counter-increment: steps; padding: 4px 0 4px 32px; position: relative; font-size: 0.9rem; }
  .steps li::before { content: counter(steps); position: absolute; left: 0; top: 4px; width: 20px; height: 20px; border-radius: 50%; background: var(--blue); color: white; font-size: 0.75rem; font-weight: 700; display: flex; align-items: center; justify-content: center; }
  .solution-box { background: #f0fff4; border: 1px solid #c6f6d5; border-radius: 8px; padding: 12px 16px; margin-top: 8px; }
  .solution-box p { color: #276749; font-size: 0.9rem; }
  .improvement-box { background: #ebf8ff; border: 1px solid #bee3f8; border-radius: 8px; padding: 12px 16px; margin-top: 8px; }
  .improvement-box p { color: #2c5282; font-size: 0.9rem; }

  .screenshots { display: flex; gap: 12px; flex-wrap: wrap; margin-top: 12px; }
  .screenshots figure { margin: 0; }
  .screenshots img { max-width: 360px; width: 100%; border-radius: 8px; border: 1px solid var(--border); cursor: pointer; transition: transform 0.2s; display: block; }
  .screenshots img:hover { transform: scale(1.02); box-shadow: 0 4px 20px rgba(0,0,0,0.15); }
  .screenshots figcaption { font-size: 0.75rem; color: var(--muted); text-align: center; margin-top: 4px; }
  .no-screenshot { font-size: 0.85rem; color: var(--muted); font-style: italic; }

  .pass-section { margin: 0 40px 32px; background: var(--card); border-radius: 12px; padding: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
  .pass-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 8px; margin-top: 12px; }
  .pass-item { display: flex; align-items: center; gap: 8px; font-size: 0.9rem; padding: 6px 0; }
  .pass-icon { color: var(--green); font-size: 1.1rem; font-weight: 700; }

  .perf-section { margin: 0 40px 32px; background: var(--card); border-radius: 12px; padding: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
  .perf-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 16px; margin-top: 16px; }
  .perf-card { background: var(--bg); border-radius: 8px; padding: 16px; text-align: center; border: 1px solid var(--border); }
  .perf-card .value { font-size: 2rem; font-weight: 700; color: var(--green); }
  .perf-card .label { font-size: 0.8rem; color: var(--muted); margin-top: 4px; }

  .footer-bar { background: var(--card); border-top: 1px solid var(--border); padding: 24px 40px; margin-top: 40px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; }
  .footer-bar p { font-size: 0.85rem; color: var(--muted); }

  .modal { display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.85); z-index: 1000; justify-content: center; align-items: center; padding: 20px; }
  .modal.open { display: flex; }
  .modal img { max-width: 100%; max-height: 90vh; border-radius: 8px; box-shadow: 0 20px 60px rgba(0,0,0,0.5); }
  .modal-close { position: fixed; top: 20px; right: 24px; color: white; font-size: 2rem; cursor: pointer; background: none; border: none; line-height: 1; z-index: 1001; }

  @media (max-width: 768px) {
    .header, .summary-grid, .section, .toc, .pass-section, .perf-section, .footer-bar { padding-left: 20px; padding-right: 20px; }
    .section, .toc, .pass-section, .perf-section { margin-left: 16px; margin-right: 16px; }
    .header h1 { font-size: 1.5rem; }
  }
</style>
</head>
<body>

<div class="header">
  <h1>QA Test Report</h1>
  <div class="subtitle">swypelearn.ca — Automated Quality Assurance Results</div>
  <div class="meta">
    <div class="meta-item"><span class="label">Target URL</span><span class="value">https://swypelearn.ca</span></div>
    <div class="meta-item"><span class="label">Test Date</span><span class="value">2026-05-26</span></div>
    <div class="meta-item"><span class="label">Browser</span><span class="value">Chromium (Desktop)</span></div>
    <div class="meta-item"><span class="label">Tool</span><span class="value">Playwright v1.60.0</span></div>
    <div class="meta-item"><span class="label">Total Duration</span><span class="value">~111 seconds</span></div>
  </div>
</div>

<div class="summary-grid">
  <div class="summary-card card-total"><div class="num">39</div><div class="label">Total Tests</div></div>
  <div class="summary-card card-pass"><div class="num">28</div><div class="label">Passed</div></div>
  <div class="summary-card card-fail"><div class="num">11</div><div class="label">Failed</div></div>
  <div class="summary-card card-critical"><div class="num">2</div><div class="label">Critical</div></div>
  <div class="summary-card card-high"><div class="num">4</div><div class="label">High</div></div>
  <div class="summary-card card-medium"><div class="num">5</div><div class="label">Medium</div></div>
</div>

<div class="toc">
  <h2>Bug Index</h2>
  <div class="toc-grid">
    <a href="#bug1"><span class="sev sev-critical">#1 Critical</span> Page networkidle timeout</a>
    <a href="#bug3"><span class="sev sev-critical">#3 Critical</span> No semantic navigation elements</a>
    <a href="#bug2"><span class="sev sev-high">#2 High</span> SVG height="auto" console error</a>
    <a href="#bug4"><span class="sev sev-high">#4 High</span> Keyboard Tab focus not working</a>
    <a href="#bug5"><span class="sev sev-high">#5 High</span> Missing ARIA landmarks</a>
    <a href="#bug7"><span class="sev sev-high">#7 High</span> No H1 tag found</a>
    <a href="#bug6"><span class="sev sev-medium">#6 Medium</span> Missing canonical URL</a>
    <a href="#bug8"><span class="sev sev-medium">#8 Medium</span> All Open Graph meta tags missing</a>
    <a href="#bug9"><span class="sev sev-medium">#9 Medium</span> Missing security response headers</a>
    <a href="#bug10"><span class="sev sev-medium">#10 Medium</span> No semantic content sections</a>
    <a href="#bug11"><span class="sev sev-medium">#11 Medium</span> No footer element</a>
  </div>
</div>

<div class="section">
  <div class="section-header">Critical — Fix Immediately</div>

  <div class="bug-card critical" id="bug1">
    <div class="bug-header">
      <div class="bug-num">#1</div>
      <div class="bug-title-block">
        <div class="bug-title">Page networkidle Timeout (exceeds 30 seconds)</div>
        <div class="bug-tags">
          <span class="tag tag-category">Performance</span>
          <span class="tag tag-sev-critical">Critical</span>
        </div>
      </div>
    </div>
    <div class="bug-body">
      <h4>Issue</h4>
      <p>The page never reaches a network idle state, causing a 30-second timeout on <code>waitUntil: 'networkidle'</code>. This indicates ongoing background network activity — likely polling requests, websockets, or analytics scripts that fire continuously after page load.</p>
      <h4>Steps to Reproduce</h4>
      <ol class="steps">
        <li>Navigate to https://swypelearn.ca</li>
        <li>Open DevTools → Network tab</li>
        <li>Wait 30+ seconds after the page loads and observe ongoing requests</li>
        <li>Confirm that network activity never fully stops</li>
      </ol>
      <h4>Possible Solution</h4>
      <div class="solution-box"><p>Identify the persistent requests in the DevTools Network tab. Analytics or chat widgets (e.g. Google Analytics, Intercom) are likely culprits. Load analytics scripts with <code>async</code>/<code>defer</code> and remove or increase intervals for any unnecessary polling.</p></div>
      <h4>Improvement</h4>
      <div class="improvement-box"><p>Switch Playwright tests to <code>waitUntil: 'domcontentloaded'</code> or <code>'load'</code> as the idle condition, and track real TTI (Time to Interactive) via Core Web Vitals monitoring.</p></div>
      <h4>Screenshot</h4>
      <div class="screenshots">
        ${img('tr_swypelearn-qa-Homepage-페이지-로드-및-기본-요소', 'State at timeout')}
      </div>
    </div>
  </div>

  <div class="bug-card critical" id="bug3">
    <div class="bug-header">
      <div class="bug-num">#3</div>
      <div class="bug-title-block">
        <div class="bug-title">No Semantic Navigation Elements (&lt;nav&gt;, &lt;header&gt;)</div>
        <div class="bug-tags">
          <span class="tag tag-category">Accessibility</span>
          <span class="tag tag-category">HTML Semantics</span>
          <span class="tag tag-sev-critical">Critical</span>
        </div>
      </div>
    </div>
    <div class="bug-body">
      <h4>Issue</h4>
      <p>The page contains no <code>&lt;nav&gt;</code>, <code>&lt;header&gt;</code>, or <code>[role="navigation"]</code> elements. Screen reader users cannot identify or jump to the navigation region, and SEO crawlers cannot correctly map the site structure.</p>
      <h4>Steps to Reproduce</h4>
      <ol class="steps">
        <li>Navigate to https://swypelearn.ca</li>
        <li>Open DevTools → Elements tab</li>
        <li>Use Ctrl+F to search for "nav" and "header" tags</li>
        <li>Confirm that neither semantic tag exists in the DOM</li>
      </ol>
      <h4>Possible Solution</h4>
      <div class="solution-box"><p>Replace the <code>&lt;div&gt;</code> wrapping the navigation menu with <code>&lt;nav aria-label="Main navigation"&gt;</code>. Wrap the site's top area in a <code>&lt;header&gt;</code> element.</p></div>
      <h4>Improvement</h4>
      <div class="improvement-box"><p>Adopting the full set of HTML5 semantic elements (<code>header</code>, <code>nav</code>, <code>main</code>, <code>footer</code>, <code>section</code>, <code>article</code>) improves SEO, accessibility, and code readability in one pass.</p></div>
      <h4>Screenshot</h4>
      <div class="screenshots">
        ${img('02_navigation', 'Current state of the navigation area')}
        ${img('tr_swypelearn-qa-Navigation-네비게이션-바-표시', 'Test failure screenshot')}
      </div>
    </div>
  </div>
</div>

<div class="section">
  <div class="section-header">High — Fix as Soon as Possible</div>

  <div class="bug-card high" id="bug2">
    <div class="bug-header">
      <div class="bug-num">#2</div>
      <div class="bug-title-block">
        <div class="bug-title">SVG height="auto" Invalid Attribute — Browser Console Error</div>
        <div class="bug-tags">
          <span class="tag tag-category">HTML/SVG</span>
          <span class="tag tag-sev-high">High</span>
        </div>
      </div>
    </div>
    <div class="bug-body">
      <h4>Issue</h4>
      <p>The browser console throws <code>Error: &lt;svg&gt; attribute height: Expected length, "auto"</code>. The value <code>"auto"</code> is not a valid SVG presentation attribute (it is valid in CSS but not as an HTML attribute, which expects a numeric length or percentage). This can cause broken SVG rendering in some browsers, especially Firefox.</p>
      <h4>Steps to Reproduce</h4>
      <ol class="steps">
        <li>Navigate to https://swypelearn.ca</li>
        <li>Open DevTools → Console tab</li>
        <li>Observe the error: <code>Error: &lt;svg&gt; attribute height: Expected length, "auto"</code></li>
        <li>In the Elements tab, locate the offending SVG and inspect its height attribute</li>
      </ol>
      <h4>Possible Solution</h4>
      <div class="solution-box"><p>Remove <code>height="auto"</code> from the SVG markup and control the height via CSS (<code>svg { height: auto; }</code>). Alternatively, keep only a <code>viewBox</code> attribute on the SVG and let CSS handle sizing entirely.</p></div>
      <h4>Improvement</h4>
      <div class="improvement-box"><p>Apply <code>viewBox</code> plus CSS <code>width: 100%; height: auto;</code> to all SVGs. This makes them fully responsive and eliminates all validity warnings in one change.</p></div>
      <h4>Screenshot</h4>
      <div class="screenshots">
        ${img('01_console_errors', 'Console error visible on page load')}
      </div>
    </div>
  </div>

  <div class="bug-card high" id="bug4">
    <div class="bug-header">
      <div class="bug-num">#4</div>
      <div class="bug-title-block">
        <div class="bug-title">Keyboard Tab Focus Not Working — Critical Accessibility Failure</div>
        <div class="bug-tags">
          <span class="tag tag-category">Accessibility</span>
          <span class="tag tag-category">WCAG 2.1</span>
          <span class="tag tag-sev-high">High</span>
        </div>
      </div>
    </div>
    <div class="bug-body">
      <h4>Issue</h4>
      <p>Pressing Tab twice leaves focus on the <code>BODY</code> element — no interactive element (link or button) ever receives focus. Keyboard-only users (people with motor disabilities, power users) cannot navigate the page at all. This violates WCAG 2.1 Success Criterion 2.1.1 (Keyboard).</p>
      <h4>Steps to Reproduce</h4>
      <ol class="steps">
        <li>Navigate to https://swypelearn.ca</li>
        <li>Without using the mouse, press the Tab key</li>
        <li>Observe that no visible focus indicator (blue outline, etc.) appears on screen</li>
        <li>Continue pressing Tab — no element ever receives focus</li>
      </ol>
      <h4>Possible Solution</h4>
      <div class="solution-box"><p>1) Find any CSS rule that sets <code>outline: none</code> or <code>outline: 0</code> globally and replace it with <code>:focus-visible { outline: 2px solid #3182ce; outline-offset: 2px; }</code>. 2) Add <code>*:focus { outline: 2px solid #3182ce; outline-offset: 2px; }</code> as a global fallback. 3) Ensure all clickable non-standard elements have <code>tabindex="0"</code>.</p></div>
      <h4>Improvement</h4>
      <div class="improvement-box"><p>Add a "Skip to main content" link as the first focusable element on the page. Using <code>:focus-visible</code> instead of <code>:focus</code> hides the focus ring on mouse click while still showing it for keyboard users — best of both worlds.</p></div>
      <h4>Screenshot</h4>
      <div class="screenshots">
        ${img('08_keyboard_focus', 'Focus state after Tab press — stays on BODY')}
        ${img('tr_swypelearn-qa-Accessibility-키보드-네비게이션-가능', 'Test failure screenshot')}
      </div>
    </div>
  </div>

  <div class="bug-card high" id="bug5">
    <div class="bug-header">
      <div class="bug-num">#5</div>
      <div class="bug-title-block">
        <div class="bug-title">Missing ARIA Landmarks — No &lt;main&gt; or &lt;nav&gt;</div>
        <div class="bug-tags">
          <span class="tag tag-category">Accessibility</span>
          <span class="tag tag-category">WCAG 2.1</span>
          <span class="tag tag-sev-high">High</span>
        </div>
      </div>
    </div>
    <div class="bug-body">
      <h4>Issue</h4>
      <p>The page has no <code>&lt;main&gt;</code> landmark and no <code>&lt;nav&gt;</code> landmark. Screen reader users rely on landmark shortcuts (e.g. JAWS R key, NVDA F7) to jump between page regions quickly — without landmarks, the entire page must be read linearly. Violates WCAG 2.1 SC 1.3.6.</p>
      <h4>Steps to Reproduce</h4>
      <ol class="steps">
        <li>Navigate to https://swypelearn.ca</li>
        <li>Use NVDA + F7 or JAWS + R to list page landmarks</li>
        <li>Confirm that no navigation or main content landmark is listed</li>
        <li>Alternatively, inspect the Accessibility tree in Chrome DevTools</li>
      </ol>
      <h4>Possible Solution</h4>
      <div class="solution-box"><p>Wrap the primary content in <code>&lt;main&gt;</code>, the navigation in <code>&lt;nav&gt;</code>, and the bottom area in <code>&lt;footer&gt;</code>. If semantic elements cannot be used, add <code>role="main"</code> and <code>role="navigation"</code> to the appropriate containers.</p></div>
      <h4>Improvement</h4>
      <div class="improvement-box"><p>Integrate Axe DevTools or Lighthouse Accessibility audits into the CI/CD pipeline to catch accessibility regressions automatically on every deploy.</p></div>
      <h4>Screenshot</h4>
      <div class="screenshots">
        ${img('08_missing_landmarks', 'Page state showing missing landmarks')}
        ${img('tr_swypelearn-qa-Accessibility-ARIA-역할-및-랜드마크', 'Test failure screenshot')}
      </div>
    </div>
  </div>

  <div class="bug-card high" id="bug7">
    <div class="bug-header">
      <div class="bug-num">#7</div>
      <div class="bug-title-block">
        <div class="bug-title">No H1 Tag Found — Serious SEO and Document Structure Issue</div>
        <div class="bug-tags">
          <span class="tag tag-category">SEO</span>
          <span class="tag tag-category">HTML Semantics</span>
          <span class="tag tag-sev-high">High</span>
        </div>
      </div>
    </div>
    <div class="bug-body">
      <h4>Issue</h4>
      <p>Zero <code>&lt;h1&gt;</code> tags were detected on the homepage. The H1 is the single most important on-page signal for search engines to determine a page's topic, and the primary heading for screen readers. Without one, Google and other search engines struggle to rank the page appropriately.</p>
      <h4>Steps to Reproduce</h4>
      <ol class="steps">
        <li>Navigate to https://swypelearn.ca</li>
        <li>Open DevTools Console and run <code>document.querySelectorAll('h1').length</code></li>
        <li>Confirm the result is 0</li>
      </ol>
      <h4>Possible Solution</h4>
      <div class="solution-box"><p>Add a single <code>&lt;h1&gt;</code> containing the page's most important topic or brand name at the top of the main content area. If it should not be visually prominent, use a <code>visually-hidden</code> CSS class so it remains accessible to screen readers.</p></div>
      <h4>Improvement</h4>
      <div class="improvement-box"><p>Establish a correct heading hierarchy (H1 → H2 → H3) across all pages. Exactly one H1 per page is the recommended SEO and accessibility best practice.</p></div>
      <h4>Screenshot</h4>
      <div class="screenshots">
        ${img('09_no_h1', 'Page with no H1 tag')}
        ${img('tr_swypelearn-qa-SEO-H1-태그-존재-및-유일성', 'Test failure screenshot')}
      </div>
    </div>
  </div>
</div>

<div class="section">
  <div class="section-header">Medium — Plan and Fix</div>

  <div class="bug-card medium" id="bug6">
    <div class="bug-header">
      <div class="bug-num">#6</div>
      <div class="bug-title-block">
        <div class="bug-title">Missing Canonical URL Meta Tag</div>
        <div class="bug-tags">
          <span class="tag tag-category">SEO</span>
          <span class="tag tag-sev-medium">Medium</span>
        </div>
      </div>
    </div>
    <div class="bug-body">
      <h4>Issue</h4>
      <p>No <code>&lt;link rel="canonical" href="..."&gt;</code> tag is present. Without a canonical URL, search engines may treat variations of the same page (e.g. www vs non-www, HTTP vs HTTPS, trailing slash vs none) as duplicate content, splitting Page Authority across multiple URLs.</p>
      <h4>Steps to Reproduce</h4>
      <ol class="steps">
        <li>Navigate to https://swypelearn.ca</li>
        <li>Open DevTools → Elements and inspect the <code>&lt;head&gt;</code> section</li>
        <li>Confirm there is no <code>rel="canonical"</code> link tag</li>
      </ol>
      <h4>Possible Solution</h4>
      <div class="solution-box"><p>Add <code>&lt;link rel="canonical" href="https://swypelearn.ca/"&gt;</code> inside <code>&lt;head&gt;</code>. For Next.js projects, use <code>metadata.alternates.canonical</code>; for WordPress, the Yoast SEO plugin handles this automatically.</p></div>
      <h4>Screenshot</h4>
      <div class="screenshots">
        ${img('09_seo_missing_meta', 'SEO meta tag audit')}
        ${img('tr_swypelearn-qa-SEO-필수-메타-태그-존재', 'Test failure screenshot')}
      </div>
    </div>
  </div>

  <div class="bug-card medium" id="bug8">
    <div class="bug-header">
      <div class="bug-num">#8</div>
      <div class="bug-title-block">
        <div class="bug-title">All Open Graph Meta Tags Missing (og:title, og:description, og:image)</div>
        <div class="bug-tags">
          <span class="tag tag-category">SEO</span>
          <span class="tag tag-category">Social Media</span>
          <span class="tag tag-sev-medium">Medium</span>
        </div>
      </div>
    </div>
    <div class="bug-body">
      <h4>Issue</h4>
      <p>None of the Open Graph tags — <code>og:title</code>, <code>og:description</code>, or <code>og:image</code> — are present. When the URL is shared on Facebook, LinkedIn, Slack, or other platforms, no preview card is generated, or an incorrect/empty preview is shown. This directly reduces click-through rates from social sharing.</p>
      <h4>Steps to Reproduce</h4>
      <ol class="steps">
        <li>Paste https://swypelearn.ca into a Slack or Teams message</li>
        <li>Confirm that no link preview (title, description, image) is generated</li>
        <li>Alternatively, test with the Facebook Sharing Debugger tool</li>
      </ol>
      <h4>Possible Solution</h4>
      <div class="solution-box"><p>Add the following tags inside <code>&lt;head&gt;</code>:<br>
        <code>&lt;meta property="og:title" content="Swype Learn"&gt;</code><br>
        <code>&lt;meta property="og:description" content="..."&gt;</code><br>
        <code>&lt;meta property="og:image" content="https://swypelearn.ca/og-image.png"&gt;</code><br>
        <code>&lt;meta property="og:url" content="https://swypelearn.ca"&gt;</code></p></div>
      <h4>Improvement</h4>
      <div class="improvement-box"><p>Also add Twitter Card tags (<code>twitter:card</code>, <code>twitter:title</code>, etc.) to optimise sharing on Twitter/X. The recommended OG image size is 1200×630 px.</p></div>
      <h4>Screenshot</h4>
      <div class="screenshots">
        ${img('09_og_tags_missing', 'Page missing all OG tags')}
        ${img('tr_swypelearn-qa-SEO-Open-Graph-태그', 'Test failure screenshot')}
      </div>
    </div>
  </div>

  <div class="bug-card medium" id="bug9">
    <div class="bug-header">
      <div class="bug-num">#9</div>
      <div class="bug-title-block">
        <div class="bug-title">Missing Security HTTP Response Headers (X-Frame-Options, X-Content-Type-Options)</div>
        <div class="bug-tags">
          <span class="tag tag-category">Security</span>
          <span class="tag tag-sev-medium">Medium</span>
        </div>
      </div>
    </div>
    <div class="bug-body">
      <h4>Issue</h4>
      <p>The following security headers are absent from HTTP responses:</p>
      <ul style="margin: 8px 0 8px 20px; font-size: 0.9rem; color: #2d3748;">
        <li><code>X-Frame-Options</code> or <code>Content-Security-Policy</code> — protects against clickjacking attacks</li>
        <li><code>X-Content-Type-Options: nosniff</code> — prevents MIME-sniffing attacks</li>
      </ul>
      <p>Without these headers, a malicious site could embed this page in an iframe to carry out a clickjacking attack, and browsers may misinterpret content types in ways that open injection vectors.</p>
      <h4>Steps to Reproduce</h4>
      <ol class="steps">
        <li>Navigate to https://swypelearn.ca</li>
        <li>Open DevTools → Network → click the first request → Response Headers</li>
        <li>Confirm that X-Frame-Options, Content-Security-Policy, and X-Content-Type-Options are all absent</li>
      </ol>
      <h4>Possible Solution</h4>
      <div class="solution-box"><p>Add the following headers at the server or CDN level (Cloudflare, Vercel, Netlify, etc.):<br>
        <code>X-Frame-Options: SAMEORIGIN</code><br>
        <code>X-Content-Type-Options: nosniff</code><br>
        <code>Referrer-Policy: strict-origin-when-cross-origin</code></p></div>
      <h4>Improvement</h4>
      <div class="improvement-box"><p>Run a free audit at Mozilla Observatory (observatory.mozilla.org) for a full security header scorecard. Aim for an A+ grade by progressively rolling out a Content-Security-Policy as well.</p></div>
      <h4>Screenshot</h4>
      <div class="screenshots">
        ${img('10_security_headers', 'Response headers showing missing security headers')}
        ${img('tr_swypelearn-qa-Security-보안-헤더-확인', 'Test failure screenshot')}
      </div>
    </div>
  </div>

  <div class="bug-card medium" id="bug10">
    <div class="bug-header">
      <div class="bug-num">#10</div>
      <div class="bug-title-block">
        <div class="bug-title">No Semantic Content Section Elements (&lt;section&gt;, &lt;article&gt;)</div>
        <div class="bug-tags">
          <span class="tag tag-category">HTML Semantics</span>
          <span class="tag tag-category">SEO</span>
          <span class="tag tag-sev-medium">Medium</span>
        </div>
      </div>
    </div>
    <div class="bug-body">
      <h4>Issue</h4>
      <p>The page contains no <code>&lt;section&gt;</code> or <code>&lt;article&gt;</code> elements. All content blocks are wrapped only in <code>&lt;div&gt;</code>s, making it impossible for search engines and screen readers to understand the logical structure of the content.</p>
      <h4>Steps to Reproduce</h4>
      <ol class="steps">
        <li>Navigate to https://swypelearn.ca</li>
        <li>Run <code>document.querySelectorAll('section, article').length</code> in DevTools Console</li>
        <li>Confirm the result is 0</li>
      </ol>
      <h4>Possible Solution</h4>
      <div class="solution-box"><p>Replace generic <code>&lt;div&gt;</code> wrappers with <code>&lt;section&gt;</code> (for thematically grouped content) or <code>&lt;article&gt;</code> (for self-contained content). Each section should include a heading, even if visually hidden.</p></div>
      <h4>Screenshot</h4>
      <div class="screenshots">
        ${img('11_content_overview', 'Current page content structure')}
      </div>
    </div>
  </div>

  <div class="bug-card medium" id="bug11">
    <div class="bug-header">
      <div class="bug-num">#11</div>
      <div class="bug-title-block">
        <div class="bug-title">No &lt;footer&gt; Element</div>
        <div class="bug-tags">
          <span class="tag tag-category">HTML Semantics</span>
          <span class="tag tag-category">UX</span>
          <span class="tag tag-sev-medium">Medium</span>
        </div>
      </div>
    </div>
    <div class="bug-body">
      <h4>Issue</h4>
      <p>There is no <code>&lt;footer&gt;</code> HTML element on the page. Even if a footer-like area exists visually, without the semantic <code>&lt;footer&gt;</code> tag screen readers cannot identify it as a distinct region containing supplementary information (copyright, contact details, additional links).</p>
      <h4>Steps to Reproduce</h4>
      <ol class="steps">
        <li>Navigate to https://swypelearn.ca</li>
        <li>Scroll to the bottom of the page</li>
        <li>Run <code>document.querySelector('footer')</code> in DevTools Console</li>
        <li>Confirm the result is null</li>
      </ol>
      <h4>Possible Solution</h4>
      <div class="solution-box"><p>Replace or wrap the bottom container <code>&lt;div&gt;</code> with a <code>&lt;footer&gt;</code> element.</p></div>
      <h4>Screenshot</h4>
      <div class="screenshots">
        ${img('11_no_footer', 'Bottom of page — no footer element')}
        ${img('12_bottom_scroll', 'Full page bottom scroll')}
        ${img('tr_swypelearn-qa-Content-푸터-존재-및-콘텐츠', 'Test failure screenshot')}
      </div>
    </div>
  </div>
</div>

<div class="perf-section">
  <h3 style="font-size:1rem; color: #718096; text-transform: uppercase; letter-spacing:1px; margin-bottom:4px;">Performance Metrics</h3>
  <p style="font-size:0.9rem; color: #718096; margin-bottom:0;">Chrome DevTools Timing API — no cache</p>
  <div class="perf-grid">
    <div class="perf-card"><div class="value">167ms</div><div class="label">TTFB (First Byte)</div></div>
    <div class="perf-card"><div class="value">210ms</div><div class="label">DOM Interactive</div></div>
    <div class="perf-card"><div class="value">362ms</div><div class="label">DOM Content Loaded</div></div>
    <div class="perf-card"><div class="value">362ms</div><div class="label">Load Complete</div></div>
    <div class="perf-card" style="border: 2px solid #38a169;"><div class="value" style="color:#38a169">PASS</div><div class="label">Under 3s threshold</div></div>
  </div>
</div>

<div class="pass-section">
  <h3 style="font-size:1rem; color: #718096; text-transform: uppercase; letter-spacing:1px; margin-bottom:12px;">Passing Tests (28)</h3>
  <div class="pass-grid">
    <div class="pass-item"><span class="pass-icon">✓</span> Page title and meta tags present</div>
    <div class="pass-item"><span class="pass-icon">✓</span> No network errors</div>
    <div class="pass-item"><span class="pass-icon">✓</span> Logo click navigates to home</div>
    <div class="pass-item"><span class="pass-icon">✓</span> All navigation links work</div>
    <div class="pass-item"><span class="pass-icon">✓</span> Mobile hamburger menu</div>
    <div class="pass-item"><span class="pass-icon">✓</span> Desktop 1920px responsive layout</div>
    <div class="pass-item"><span class="pass-icon">✓</span> Desktop 1366px responsive layout</div>
    <div class="pass-item"><span class="pass-icon">✓</span> Tablet 768px responsive layout</div>
    <div class="pass-item"><span class="pass-icon">✓</span> Mobile 390px responsive layout</div>
    <div class="pass-item"><span class="pass-icon">✓</span> Mobile 375px responsive layout</div>
    <div class="pass-item"><span class="pass-icon">✓</span> No horizontal scroll (all viewports)</div>
    <div class="pass-item"><span class="pass-icon">✓</span> Internal links are valid</div>
    <div class="pass-item"><span class="pass-icon">✓</span> CTA buttons visible and clickable</div>
    <div class="pass-item"><span class="pass-icon">✓</span> No broken images</div>
    <div class="pass-item"><span class="pass-icon">✓</span> All images have alt attributes</div>
    <div class="pass-item"><span class="pass-icon">✓</span> Form element basic validation</div>
    <div class="pass-item"><span class="pass-icon">✓</span> Email validation works</div>
    <div class="pass-item"><span class="pass-icon">✓</span> Empty form submission handled</div>
    <div class="pass-item"><span class="pass-icon">✓</span> Page loads within 3 seconds</div>
    <div class="pass-item"><span class="pass-icon">✓</span> Core Web Vitals measured</div>
    <div class="pass-item"><span class="pass-icon">✓</span> Heading text is visible</div>
    <div class="pass-item"><span class="pass-icon">✓</span> Form labels properly connected</div>
    <div class="pass-item"><span class="pass-icon">✓</span> HTTPS in use</div>
    <div class="pass-item"><span class="pass-icon">✓</span> HTTP → HTTPS redirect works</div>
    <div class="pass-item"><span class="pass-icon">✓</span> No placeholder text found</div>
    <div class="pass-item"><span class="pass-icon">✓</span> Button hover states work</div>
    <div class="pass-item"><span class="pass-icon">✓</span> Page scroll behaviour normal</div>
    <div class="pass-item"><span class="pass-icon">✓</span> Key sub-pages accessible</div>
  </div>
</div>

<div class="section" style="margin-top: 32px;">
  <div class="section-header">Responsive Design Screenshots</div>
  <div class="screenshots" style="padding: 0;">
    ${img('03_responsive_desktop_1920', 'Desktop 1920px')}
    ${img('03_responsive_desktop_1366', 'Desktop 1366px')}
    ${img('03_responsive_tablet_768', 'Tablet 768px')}
    ${img('03_responsive_mobile_390', 'Mobile 390px')}
    ${img('03_responsive_mobile_375', 'Mobile 375px')}
  </div>
</div>

<div class="footer-bar">
  <p>Generated by: Playwright v1.60.0 + Claude Code — 2026-05-26</p>
  <p>Target: https://swypelearn.ca | 39 total tests | 11 failed | 28 passed</p>
</div>

<div class="modal" id="imgModal" onclick="closeModal()">
  <button class="modal-close" onclick="closeModal()">×</button>
  <img id="modalImg" src="" alt="Enlarged screenshot">
</div>

<script>
function openModal(img) {
  document.getElementById('modalImg').src = img.src;
  document.getElementById('imgModal').classList.add('open');
}
function closeModal() {
  document.getElementById('imgModal').classList.remove('open');
}
document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') closeModal();
});
</script>

</body>
</html>`;

fs.writeFileSync('./qa-report.html', html);
console.log('HTML report generated: qa-report.html (' + Math.round(html.length / 1024) + ' KB)');
