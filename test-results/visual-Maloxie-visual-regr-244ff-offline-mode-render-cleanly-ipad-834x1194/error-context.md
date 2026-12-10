# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: visual.spec.ts >> Maloxie visual regression & PWA checks >> workspace tabs, rest timer alerts, reminders, and offline mode render cleanly
- Location: tests/visual.spec.ts:103:3

# Error details

```
Test timeout of 60000ms exceeded.
```

```
Error: locator.waitFor: Test timeout of 60000ms exceeded.
Call log:
  - waiting for getByRole('heading', { name: /Strength, Readiness & Body Trends/i }) to be visible

```

# Page snapshot

```yaml
- generic [ref=e4]:
  - banner [ref=e5]:
    - generic [ref=e6]:
      - link "Maloxie" [ref=e7] [cursor=pointer]:
        - /url: "#dashboard"
      - navigation [ref=e10]:
        - button "Dashboard" [ref=e11] [cursor=pointer]
        - button "Workout Log" [ref=e12] [cursor=pointer]
        - button "Progress" [active] [ref=e13] [cursor=pointer]
        - button "Library" [ref=e14] [cursor=pointer]
        - button "Maloxie AI" [ref=e15] [cursor=pointer]
      - button "Log Workout" [ref=e17] [cursor=pointer]
  - generic [ref=e19]:
    - generic [ref=e20]:
      - generic [ref=e21]: Guest Workspace (Local Mode)
      - generic [aria-hidden] [ref=e22]: ·
      - generic [ref=e23]:
        - button "kg" [ref=e24] [cursor=pointer]
        - button "lbs" [ref=e25] [cursor=pointer]
    - generic [ref=e26]:
      - 'button "Language: English" [ref=e28] [cursor=pointer]':
        - generic:
          - generic: EN
          - generic: · English
      - button "Install App" [ref=e29] [cursor=pointer]
      - button "Sign in with Google" [ref=e30] [cursor=pointer]
  - main [ref=e31]:
    - generic [ref=e33]:
      - generic [ref=e34]:
        - generic [ref=e35]:
          - paragraph [ref=e36]: Strength & Volume Analytics
          - heading "Progressive Overload, PRs & Body Metrics" [level=1] [ref=e37]
        - generic [ref=e38]:
          - generic [ref=e39]:
            - paragraph [ref=e40]: Deload Week Tracker · 14d Avg RPE —
            - paragraph [ref=e41]: Fatigue nominal
          - button "Start Deload" [ref=e42] [cursor=pointer]
      - generic [ref=e43]:
        - generic [ref=e44]:
          - generic [ref=e45]:
            - paragraph [ref=e46]: Recovery Science
            - heading "Progressive Overload vs. Deload Week" [level=3] [ref=e47]
          - button "Hide Visual Guide" [ref=e48] [cursor=pointer]
        - generic [ref=e49]:
          - img "4-week progressive overload and restorative deload cycle chart" [ref=e50]:
            - generic [ref=e52]: Deload (-40% Vol)
            - generic [ref=e54]: Wk1
            - generic [ref=e57]: Wk2
            - generic [ref=e60]: Wk3
            - generic [ref=e63]: Wk4
            - generic [ref=e66]: Wk5+
            - generic [ref=e69]: Accumulate (+Weight / Reps)
            - generic [ref=e70]: Strength Rebound
          - paragraph [ref=e71]: Push weight or reps across 3–4 accumulation weeks, then drop working volume by ~40% during a Deload Week (RPE 6) so joints and energy rebound.
      - generic [ref=e72]:
        - generic [ref=e73]:
          - generic [ref=e74]:
            - heading "Strength Progress Over Time" [level=2] [ref=e78]
            - combobox [ref=e79]:
              - option "No exercises logged yet" [selected]
          - generic [ref=e80]:
            - button "Est. 1RM (kg)" [ref=e81] [cursor=pointer]
            - button "Top Weight (kg)" [ref=e82] [cursor=pointer]
            - button "Volume (kg)" [ref=e83] [cursor=pointer]
        - generic [ref=e84]: Log your first workout to chart strength progression over time.
      - generic [ref=e85]:
        - generic [ref=e86]:
          - generic [ref=e87]:
            - paragraph [ref=e88]: Multi-Session Progression
            - heading "Progressive Overload Tracker" [level=2] [ref=e89]
          - paragraph [ref=e90]: Click any lift row to chart its curve above
        - paragraph [ref=e91]: Log workouts to track top-weight gains, volume progression, and relative strength ratios.
      - generic [ref=e92]:
        - generic [ref=e94]:
          - paragraph [ref=e95]: Session-to-Session Delta
          - heading "Current vs Previous Workout Comparison" [level=2] [ref=e96]
        - paragraph [ref=e97]: Log at least 2 workouts to compare current vs previous session volume, RPE, energy, sleep, and exercise lifts.
      - generic [ref=e98]:
        - generic [ref=e99]:
          - generic [ref=e100]:
            - paragraph [ref=e101]: 6-Week Trend
            - heading "Weekly Training Volume Summary" [level=2] [ref=e102]
          - generic [ref=e103]:
            - generic [ref=e104]:
              - generic [ref=e105]: "0"
              - generic [ref=e107]: 10/30
            - generic [ref=e108]:
              - generic [ref=e109]: "0"
              - generic [ref=e111]: 11/6
            - generic [ref=e112]:
              - generic [ref=e113]: "0"
              - generic [ref=e115]: 11/13
            - generic [ref=e116]:
              - generic [ref=e117]: "0"
              - generic [ref=e119]: 11/20
            - generic [ref=e120]:
              - generic [ref=e121]: "0"
              - generic [ref=e123]: 11/27
            - generic [ref=e124]:
              - generic [ref=e125]: "0"
              - generic [ref=e127]: 12/4
          - generic [ref=e128]:
            - paragraph [ref=e129]: 30-Day Volume by Muscle Group
            - generic [ref=e131]:
              - generic [ref=e132]: Chest
              - generic [ref=e133]: 0 sets · 0 kg (0%)
            - generic [ref=e136]:
              - generic [ref=e137]: Back
              - generic [ref=e138]: 0 sets · 0 kg (0%)
            - generic [ref=e141]:
              - generic [ref=e142]: Legs
              - generic [ref=e143]: 0 sets · 0 kg (0%)
            - generic [ref=e146]:
              - generic [ref=e147]: Shoulders
              - generic [ref=e148]: 0 sets · 0 kg (0%)
            - generic [ref=e151]:
              - generic [ref=e152]: Arms
              - generic [ref=e153]: 0 sets · 0 kg (0%)
            - generic [ref=e156]:
              - generic [ref=e157]: Core
              - generic [ref=e158]: 0 sets · 0 kg (0%)
            - generic [ref=e161]:
              - generic [ref=e162]: Full Body
              - generic [ref=e163]: 0 sets · 0 kg (0%)
        - generic [ref=e165]:
          - generic [ref=e167]:
            - paragraph [ref=e168]: Monthly Progress Overview
            - heading "December 2026" [level=2] [ref=e169]
          - generic [ref=e174]:
            - generic [ref=e175]:
              - paragraph [ref=e176]: Sessions
              - paragraph [ref=e177]: "0"
            - generic [ref=e178]:
              - paragraph [ref=e179]: Monthly Volume
              - paragraph [ref=e180]: 0 kg
            - generic [ref=e181]:
              - paragraph [ref=e182]: PRs Hit
              - paragraph [ref=e183]: "0"
            - generic [ref=e184]:
              - paragraph [ref=e185]: Deload Days
              - paragraph [ref=e186]: "0"
          - generic [ref=e187]:
            - generic [ref=e188]: Sun
            - generic [ref=e189]: Mon
            - generic [ref=e190]: Tue
            - generic [ref=e191]: Wed
            - generic [ref=e192]: Thu
            - generic [ref=e193]: Fri
            - generic [ref=e194]: Sat
          - generic [ref=e195]:
            - generic "2026-12-01" [ref=e198]: "1"
            - generic "2026-12-02" [ref=e200]: "2"
            - generic "2026-12-03" [ref=e202]: "3"
            - generic "2026-12-04" [ref=e204]: "4"
            - generic "2026-12-05" [ref=e206]: "5"
            - generic "2026-12-06" [ref=e208]: "6"
            - generic "2026-12-07" [ref=e210]: "7"
            - generic "2026-12-08" [ref=e212]: "8"
            - generic "2026-12-09" [ref=e214]: "9"
            - generic "2026-12-10" [ref=e216]: "10"
            - generic "2026-12-11" [ref=e218]: "11"
            - generic "2026-12-12" [ref=e220]: "12"
            - generic "2026-12-13" [ref=e222]: "13"
            - generic "2026-12-14" [ref=e224]: "14"
            - generic "2026-12-15" [ref=e226]: "15"
            - generic "2026-12-16" [ref=e228]: "16"
            - generic "2026-12-17" [ref=e230]: "17"
            - generic "2026-12-18" [ref=e232]: "18"
            - generic "2026-12-19" [ref=e234]: "19"
            - generic "2026-12-20" [ref=e236]: "20"
            - generic "2026-12-21" [ref=e238]: "21"
            - generic "2026-12-22" [ref=e240]: "22"
            - generic "2026-12-23" [ref=e242]: "23"
            - generic "2026-12-24" [ref=e244]: "24"
            - generic "2026-12-25" [ref=e246]: "25"
            - generic "2026-12-26" [ref=e248]: "26"
            - generic "2026-12-27" [ref=e250]: "27"
            - generic "2026-12-28" [ref=e252]: "28"
            - generic "2026-12-29" [ref=e254]: "29"
            - generic "2026-12-30" [ref=e256]: "30"
            - generic "2026-12-31" [ref=e258]: "31"
          - paragraph [ref=e260]: Orange tiles indicate completed training days; Scarlet Bikini tiles mark deload sessions.
      - generic [ref=e261]:
        - generic [ref=e263]:
          - paragraph [ref=e264]: Auto-Updated Benchmarks
          - heading "Personal Records (PR) Tracker" [level=2] [ref=e265]
        - paragraph [ref=e272]: Personal Records update automatically whenever you log a new heaviest lift, estimated 1RM, or set volume.
      - generic [ref=e273]:
        - generic [ref=e275]:
          - paragraph [ref=e276]: Linked Anthropometrics
          - heading "Weight & Body Measurements Log" [level=2] [ref=e277]
        - generic [ref=e282]:
          - generic [ref=e283]:
            - generic [ref=e284]:
              - paragraph [ref=e285]: Tape Placement Guide
              - heading "Where to Measure Chest, Waist, Arms & Thighs" [level=3] [ref=e286]
            - button "Hide Visual Guide" [ref=e287] [cursor=pointer]
          - generic [ref=e288]:
            - img "Anatomical tape measurement landmarks for Chest, Upper Arm, Waist, and Thigh" [ref=e290]
            - paragraph [ref=e291]: "Measure in the morning before food for consistent comparisons: chest at mid-sternum, upper arm flexed at mid-bicep, waist at navel, and thigh at mid-quad."
        - generic [ref=e292]:
          - generic [ref=e293]:
            - generic [ref=e294]: Date
            - textbox [ref=e295]: 2026-12-10
          - generic [ref=e296]:
            - generic [ref=e297]: Weight (kg)
            - spinbutton "Enter kg" [ref=e298]
          - generic [ref=e299]:
            - generic [ref=e300]: Body Fat %
            - spinbutton "Optional %" [ref=e301]
          - generic [ref=e302]:
            - generic [ref=e303]: Waist (cm)
            - spinbutton "Navel" [ref=e304]
          - generic [ref=e305]:
            - generic [ref=e306]: Chest (cm)
            - spinbutton "Sternum" [ref=e307]
          - generic [ref=e308]:
            - generic [ref=e309]: Arms (cm)
            - spinbutton "Mid-bicep" [ref=e310]
          - generic [ref=e311]:
            - generic [ref=e312]: Thighs (cm)
            - spinbutton "Mid-thigh" [ref=e313]
          - generic [ref=e314]:
            - generic [ref=e315]: Check-In Notes
            - textbox "Morning fasted weigh-in, hydration, recovery notes..." [ref=e316]
          - button "Log Check-In" [ref=e318] [cursor=pointer]
      - generic [ref=e319]:
        - generic [ref=e321]:
          - paragraph [ref=e322]: Recovery & Joint Monitoring
          - heading "Injury & Pain Notes History" [level=2] [ref=e323]
        - paragraph [ref=e327]: No pain or injury flags recorded. Any joint tightness or pain notes entered in the workout logger will appear here chronologically.
  - contentinfo [ref=e328]:
    - generic [ref=e329]: Maloxie Strength Log & AI Training Studio · Local Workspace
    - paragraph [ref=e332]: Components from React Bits and React Drops
```

