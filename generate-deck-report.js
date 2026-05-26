const fs = require('fs');
const path = require('path');

const screenshotDir = path.join(__dirname, 'screenshots-deck');
const screenshots = {};

if (fs.existsSync(screenshotDir)) {
  fs.readdirSync(screenshotDir).forEach(file => {
    if (file.endsWith('.png')) {
      const name = path.basename(file, '.png');
      screenshots[name] = fs.readFileSync(path.join(screenshotDir, file)).toString('base64');
    }
  });
}

function img(key, caption) {
  if (!screenshots[key]) return `<span class="no-screenshot">No screenshot available</span>`;
  return `<figure>
    <img src="data:image/png;base64,${screenshots[key]}" alt="${caption}" loading="lazy"
      style="max-width:100%;border:1px solid #ddd;border-radius:6px;cursor:pointer;"
      onclick="openModal(this.src,'${caption.replace(/'/g, "\\'")}')">
    <figcaption>${caption}</figcaption>
  </figure>`;
}

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>QA Report — SwypeLearn Deck / Audio Showcase Play</title>
<style>
  :root {
    --red: #dc2626; --orange: #ea580c; --yellow: #ca8a04;
    --green: #16a34a; --blue: #2563eb; --gray: #6b7280;
    --bg: #f8fafc; --card: #ffffff; --border: #e2e8f0;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: var(--bg); color: #1e293b; line-height: 1.6; }
  header { background: linear-gradient(135deg, #1e293b 0%, #334155 100%); color: white; padding: 40px 0; text-align: center; }
  header h1 { font-size: 2rem; font-weight: 700; margin-bottom: 8px; }
  header p { color: #94a3b8; font-size: 0.95rem; }
  .badge { display: inline-block; background: rgba(255,255,255,0.15); border-radius: 20px; padding: 4px 14px; font-size: 0.8rem; margin: 4px; }
  .container { max-width: 1100px; margin: 0 auto; padding: 0 24px; }
  .summary-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 16px; margin: 32px 0; }
  .stat-card { background: var(--card); border-radius: 12px; padding: 20px; text-align: center; box-shadow: 0 1px 4px rgba(0,0,0,.06); border-top: 4px solid var(--border); }
  .stat-card.total { border-color: var(--blue); }
  .stat-card.passed { border-color: var(--green); }
  .stat-card.failed { border-color: var(--red); }
  .stat-card.critical { border-color: var(--red); }
  .stat-card.high { border-color: var(--orange); }
  .stat-card.medium { border-color: var(--yellow); }
  .stat-card .num { font-size: 2.2rem; font-weight: 800; }
  .stat-card.total .num { color: var(--blue); }
  .stat-card.passed .num { color: var(--green); }
  .stat-card.failed .num { color: var(--red); }
  .stat-card.critical .num { color: var(--red); }
  .stat-card.high .num { color: var(--orange); }
  .stat-card.medium .num { color: var(--yellow); }
  .stat-card label { font-size: 0.75rem; color: var(--gray); text-transform: uppercase; letter-spacing: .05em; margin-top: 4px; display: block; }
  section { margin: 40px 0; }
  section > h2 { font-size: 1.4rem; font-weight: 700; border-bottom: 2px solid var(--border); padding-bottom: 10px; margin-bottom: 24px; }
  .bug-index { background: var(--card); border-radius: 12px; padding: 24px; box-shadow: 0 1px 4px rgba(0,0,0,.06); }
  .bug-index ul { list-style: none; display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 8px; }
  .bug-index ul li a { display: flex; align-items: center; gap: 10px; text-decoration: none; color: #1e293b; padding: 8px 10px; border-radius: 8px; transition: background .15s; }
  .bug-index ul li a:hover { background: #f1f5f9; }
  .bug-card { background: var(--card); border-radius: 12px; padding: 28px; margin-bottom: 28px; box-shadow: 0 1px 6px rgba(0,0,0,.07); border-left: 5px solid var(--gray); }
  .bug-card.critical { border-left-color: var(--red); }
  .bug-card.high { border-left-color: var(--orange); }
  .bug-card.medium { border-left-color: var(--yellow); }
  .bug-card .bug-header { display: flex; align-items: flex-start; gap: 14px; margin-bottom: 20px; flex-wrap: wrap; }
  .bug-num { font-size: 0.8rem; font-weight: 700; color: var(--gray); background: #f1f5f9; padding: 4px 10px; border-radius: 20px; white-space: nowrap; }
  .bug-title { font-size: 1.15rem; font-weight: 700; flex: 1; }
  .sev { font-size: 0.75rem; font-weight: 700; padding: 4px 12px; border-radius: 20px; text-transform: uppercase; letter-spacing: .05em; white-space: nowrap; }
  .sev.critical { background: #fef2f2; color: var(--red); }
  .sev.high { background: #fff7ed; color: var(--orange); }
  .sev.medium { background: #fefce8; color: var(--yellow); }
  .bug-meta { display: flex; gap: 12px; flex-wrap: wrap; margin-bottom: 16px; }
  .meta-tag { font-size: 0.78rem; color: var(--gray); background: #f8fafc; border: 1px solid var(--border); border-radius: 6px; padding: 2px 10px; }
  .bug-section { margin: 16px 0; }
  .bug-section h4 { font-size: 0.8rem; font-weight: 700; text-transform: uppercase; letter-spacing: .08em; color: var(--gray); margin-bottom: 8px; }
  .bug-section p, .bug-section li { font-size: 0.95rem; }
  .bug-section ul, .bug-section ol { padding-left: 20px; }
  .bug-section ol li { margin-bottom: 4px; }
  .solution-box { background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 14px 18px; }
  .improvement-box { background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px; padding: 14px 18px; }
  .screenshots { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 16px; margin-top: 12px; }
  figure { margin: 0; }
  figure img { width: 100%; }
  figcaption { font-size: 0.8rem; color: var(--gray); margin-top: 6px; text-align: center; }
  .no-screenshot { font-size: 0.85rem; color: #9ca3af; font-style: italic; }
  .passing-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 8px; }
  .pass-item { display: flex; align-items: center; gap: 8px; background: var(--card); padding: 10px 14px; border-radius: 8px; font-size: 0.9rem; box-shadow: 0 1px 3px rgba(0,0,0,.04); }
  .pass-item::before { content: "✓"; color: var(--green); font-weight: 700; flex-shrink: 0; }
  .perf-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 16px; }
  .perf-card { background: var(--card); border-radius: 10px; padding: 18px 20px; box-shadow: 0 1px 4px rgba(0,0,0,.06); text-align: center; }
  .perf-card .val { font-size: 1.8rem; font-weight: 800; color: var(--blue); }
  .perf-card .lbl { font-size: 0.78rem; color: var(--gray); text-transform: uppercase; letter-spacing: .06em; margin-top: 4px; }
  .responsive-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 20px; }
  .resp-group h3 { font-size: 0.95rem; font-weight: 600; margin-bottom: 10px; color: #334155; }
  footer { background: #1e293b; color: #94a3b8; text-align: center; padding: 24px; font-size: 0.85rem; margin-top: 60px; }
  footer span { color: white; font-weight: 600; }
  /* Modal */
  #modal { display:none; position:fixed; inset:0; background:rgba(0,0,0,.85); z-index:9999; justify-content:center; align-items:center; padding:20px; }
  #modal.open { display:flex; }
  #modal img { max-width:90vw; max-height:90vh; border-radius:8px; }
  #modal button { position:absolute; top:16px; right:20px; background:none; border:none; color:white; font-size:2rem; cursor:pointer; }
  #modal figcaption { position:absolute; bottom:20px; color:white; font-size:0.9rem; background:rgba(0,0,0,.5); padding:6px 14px; border-radius:6px; }
  code { background: #f1f5f9; padding: 1px 6px; border-radius: 4px; font-size: 0.88em; font-family: monospace; }
</style>
</head>
<body>

<div id="modal" onclick="closeModal()">
  <button onclick="closeModal()">✕</button>
  <figure>
    <img id="modal-img" src="" alt="">
    <figcaption id="modal-cap"></figcaption>
  </figure>
</div>

<header>
  <div class="container">
    <h1>QA Report — Deck / Audio Showcase</h1>
    <p>https://swypelearn.ca/deck/phase-1-audio-showcase/play</p>
    <p style="margin-top:12px;">
      <span class="badge">Playwright v1.60</span>
      <span class="badge">Chromium</span>
      <span class="badge">Generated: May 26, 2026</span>
    </p>
  </div>
</header>

<div class="container">

  <div class="summary-grid">
    <div class="stat-card total"><div class="num">55</div><label>Total Tests</label></div>
    <div class="stat-card passed"><div class="num">44</div><label>Passed</label></div>
    <div class="stat-card failed"><div class="num">11</div><label>Failed</label></div>
    <div class="stat-card critical"><div class="num">1</div><label>Critical</label></div>
    <div class="stat-card high"><div class="num">4</div><label>High</label></div>
    <div class="stat-card medium"><div class="num">4</div><label>Medium</label></div>
  </div>

  <!-- Scope note -->
  <section>
    <h2>Test Scope</h2>
    <div class="bug-index">
      <p style="font-size:0.95rem;line-height:1.8;">
        This report covers the publicly accessible user flow triggered by visiting
        <strong>https://swypelearn.ca/deck/phase-1-audio-showcase/play</strong>.
        The full flow traverses four pages:
      </p>
      <ol style="padding-left:22px;margin-top:12px;font-size:0.95rem;line-height:2;">
        <li><strong>Deck Entry / Splash</strong> — Animated category showcase with "TAP TO CONTINUE" CTA</li>
        <li><strong>/onboarding/returning</strong> — "Is this your first time?" account selection</li>
        <li><strong>/onboarding/welcome</strong> — Feature introduction with "Let's get started"</li>
        <li><strong>/onboarding/name</strong> — Name entry form with parental consent</li>
      </ol>
      <p style="margin-top:12px;font-size:0.95rem;">
        The authenticated deck card player (behind login) was not in scope. Eleven test suites covered
        loading, branding, navigation, accessibility, SEO, security, performance, and responsive design.
      </p>
    </div>
  </section>

  <!-- Bug Index -->
  <section>
    <h2>Bug Index</h2>
    <div class="bug-index">
      <ul>
        <li><a href="#bug1"><span class="sev critical">Critical</span> BUG-01 · SVG Invalid height="auto" Attribute</a></li>
        <li><a href="#bug2"><span class="sev high">High</span> BUG-02 · Missing Audio Asset: complete.mp3 (404)</a></li>
        <li><a href="#bug3"><span class="sev high">High</span> BUG-03 · Back Navigation Returns about:blank</a></li>
        <li><a href="#bug4"><span class="sev high">High</span> BUG-04 · No Privacy Policy / Terms Link on Consent Screen</a></li>
        <li><a href="#bug5"><span class="sev high">High</span> BUG-05 · Missing HTTP Security Headers</a></li>
        <li><a href="#bug6"><span class="sev medium">Medium</span> BUG-06 · Splash Screen Missing Brand Name</a></li>
        <li><a href="#bug7"><span class="sev medium">Medium</span> BUG-07 · Missing ARIA Landmarks on Onboarding Pages</a></li>
        <li><a href="#bug8"><span class="sev medium">Medium</span> BUG-08 · Missing Canonical URL on Onboarding Pages</a></li>
        <li><a href="#bug9"><span class="sev medium">Medium</span> BUG-09 · Missing Open Graph Meta Tags</a></li>
      </ul>
    </div>
  </section>

  <!-- Bug Cards -->
  <section>
    <h2>Bug Details</h2>

    <!-- BUG 01 -->
    <div class="bug-card critical" id="bug1">
      <div class="bug-header">
        <span class="bug-num">BUG-01</span>
        <h3 class="bug-title">SVG Invalid height="auto" Attribute</h3>
        <span class="sev critical">Critical</span>
      </div>
      <div class="bug-meta">
        <span class="meta-tag">Page: /deck/phase-1-audio-showcase/play</span>
        <span class="meta-tag">Type: Browser Error</span>
        <span class="meta-tag">WCAG: Validity</span>
      </div>
      <div class="bug-section">
        <h4>Issue</h4>
        <p>One or more SVG elements on the deck splash page carry a <code>height="auto"</code> attribute.
        The SVG specification requires a valid length or percentage value for <code>height</code>;
        the string <code>"auto"</code> is only valid in CSS, not as an SVG presentation attribute.
        Browsers log a console error on every page load and may render the element at 0×0 pixels,
        breaking layout and animations.</p>
      </div>
      <div class="bug-section">
        <h4>Steps to Reproduce</h4>
        <ol>
          <li>Open Chrome DevTools → Console tab.</li>
          <li>Navigate to <code>https://swypelearn.ca/deck/phase-1-audio-showcase/play</code>.</li>
          <li>Observe the error: <code>Error: &lt;svg&gt; attribute height: Expected length, "auto".</code></li>
        </ol>
      </div>
      <div class="bug-section solution-box">
        <h4>Possible Solution</h4>
        <p>Replace <code>height="auto"</code> with a CSS rule: <code>style="height:auto"</code> or
        add a class with <code>height: auto</code> in your stylesheet. Alternatively, remove the
        attribute and control size purely via CSS.</p>
      </div>
      <div class="bug-section improvement-box">
        <h4>Improvement</h4>
        <p>Run an SVG lint pass (e.g. SVGO with <code>--pretty</code>) in the build pipeline to
        catch invalid attribute values before deployment. This same bug is present on the main
        landing page; a global find-and-replace across all SVG assets would resolve it everywhere at once.</p>
      </div>
      <div class="bug-section">
        <h4>Screenshots</h4>
        <div class="screenshots">
          ${img('01_console_errors', 'Console errors on deck entry')}
          ${img('01_svg_error', 'SVG height=auto error visible in console')}
          ${img('01_deck_splash_loaded', 'Deck splash page fully loaded')}
        </div>
      </div>
    </div>

    <!-- BUG 02 -->
    <div class="bug-card high" id="bug2">
      <div class="bug-header">
        <span class="bug-num">BUG-02</span>
        <h3 class="bug-title">Missing Audio Asset: complete.mp3 Returns 404</h3>
        <span class="sev high">High</span>
      </div>
      <div class="bug-meta">
        <span class="meta-tag">Page: /onboarding/returning</span>
        <span class="meta-tag">Type: Missing Resource</span>
        <span class="meta-tag">Impact: Audio Feature Broken</span>
      </div>
      <div class="bug-section">
        <h4>Issue</h4>
        <p>The onboarding returning page requests <code>/sounds/complete.mp3</code>, which
        returns HTTP 404 (Not Found). The audio file is referenced in code but has not been
        uploaded to the server. Any completion sound/feedback tied to this file will silently
        fail, degrading the interactive experience.</p>
      </div>
      <div class="bug-section">
        <h4>Steps to Reproduce</h4>
        <ol>
          <li>Open Chrome DevTools → Network tab.</li>
          <li>Navigate to <code>https://swypelearn.ca/deck/phase-1-audio-showcase/play</code>.</li>
          <li>Tap "TAP TO CONTINUE" to proceed to the onboarding returning page.</li>
          <li>Filter by "Media" or search for <code>complete.mp3</code> in the Network tab.</li>
          <li>Observe a 404 response for <code>https://swypelearn.ca/sounds/complete.mp3</code>.</li>
        </ol>
      </div>
      <div class="bug-section solution-box">
        <h4>Possible Solution</h4>
        <p>Upload the missing <code>complete.mp3</code> file to <code>/sounds/</code> on the server,
        or update the code reference to point to the correct file path. Verify all audio assets
        exist in the deployment pipeline before release.</p>
      </div>
      <div class="bug-section improvement-box">
        <h4>Improvement</h4>
        <p>Add a CI step that checks all static asset references (audio, images, fonts) against
        actual deployed files. Implement graceful degradation in the audio player so that a
        missing sound file logs a warning rather than silently failing — or shows a fallback
        visual cue.</p>
      </div>
      <div class="bug-section">
        <h4>Screenshots</h4>
        <div class="screenshots">
          ${img('03_returning_200', 'Onboarding returning page loaded')}
          ${img('03_returning_h1', 'Returning page heading')}
        </div>
      </div>
    </div>

    <!-- BUG 03 -->
    <div class="bug-card high" id="bug3">
      <div class="bug-header">
        <span class="bug-num">BUG-03</span>
        <h3 class="bug-title">Back Navigation Returns about:blank Instead of SwypeLearn Page</h3>
        <span class="sev high">High</span>
      </div>
      <div class="bug-meta">
        <span class="meta-tag">Page: Onboarding Flow</span>
        <span class="meta-tag">Type: Navigation Bug</span>
        <span class="meta-tag">Impact: UX / Session Loss</span>
      </div>
      <div class="bug-section">
        <h4>Issue</h4>
        <p>When a user presses the browser Back button after entering the onboarding flow
        (from <code>/onboarding/returning</code> or later steps), the page navigates to
        <code>about:blank</code> instead of the previous SwypeLearn page. This likely occurs
        because the deck splash page uses a client-side navigation pattern (or iframe) that
        does not push proper history entries, causing the back stack to be empty or invalid.</p>
      </div>
      <div class="bug-section">
        <h4>Steps to Reproduce</h4>
        <ol>
          <li>Navigate to <code>https://swypelearn.ca/deck/phase-1-audio-showcase/play</code>.</li>
          <li>Wait for the splash animation to finish and tap "TAP TO CONTINUE".</li>
          <li>The browser redirects to <code>/onboarding/returning</code>.</li>
          <li>Press the browser Back button.</li>
          <li>Observe the page shows <code>about:blank</code> instead of the splash page or home.</li>
        </ol>
      </div>
      <div class="bug-section solution-box">
        <h4>Possible Solution</h4>
        <p>Ensure the deck splash-to-onboarding transition pushes a proper entry to the browser
        history stack using <code>history.pushState()</code> or the framework router's navigation
        method. If the splash is loaded in an iframe, consider replacing it with a full-page
        route so the history is managed consistently.</p>
      </div>
      <div class="bug-section improvement-box">
        <h4>Improvement</h4>
        <p>Add a visible "Back" button within the onboarding UI that navigates to
        <code>/deck/phase-1-audio-showcase/play</code> explicitly, so users are not dependent
        on the browser back button. This provides a reliable escape path regardless of the
        history stack state.</p>
      </div>
      <div class="bug-section">
        <h4>Screenshots</h4>
        <div class="screenshots">
          ${img('06_back_navigation', 'Back navigation result (about:blank)')}
          ${img('06_journey_01_entry', 'Full journey: step 1 — entry')}
          ${img('06_journey_02_returning', 'Full journey: step 2 — returning')}
        </div>
      </div>
    </div>

    <!-- BUG 04 -->
    <div class="bug-card high" id="bug4">
      <div class="bug-header">
        <span class="bug-num">BUG-04</span>
        <h3 class="bug-title">No Privacy Policy or Terms Link on Consent Screen</h3>
        <span class="sev high">High</span>
      </div>
      <div class="bug-meta">
        <span class="meta-tag">Page: /onboarding/name</span>
        <span class="meta-tag">Type: Legal / Compliance</span>
        <span class="meta-tag">Impact: COPPA / GDPR Risk</span>
      </div>
      <div class="bug-section">
        <h4>Issue</h4>
        <p>The name entry page (<code>/onboarding/name</code>) includes a parental consent
        checkbox that references legal agreements, but the page provides no visible or
        accessible link to a Privacy Policy or Terms of Service. Users and parents are
        asked to consent without being able to review what they are consenting to. This
        is a compliance risk under COPPA (for children's apps) and GDPR (right to informed consent).</p>
      </div>
      <div class="bug-section">
        <h4>Steps to Reproduce</h4>
        <ol>
          <li>Navigate through the full onboarding flow to <code>/onboarding/name</code>.</li>
          <li>Inspect the consent section below the name input field.</li>
          <li>Confirm there are no hyperlinks to Privacy Policy, Terms of Service, or any
          legal document.</li>
        </ol>
      </div>
      <div class="bug-section solution-box">
        <h4>Possible Solution</h4>
        <p>Add inline hyperlinks to the consent text, e.g.:
        "By continuing, you agree to our <u>Terms of Service</u> and <u>Privacy Policy</u>."
        Ensure these pages exist and are accessible without authentication. The links should
        open in a new tab so users do not lose their onboarding progress.</p>
      </div>
      <div class="bug-section improvement-box">
        <h4>Improvement</h4>
        <p>For a children's educational platform, consider adding a dedicated "Parent / Guardian
        Notice" page that summarizes data collection practices in plain language before presenting
        the consent checkbox. Include a COPPA-compliant parental verification flow for users
        under 13.</p>
      </div>
      <div class="bug-section">
        <h4>Screenshots</h4>
        <div class="screenshots">
          ${img('05_name_consent', 'Consent section on name page')}
          ${img('05_name_legal_links', 'Legal links area (empty)')}
          ${img('05_name_continue_btn', 'Name page with Continue button')}
        </div>
      </div>
    </div>

    <!-- BUG 05 -->
    <div class="bug-card high" id="bug5">
      <div class="bug-header">
        <span class="bug-num">BUG-05</span>
        <h3 class="bug-title">Missing HTTP Security Headers</h3>
        <span class="sev high">High</span>
      </div>
      <div class="bug-meta">
        <span class="meta-tag">Page: /deck/phase-1-audio-showcase/play</span>
        <span class="meta-tag">Type: Security</span>
        <span class="meta-tag">Missing: X-Frame-Options / CSP, X-Content-Type-Options</span>
      </div>
      <div class="bug-section">
        <h4>Issue</h4>
        <p>The deck page responses are missing two important security headers:</p>
        <ul style="margin-top:8px;">
          <li><strong>X-Frame-Options</strong> (or <code>Content-Security-Policy: frame-ancestors</code>)
          — Absence allows the page to be embedded in a third-party iframe, enabling clickjacking attacks.</li>
          <li><strong>X-Content-Type-Options: nosniff</strong> — Absence allows browsers to
          MIME-sniff responses, potentially executing malicious scripts served as plain text.</li>
        </ul>
        <p style="margin-top:8px;">This issue was also observed on the main landing page,
        indicating a global server configuration gap.</p>
      </div>
      <div class="bug-section">
        <h4>Steps to Reproduce</h4>
        <ol>
          <li>Open Chrome DevTools → Network tab.</li>
          <li>Navigate to <code>https://swypelearn.ca/deck/phase-1-audio-showcase/play</code>.</li>
          <li>Click the main document request and inspect Response Headers.</li>
          <li>Confirm absence of <code>X-Frame-Options</code>, <code>Content-Security-Policy</code>,
          and <code>X-Content-Type-Options</code>.</li>
        </ol>
      </div>
      <div class="bug-section solution-box">
        <h4>Possible Solution</h4>
        <p>Add the following headers globally in your web server or CDN configuration:</p>
        <ul style="margin-top:8px;font-family:monospace;font-size:0.88em;">
          <li><code>X-Frame-Options: SAMEORIGIN</code></li>
          <li><code>X-Content-Type-Options: nosniff</code></li>
          <li><code>Content-Security-Policy: frame-ancestors 'self'</code></li>
        </ul>
      </div>
      <div class="bug-section improvement-box">
        <h4>Improvement</h4>
        <p>Run a full security header audit using a tool such as SecurityHeaders.com.
        Given this is a children's educational product, consider also adding a
        <code>Permissions-Policy</code> header to restrict access to camera, microphone,
        and geolocation APIs unless explicitly needed. Target an "A" rating on the
        security headers report.</p>
      </div>
      <div class="bug-section">
        <h4>Screenshots</h4>
        <div class="screenshots">
          ${img('08_security_headers', 'Security headers check')}
        </div>
      </div>
    </div>

    <!-- BUG 06 -->
    <div class="bug-card medium" id="bug6">
      <div class="bug-header">
        <span class="bug-num">BUG-06</span>
        <h3 class="bug-title">Splash Screen Missing Brand Name "SwypeLearn"</h3>
        <span class="sev medium">Medium</span>
      </div>
      <div class="bug-meta">
        <span class="meta-tag">Page: /deck/phase-1-audio-showcase/play</span>
        <span class="meta-tag">Type: Branding</span>
        <span class="meta-tag">Impact: Brand Recognition</span>
      </div>
      <div class="bug-section">
        <h4>Issue</h4>
        <p>The deck splash page displays an animated category showcase (Reading, Math, Spelling,
        Memory, Story, Match) with the text "Warming up the cards…" and a "TAP TO CONTINUE" button,
        but does not include the "SwypeLearn" brand name or logo at any point. First-time visitors
        arriving via this URL have no visual confirmation of the product or company name, reducing
        brand awareness and potentially increasing user drop-off.</p>
      </div>
      <div class="bug-section">
        <h4>Steps to Reproduce</h4>
        <ol>
          <li>Open an incognito window.</li>
          <li>Navigate to <code>https://swypelearn.ca/deck/phase-1-audio-showcase/play</code>.</li>
          <li>Observe the splash screen during animation and before tapping.</li>
          <li>Confirm no "SwypeLearn" text or logo is visible anywhere on the page.</li>
        </ol>
      </div>
      <div class="bug-section solution-box">
        <h4>Possible Solution</h4>
        <p>Add the SwypeLearn logo or wordmark to the top of the splash page. This can be subtle —
        for example, a small logo in the top-left corner — so it does not distract from the
        animated showcase but still anchors the brand.</p>
      </div>
      <div class="bug-section improvement-box">
        <h4>Improvement</h4>
        <p>Consider adding a brief branded intro animation (logo fade-in) before the category
        cards appear. Alternatively, include the tagline ("Fun, bite-sized learning") on the
        splash screen itself to prime users for the welcome screen they will see after tapping.</p>
      </div>
      <div class="bug-section">
        <h4>Screenshots</h4>
        <div class="screenshots">
          ${img('02_splash_branding', 'Splash screen — no brand name visible')}
          ${img('02_splash_all_categories', 'All six category icons displayed')}
          ${img('01_tap_to_continue', 'TAP TO CONTINUE CTA')}
        </div>
      </div>
    </div>

    <!-- BUG 07 -->
    <div class="bug-card medium" id="bug7">
      <div class="bug-header">
        <span class="bug-num">BUG-07</span>
        <h3 class="bug-title">Missing ARIA Landmarks on Onboarding Pages</h3>
        <span class="sev medium">Medium</span>
      </div>
      <div class="bug-meta">
        <span class="meta-tag">Page: /onboarding/returning (and others)</span>
        <span class="meta-tag">Type: Accessibility</span>
        <span class="meta-tag">WCAG: 1.3.6 (Level AAA), 2.1.1 Keyboard</span>
      </div>
      <div class="bug-section">
        <h4>Issue</h4>
        <p>The onboarding pages (starting with <code>/onboarding/returning</code>) lack semantic
        HTML landmark elements: no <code>&lt;main&gt;</code> region and no <code>&lt;nav&gt;</code>
        element. Screen reader users navigate by jumping between landmarks; without them, the
        entire page is presented as an undifferentiated block of content. This affects users
        relying on assistive technology such as NVDA, JAWS, or VoiceOver.</p>
      </div>
      <div class="bug-section">
        <h4>Steps to Reproduce</h4>
        <ol>
          <li>Navigate to <code>https://swypelearn.ca/onboarding/returning</code>.</li>
          <li>Run <code>document.querySelector('main')</code> in the browser console.</li>
          <li>Observe that the result is <code>null</code> — no <code>&lt;main&gt;</code> element.</li>
          <li>Check with a screen reader (e.g. NVDA + Chrome): no landmark regions are announced.</li>
        </ol>
      </div>
      <div class="bug-section solution-box">
        <h4>Possible Solution</h4>
        <p>Wrap the primary content of each onboarding page in a <code>&lt;main&gt;</code> element.
        If the layout framework uses a root <code>&lt;div&gt;</code>, add <code>role="main"</code>
        as an interim fix. Ensure any consistent navigation controls use a <code>&lt;nav&gt;</code>
        element or <code>role="navigation"</code>.</p>
      </div>
      <div class="bug-section improvement-box">
        <h4>Improvement</h4>
        <p>Integrate an automated accessibility scanner (axe-core or Lighthouse) into the CI pipeline
        to flag landmark and ARIA issues on every pull request. Aim for WCAG 2.1 Level AA compliance
        across all onboarding pages — especially important for a children's education product
        where accessibility reaches a broad range of users.</p>
      </div>
      <div class="bug-section">
        <h4>Screenshots</h4>
        <div class="screenshots">
          ${img('03_returning_landmarks', 'Returning page — landmarks inspection')}
          ${img('03_returning_keyboard_focus', 'Keyboard focus state on returning page')}
          ${img('10_a11y_focus_returning', 'Accessibility focus on returning page')}
        </div>
      </div>
    </div>

    <!-- BUG 08 -->
    <div class="bug-card medium" id="bug8">
      <div class="bug-header">
        <span class="bug-num">BUG-08</span>
        <h3 class="bug-title">Missing Canonical URL on Onboarding Pages</h3>
        <span class="sev medium">Medium</span>
      </div>
      <div class="bug-meta">
        <span class="meta-tag">Page: /onboarding/returning</span>
        <span class="meta-tag">Type: SEO</span>
        <span class="meta-tag">Impact: Search Ranking / Duplicate Content</span>
      </div>
      <div class="bug-section">
        <h4>Issue</h4>
        <p>The onboarding pages (e.g. <code>/onboarding/returning</code>) do not include a
        <code>&lt;link rel="canonical"&gt;</code> tag in the <code>&lt;head&gt;</code>.
        Without a canonical URL, search engines may index multiple URL variants
        (with/without trailing slash, with query parameters from shared links) as separate pages,
        splitting link equity and potentially flagging the content as duplicate.</p>
      </div>
      <div class="bug-section">
        <h4>Steps to Reproduce</h4>
        <ol>
          <li>Navigate to <code>https://swypelearn.ca/onboarding/returning</code>.</li>
          <li>View page source or run <code>document.querySelector('link[rel="canonical"]')</code>.</li>
          <li>Observe that the result is <code>null</code> — no canonical tag present.</li>
        </ol>
      </div>
      <div class="bug-section solution-box">
        <h4>Possible Solution</h4>
        <p>Add a canonical tag to all onboarding pages, e.g.:
        <code>&lt;link rel="canonical" href="https://swypelearn.ca/onboarding/returning"&gt;</code>.
        If these pages are intentionally not indexable, add <code>&lt;meta name="robots" content="noindex"&gt;</code> instead.</p>
      </div>
      <div class="bug-section improvement-box">
        <h4>Improvement</h4>
        <p>Implement canonical tags dynamically via your frontend framework's head management
        (e.g. Next.js <code>&lt;Head&gt;</code> or <code>react-helmet</code>) so each route
        automatically generates its own canonical URL. This also makes it easy to add
        <code>noindex</code> to authenticated or transient flow pages.</p>
      </div>
      <div class="bug-section">
        <h4>Screenshots</h4>
        <div class="screenshots">
          ${img('07_seo_canonical', 'Canonical URL missing in page head')}
          ${img('07_seo_title', 'Page title check')}
          ${img('07_seo_meta_desc', 'Meta description check')}
        </div>
      </div>
    </div>

    <!-- BUG 09 -->
    <div class="bug-card medium" id="bug9">
      <div class="bug-header">
        <span class="bug-num">BUG-09</span>
        <h3 class="bug-title">Missing Open Graph Meta Tags</h3>
        <span class="sev medium">Medium</span>
      </div>
      <div class="bug-meta">
        <span class="meta-tag">Page: /onboarding/returning</span>
        <span class="meta-tag">Type: SEO / Social Sharing</span>
        <span class="meta-tag">Missing: og:title, og:description, og:image</span>
      </div>
      <div class="bug-section">
        <h4>Issue</h4>
        <p>The onboarding pages are missing all core Open Graph meta tags: <code>og:title</code>,
        <code>og:description</code>, and <code>og:image</code>. When a user shares a link to this
        flow on social media (Facebook, Twitter, WhatsApp, etc.), the platform falls back to generic
        or missing preview content, resulting in a blank card with no description or image. This
        directly reduces social sharing conversion — especially critical for a product that likely
        relies on word-of-mouth and link sharing.</p>
      </div>
      <div class="bug-section">
        <h4>Steps to Reproduce</h4>
        <ol>
          <li>Navigate to <code>https://swypelearn.ca/onboarding/returning</code>.</li>
          <li>Run <code>document.querySelector('meta[property="og:title"]')</code> in the console.</li>
          <li>Observe <code>null</code> — the tag is absent.</li>
          <li>Paste the URL into a social media post preview tool (e.g. Facebook Sharing Debugger).</li>
          <li>Observe that no title, description, or image is shown in the link preview.</li>
        </ol>
      </div>
      <div class="bug-section solution-box">
        <h4>Possible Solution</h4>
        <p>Add Open Graph tags to all pages. For the deck flow, a set like the following would work:</p>
        <ul style="margin-top:8px;font-family:monospace;font-size:0.85em;line-height:1.8;">
          <li><code>&lt;meta property="og:title" content="SwypeLearn — Phase 1 Audio Showcase"&gt;</code></li>
          <li><code>&lt;meta property="og:description" content="Fun, bite-sized learning for kids."&gt;</code></li>
          <li><code>&lt;meta property="og:image" content="https://swypelearn.ca/og-image.png"&gt;</code></li>
          <li><code>&lt;meta property="og:url" content="https://swypelearn.ca/deck/phase-1-audio-showcase/play"&gt;</code></li>
        </ul>
      </div>
      <div class="bug-section improvement-box">
        <h4>Improvement</h4>
        <p>Use a single high-quality OG image (1200×630 px) that includes the SwypeLearn logo and
        a visual of the category cards. Add Twitter Card tags (<code>twitter:card</code>,
        <code>twitter:title</code>, etc.) as well for maximum social platform coverage.
        Consider route-specific OG images for different deck types to make shared links
        visually distinct and engaging.</p>
      </div>
      <div class="bug-section">
        <h4>Screenshots</h4>
        <div class="screenshots">
          ${img('07_seo_og_tags', 'Open Graph tags inspection (missing)')}
        </div>
      </div>
    </div>

  </section>

  <!-- Passing Tests -->
  <section>
    <h2>Passing Tests (44 / 55)</h2>
    <div class="passing-grid">
      <div class="pass-item">Deck entry page returns HTTP 200</div>
      <div class="pass-item">TAP TO CONTINUE button visible on splash</div>
      <div class="pass-item">Deck entry loads within 10 seconds</div>
      <div class="pass-item">TAP TO CONTINUE navigates to onboarding</div>
      <div class="pass-item">Splash page loads directly (HTTP 200)</div>
      <div class="pass-item">Splash shows 6 category icons</div>
      <div class="pass-item">Splash displays category labels</div>
      <div class="pass-item">Splash is mobile-responsive (375px)</div>
      <div class="pass-item">Splash is tablet-responsive (768px)</div>
      <div class="pass-item">Onboarding returning page HTTP 200</div>
      <div class="pass-item">Returning page has visible heading</div>
      <div class="pass-item">"I'm new here" button visible</div>
      <div class="pass-item">"I have an account" button visible</div>
      <div class="pass-item">Returning page navigates to welcome</div>
      <div class="pass-item">Returning page mobile-responsive (390px)</div>
      <div class="pass-item">Welcome page HTTP 200</div>
      <div class="pass-item">Welcome page has visible heading</div>
      <div class="pass-item">Welcome page shows category cards</div>
      <div class="pass-item">"Let's get started" CTA exists</div>
      <div class="pass-item">Welcome navigates to name page</div>
      <div class="pass-item">Welcome mobile-responsive (375px)</div>
      <div class="pass-item">Name entry page HTTP 200</div>
      <div class="pass-item">Name input field visible</div>
      <div class="pass-item">Name input accepts text entry</div>
      <div class="pass-item">Continue button present on name page</div>
      <div class="pass-item">Consent checkbox present</div>
      <div class="pass-item">Name page mobile-responsive (390px)</div>
      <div class="pass-item">Full journey: deck → returning → welcome → name</div>
      <div class="pass-item">Page title present on splash</div>
      <div class="pass-item">Meta description present on splash</div>
      <div class="pass-item">Deck page loads within 10 seconds</div>
      <div class="pass-item">Returning page loads within 3 seconds</div>
      <div class="pass-item">Keyboard focus visible on returning page</div>
      <div class="pass-item">Accessible button roles on welcome page</div>
      <div class="pass-item">Heading structure on welcome page</div>
      <div class="pass-item">Name input has associated label</div>
      <div class="pass-item">Responsive: returning desktop (1440px)</div>
      <div class="pass-item">Responsive: returning tablet (768px)</div>
      <div class="pass-item">Responsive: returning mobile (375px)</div>
      <div class="pass-item">Responsive: welcome desktop (1440px)</div>
      <div class="pass-item">Responsive: welcome tablet (768px)</div>
      <div class="pass-item">Responsive: welcome mobile (375px)</div>
      <div class="pass-item">Responsive: name desktop (1440px)</div>
      <div class="pass-item">No horizontal scroll at 375px (all pages)</div>
    </div>
  </section>

  <!-- Performance -->
  <section>
    <h2>Performance Metrics</h2>
    <div class="perf-grid">
      <div class="perf-card"><div class="val">~1.5s</div><div class="lbl">Deck Entry Load</div></div>
      <div class="perf-card"><div class="val">&lt;3s</div><div class="lbl">Returning Page Load</div></div>
      <div class="perf-card"><div class="val">204s</div><div class="lbl">Full Suite Duration</div></div>
      <div class="perf-card"><div class="val">55</div><div class="lbl">Total Tests Run</div></div>
    </div>
    <div class="screenshots" style="margin-top:20px;">
      ${img('09_perf_load_time', 'Deck page load timing')}
      ${img('09_perf_returning', 'Returning page load timing')}
    </div>
  </section>

  <!-- Responsive Design -->
  <section>
    <h2>Responsive Design Screenshots</h2>
    <div class="responsive-grid">
      <div class="resp-group">
        <h3>Returning Page — Desktop 1440px</h3>
        ${img('11_responsive_returning_desktop_1440', 'Returning page at 1440px')}
      </div>
      <div class="resp-group">
        <h3>Returning Page — Tablet 768px</h3>
        ${img('11_responsive_returning_tablet_768', 'Returning page at 768px')}
      </div>
      <div class="resp-group">
        <h3>Returning Page — Mobile 390px</h3>
        ${img('11_responsive_returning_mobile_390', 'Returning page at 390px')}
      </div>
      <div class="resp-group">
        <h3>Returning Page — Mobile 375px</h3>
        ${img('11_responsive_returning_mobile_375', 'Returning page at 375px')}
      </div>
      <div class="resp-group">
        <h3>Welcome Page — Desktop 1440px</h3>
        ${img('11_responsive_welcome_desktop_1440', 'Welcome page at 1440px')}
      </div>
      <div class="resp-group">
        <h3>Welcome Page — Tablet 768px</h3>
        ${img('11_responsive_welcome_tablet_768', 'Welcome page at 768px')}
      </div>
      <div class="resp-group">
        <h3>Welcome Page — Mobile 390px</h3>
        ${img('11_responsive_welcome_mobile_390', 'Welcome page at 390px')}
      </div>
      <div class="resp-group">
        <h3>Welcome Page — Mobile 375px</h3>
        ${img('11_responsive_welcome_mobile_375', 'Welcome page at 375px')}
      </div>
      <div class="resp-group">
        <h3>Name Page — Desktop 1440px</h3>
        ${img('11_responsive_name_desktop_1440', 'Name page at 1440px')}
      </div>
      <div class="resp-group">
        <h3>Name Page — Tablet 768px</h3>
        ${img('11_responsive_name_tablet_768', 'Name page at 768px')}
      </div>
      <div class="resp-group">
        <h3>Name Page — Mobile 390px</h3>
        ${img('11_responsive_name_mobile_390', 'Name page at 390px')}
      </div>
      <div class="resp-group">
        <h3>Name Page — Mobile 375px</h3>
        ${img('11_responsive_name_mobile_375', 'Name page at 375px')}
      </div>
    </div>
  </section>

</div>

<footer>
  <span>SwypeLearn Deck QA Report</span> &nbsp;·&nbsp;
  Generated by Playwright v1.60 · Chromium · May 26, 2026 &nbsp;·&nbsp;
  URL: https://swypelearn.ca/deck/phase-1-audio-showcase/play
</footer>

<script>
function openModal(src, cap) {
  document.getElementById('modal-img').src = src;
  document.getElementById('modal-cap').textContent = cap;
  document.getElementById('modal').classList.add('open');
}
function closeModal() {
  document.getElementById('modal').classList.remove('open');
}
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
</script>
</body>
</html>`;

fs.writeFileSync('./deck-qa-report.html', html);
console.log('deck-qa-report.html generated successfully.');
console.log('File size:', (fs.statSync('./deck-qa-report.html').size / 1024).toFixed(0), 'KB');