# Test source

```ts
  52  |     await page.waitForTimeout(200);
  53  | 
  54  |     await expect(page).toHaveScreenshot(`${testInfo.project.name}-cover.png`, {
  55  |       fullPage: false,
  56  |     });
  57  |     expect(errors).toEqual([]);
  58  |   });
  59  | 
  60  |   test('language switcher changes UI copy across all 6 languages and persists', async ({
  61  |     page,
  62  |   }, testInfo) => {
  63  |     const errors: string[] = [];
  64  |     page.on('pageerror', (err) => errors.push(err.message));
  65  | 
  66  |     await page.goto('/', { waitUntil: 'domcontentloaded' });
  67  |     await page.getByRole('heading', { name: /Heavy iron/i }).waitFor({ state: 'visible' });
  68  | 
  69  |     const cases = [
  70  |       { option: 'Français', coverHeading: /La fonte mesurée/i, htmlLang: 'fr' },
  71  |       { option: 'Español', coverHeading: /Hierro pesado/i, htmlLang: 'es' },
  72  |       { option: 'Português', coverHeading: /Ferro pesado/i, htmlLang: 'pt' },
  73  |       { option: '日本語', coverHeading: /重き鉄を/i, htmlLang: 'ja' },
  74  |       { option: 'Bahasa Indonesia', coverHeading: /Beban berat/i, htmlLang: 'id' },
  75  |     ];
  76  | 
  77  |     for (const c of cases) {
  78  |       await page.getByTestId('language-switcher-btn').click();
  79  |       const menu = page.getByRole('menu');
  80  |       await expect(menu).toBeVisible();
  81  |       await menu.getByRole('menuitemradio', { name: new RegExp(c.option, 'i') }).click();
  82  |       await expect(page.getByRole('heading', { name: c.coverHeading })).toBeVisible();
  83  |       const langAttr = await page.evaluate(() => document.documentElement.lang);
  84  |       expect(langAttr).toBe(c.htmlLang);
  85  |       await assertNoHorizontalOverflow(page, `${testInfo.project.name}-lang-${c.htmlLang}`);
  86  |     }
  87  | 
  88  |     // Verify selected language persists across page reload (Bahasa Indonesia -> workspace)
  89  |     await page.reload({ waitUntil: 'domcontentloaded' });
  90  |     await expect(page.getByRole('heading', { name: /Beban berat/i })).toBeVisible();
  91  | 
  92  |     // Enter workspace in Indonesian, verify header/hero localized, then restore English
  93  |     await page.getByRole('button', { name: /Lanjutkan sebagai Tamu/i }).click();
  94  |     await expect(page.getByRole('heading', { name: /Setiap set terukur/i })).toBeVisible();
  95  | 
  96  |     await page.getByTestId('language-switcher-btn').click();
  97  |     await page.getByRole('menu').getByRole('menuitemradio', { name: /English/i }).click();
  98  |     await expect(page.getByRole('heading', { name: /Every set measured/i })).toBeVisible();
  99  | 
  100 |     expect(errors).toEqual([]);
  101 |   });
  102 | 
  103 |   test('workspace tabs, rest timer alerts, reminders, and offline mode render cleanly', async ({
  104 |     page,
  105 |     context,
  106 |   }, testInfo) => {
  107 |     const errors: string[] = [];
  108 |     page.on('pageerror', (err) => errors.push(err.message));
  109 | 
  110 |     await page.goto('/', { waitUntil: 'domcontentloaded' });
  111 | 
  112 |     // Enter Guest Workspace
  113 |     await page.getByRole('button', { name: /Continue as Guest/i }).click();
  114 |     await page.getByRole('heading', { name: /Every set measured|Welcome back/i }).waitFor({
  115 |       state: 'visible',
  116 |     });
  117 |     await page.waitForTimeout(450);
  118 | 
  119 |     await assertNoHorizontalOverflow(page, `${testInfo.project.name}-dashboard`);
  120 |     // Verify Visual Quick-Start Guide images on empty Dashboard load cleanly
  121 |     const dashImgsLoaded = await page.evaluate(() => {
  122 |       const imgs = Array.from(document.querySelectorAll('img'));
  123 |       return imgs.length > 0 && imgs.every((img) => img.complete && img.naturalWidth > 0);
  124 |     });
  125 |     expect(dashImgsLoaded, 'Dashboard visual guide images must load with naturalWidth > 0').toBe(true);
  126 |     await expect(page).toHaveScreenshot(`${testInfo.project.name}-dashboard.png`, {
  127 |       fullPage: false,
  128 |     });
  129 | 
  130 |     // Navigate to Workout Log & verify Rest Timer notification controls + blank new-user inputs + visual guides
  131 |     await page.getByRole('button', { name: 'Workout Log' }).first().click();
  132 |     await page.getByRole('heading', { name: /Log Sets, RPE/i }).waitFor({ state: 'visible' });
  133 |     await expect(page.getByRole('button', { name: /Enable Alerts|Alerts On|Muted/i })).toBeVisible();
  134 |     await expect(page.getByPlaceholder(/Heavy Upper Push/i)).toHaveValue('');
  135 |     await expect(page.getByPlaceholder('Hours')).toHaveValue('');
  136 |     await expect(page.getByPlaceholder('1–10').first()).toHaveValue('');
  137 |     await expect(page.getByPlaceholder('1–10').nth(1)).toHaveValue('');
  138 |     const loggerImgsLoaded = await page.evaluate(() => {
  139 |       const imgs = Array.from(document.querySelectorAll('img'));
  140 |       return imgs.length > 0 && imgs.every((img) => img.complete && img.naturalWidth > 0);
  141 |     });
  142 |     expect(loggerImgsLoaded, 'Workout Log visual guide images must load cleanly').toBe(true);
  143 |     await page.waitForTimeout(300);
  144 | 
  145 |     await assertNoHorizontalOverflow(page, `${testInfo.project.name}-logger`);
  146 |     await expect(page).toHaveScreenshot(`${testInfo.project.name}-logger.png`, {
  147 |       fullPage: false,
  148 |     });
  149 | 
  150 |     // Navigate to Progress Analytics & verify Body Measurement guide image + blank numeric inputs
  151 |     await page.getByRole('button', { name: 'Progress' }).first().click();
> 152 |     await page.getByRole('heading', { name: /Strength, Readiness & Body Trends/i }).waitFor({ state: 'visible' });
      |                                                                                     ^ Error: locator.waitFor: Test timeout of 60000ms exceeded.
  153 |     await page.waitForTimeout(250);
  154 |     await assertNoHorizontalOverflow(page, `${testInfo.project.name}-progress`);
  155 |     const progressImgsLoaded = await page.evaluate(() => {
  156 |       const imgs = Array.from(document.querySelectorAll('img'));
  157 |       return imgs.length > 0 && imgs.every((img) => img.complete && img.naturalWidth > 0);
  158 |     });
  159 |     expect(progressImgsLoaded, 'Progress body-measurement guide image must load cleanly').toBe(true);
  160 | 
  161 |     // Navigate to Library & verify Goals empty state + guide image, then Reminders tab
  162 |     await page.getByRole('button', { name: 'Library' }).first().click();
  163 |     await page.getByRole('heading', { name: /Goals, Exercise Library/i }).waitFor({ state: 'visible' });
  164 |     await page.waitForTimeout(200);
  165 |     const goalsImgsLoaded = await page.evaluate(() => {
  166 |       const imgs = Array.from(document.querySelectorAll('img'));
  167 |       return imgs.length > 0 && imgs.every((img) => img.complete && img.naturalWidth > 0);
  168 |     });
  169 |     expect(goalsImgsLoaded, 'Library & Goals guide image must load cleanly').toBe(true);
  170 | 
  171 |     await page.getByRole('button', { name: 'Reminders' }).click();
  172 |     await page.getByRole('heading', { name: /Training & Habit Alerts/i }).waitFor({
  173 |       state: 'visible',
  174 |     });
  175 |     await expect(page.getByPlaceholder(/Afternoon Pull Session/i)).toHaveValue('');
  176 |     await page.waitForTimeout(250);
  177 | 
  178 |     await assertNoHorizontalOverflow(page, `${testInfo.project.name}-reminders`);
  179 |     await expect(page).toHaveScreenshot(`${testInfo.project.name}-reminders.png`, {
  180 |       fullPage: false,
  181 |     });
  182 | 
  183 |     // Navigate to Maloxie AI Crystal Ball
  184 |     await page.getByRole('button', { name: 'Maloxie AI' }).first().click();
  185 |     await page.waitForTimeout(300);
  186 |     const aiImgsLoaded = await page.evaluate(() => {
  187 |       const imgs = Array.from(document.querySelectorAll('img'));
  188 |       return imgs.length > 0 && imgs.every((img) => img.complete && img.naturalWidth > 0);
  189 |     });
  190 |     expect(aiImgsLoaded, 'Maloxie AI guide image must load cleanly').toBe(true);
  191 |     await assertNoHorizontalOverflow(page, `${testInfo.project.name}-ai`);
  192 |     await expect(page).toHaveScreenshot(`${testInfo.project.name}-ai.png`, {
  193 |       fullPage: false,
  194 |     });
  195 | 
  196 |     // Verify Web App Manifest & offline indicator behavior
  197 |     const manifestRes = await page.request.get('/manifest.webmanifest');
  198 |     expect(manifestRes.status()).toBe(200);
  199 |     const manifest = await manifestRes.json();
  200 |     expect(manifest.short_name).toBe('Maloxie');
  201 |     expect(manifest.display).toBe('standalone');
  202 |     expect(Array.isArray(manifest.icons)).toBe(true);
  203 |     expect(manifest.icons.length).toBeGreaterThanOrEqual(3);
  204 | 
  205 |     await context.setOffline(true);
  206 |     await page.evaluate(() => window.dispatchEvent(new Event('offline')));
  207 |     await expect(page.getByTestId('offline-indicator')).toBeVisible();
  208 |     await context.setOffline(false);
  209 |     await page.evaluate(() => window.dispatchEvent(new Event('online')));
  210 | 
  211 |     expect(errors).toEqual([]);
  212 |   });
  213 | });
  214 | 
```