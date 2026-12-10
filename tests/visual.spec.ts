import { expect, test } from '@playwright/test';

async function assertNoHorizontalOverflow(page: import('@playwright/test').Page, label: string) {
  const dims = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(
    dims.scrollWidth,
    `${label}: horizontal overflow detected (${dims.scrollWidth} > ${dims.clientWidth})`
  ).toBeLessThanOrEqual(dims.clientWidth + 1);
}

test.describe('Maloxie visual regression & PWA checks', () => {
  test('cover page renders cleanly with full-bleed backdrop and no horizontal overflow', async ({
    page,
  }, testInfo) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.getByRole('heading', { name: /Heavy iron/i }).waitFor({ state: 'visible' });
    await page.waitForTimeout(450);

    await assertNoHorizontalOverflow(page, `${testInfo.project.name}-cover`);
    const installBtn = page.getByRole('button', { name: /Install App/i });
    await expect(installBtn).toBeVisible();
    await installBtn.click();
    const dialog = page.getByRole('dialog', { name: /Install Maloxie on Your Device/i });
    await expect(dialog).toBeVisible();
    const onTop = await page.evaluate(() => {
      const dlg = document.querySelector('[role="dialog"]');
      if (!dlg) return false;
      const topEl = document.elementFromPoint(window.innerWidth / 2, window.innerHeight / 2);
      return Boolean(topEl && dlg.contains(topEl));
    });
    expect(onTop, 'Install dialog must sit cleanly above hero controls').toBe(true);
    await page.getByRole('button', { name: 'Done' }).click();
    await expect(dialog).toBeHidden();

    // Scroll to bottom on phone/iPad and verify backdrop still covers the viewport bottom
    const bottomCheck = await page.evaluate(() => {
      window.scrollTo(0, document.body.scrollHeight);
      const canvas = document.querySelector('div[aria-label="Maloxie Sign In Page"] canvas');
      if (!canvas) return { ok: false, bottom: 0, vh: window.innerHeight };
      const rect = canvas.getBoundingClientRect();
      return { ok: rect.bottom >= window.innerHeight - 2, bottom: rect.bottom, vh: window.innerHeight };
    });
    expect(bottomCheck.ok, `Cover backdrop must reach viewport bottom (${JSON.stringify(bottomCheck)})`).toBe(true);

    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(200);

    await expect(page).toHaveScreenshot(`${testInfo.project.name}-cover.png`, {
      fullPage: false,
    });
    expect(errors).toEqual([]);
  });

  test('language switcher changes UI copy across all 6 languages and persists', async ({
    page,
  }, testInfo) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.getByRole('heading', { name: /Heavy iron/i }).waitFor({ state: 'visible' });

    const cases = [
      { option: 'Français', coverHeading: /La fonte mesurée/i, htmlLang: 'fr' },
      { option: 'Español', coverHeading: /Hierro pesado/i, htmlLang: 'es' },
      { option: 'Português', coverHeading: /Ferro pesado/i, htmlLang: 'pt' },
      { option: '日本語', coverHeading: /重き鉄を/i, htmlLang: 'ja' },
      { option: 'Bahasa Indonesia', coverHeading: /Beban berat/i, htmlLang: 'id' },
    ];

    for (const c of cases) {
      await page.getByTestId('language-switcher-btn').click();
      const menu = page.getByRole('menu');
      await expect(menu).toBeVisible();
      await menu.getByRole('menuitemradio', { name: new RegExp(c.option, 'i') }).click();
      await expect(page.getByRole('heading', { name: c.coverHeading })).toBeVisible();
      const langAttr = await page.evaluate(() => document.documentElement.lang);
      expect(langAttr).toBe(c.htmlLang);
      await assertNoHorizontalOverflow(page, `${testInfo.project.name}-lang-${c.htmlLang}`);
    }

    // Verify selected language persists across page reload (Bahasa Indonesia -> workspace)
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { name: /Beban berat/i })).toBeVisible();

    // Enter workspace in Indonesian, verify header/hero localized, then restore English
    await page.getByRole('button', { name: /Lanjutkan sebagai Tamu/i }).click();
    await expect(page.getByRole('heading', { name: /Setiap set terukur/i })).toBeVisible();

    await page.getByTestId('language-switcher-btn').click();
    await page.getByRole('menu').getByRole('menuitemradio', { name: /English/i }).click();
    await expect(page.getByRole('heading', { name: /Every set measured/i })).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('workspace tabs, rest timer alerts, reminders, and offline mode render cleanly', async ({
    page,
    context,
  }, testInfo) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/', { waitUntil: 'domcontentloaded' });

    // Enter Guest Workspace
    await page.getByRole('button', { name: /Continue as Guest/i }).click();
    await page.getByRole('heading', { name: /Every set measured|Welcome back/i }).waitFor({
      state: 'visible',
    });
    await page.waitForTimeout(450);

    await assertNoHorizontalOverflow(page, `${testInfo.project.name}-dashboard`);
    // Verify Visual Quick-Start Guide images on empty Dashboard load cleanly
    const dashImgsLoaded = await page.evaluate(() => {
      const imgs = Array.from(document.querySelectorAll('img'));
      return imgs.length > 0 && imgs.every((img) => img.complete && img.naturalWidth > 0);
    });
    expect(dashImgsLoaded, 'Dashboard visual guide images must load with naturalWidth > 0').toBe(true);
    await expect(page).toHaveScreenshot(`${testInfo.project.name}-dashboard.png`, {
      fullPage: false,
    });

    // Navigate to Workout Log & verify Rest Timer notification controls + blank new-user inputs + visual guides
    await page.getByRole('button', { name: 'Workout Log' }).first().click();
    await page.getByRole('heading', { name: /Log Sets, RPE/i }).waitFor({ state: 'visible' });
    await expect(page.getByRole('button', { name: /Enable Alerts|Alerts On|Muted/i })).toBeVisible();
    await expect(page.getByPlaceholder(/Heavy Upper Push/i)).toHaveValue('');
    await expect(page.getByPlaceholder('Hours')).toHaveValue('');
    await expect(page.getByPlaceholder('1–10').first()).toHaveValue('');
    await expect(page.getByPlaceholder('1–10').nth(1)).toHaveValue('');
    const loggerImgsLoaded = await page.evaluate(() => {
      const imgs = Array.from(document.querySelectorAll('img'));
      return imgs.length > 0 && imgs.every((img) => img.complete && img.naturalWidth > 0);
    });
    expect(loggerImgsLoaded, 'Workout Log visual guide images must load cleanly').toBe(true);
    await page.waitForTimeout(300);

    await assertNoHorizontalOverflow(page, `${testInfo.project.name}-logger`);
    await expect(page).toHaveScreenshot(`${testInfo.project.name}-logger.png`, {
      fullPage: false,
    });

    // Navigate to Progress Analytics & verify Body Measurement guide image + blank numeric inputs
    await page.getByRole('button', { name: 'Progress' }).first().click();
    await page.getByRole('heading', { name: /Progressive Overload, PRs/i }).waitFor({ state: 'visible' });
    await page.waitForTimeout(250);
    await assertNoHorizontalOverflow(page, `${testInfo.project.name}-progress`);
    const progressImgsLoaded = await page.evaluate(() => {
      const imgs = Array.from(document.querySelectorAll('img'));
      return imgs.length > 0 && imgs.every((img) => img.complete && img.naturalWidth > 0);
    });
    expect(progressImgsLoaded, 'Progress body-measurement guide image must load cleanly').toBe(true);

    // Navigate to Library & verify Goals empty state + guide image, then Reminders tab
    await page.getByRole('button', { name: 'Library' }).first().click();
    await page.getByRole('heading', { name: /Goals, Exercise Library/i }).waitFor({ state: 'visible' });
    await page.waitForTimeout(200);
    const goalsImgsLoaded = await page.evaluate(() => {
      const imgs = Array.from(document.querySelectorAll('img'));
      return imgs.length > 0 && imgs.every((img) => img.complete && img.naturalWidth > 0);
    });
    expect(goalsImgsLoaded, 'Library & Goals guide image must load cleanly').toBe(true);

    await page.getByRole('button', { name: 'Reminders' }).click();
    await page.getByRole('heading', { name: /Training & Habit Alerts/i }).waitFor({
      state: 'visible',
    });
    await expect(page.getByPlaceholder(/Afternoon Pull Session/i)).toHaveValue('');
    await page.waitForTimeout(250);

    await assertNoHorizontalOverflow(page, `${testInfo.project.name}-reminders`);
    await expect(page).toHaveScreenshot(`${testInfo.project.name}-reminders.png`, {
      fullPage: false,
    });

    // Navigate to Maloxie AI Crystal Ball
    await page.getByRole('button', { name: 'Maloxie AI' }).first().click();
    await page.waitForTimeout(300);
    const aiImgsLoaded = await page.evaluate(() => {
      const imgs = Array.from(document.querySelectorAll('img'));
      return imgs.length > 0 && imgs.every((img) => img.complete && img.naturalWidth > 0);
    });
    expect(aiImgsLoaded, 'Maloxie AI guide image must load cleanly').toBe(true);
    await assertNoHorizontalOverflow(page, `${testInfo.project.name}-ai`);
    await expect(page).toHaveScreenshot(`${testInfo.project.name}-ai.png`, {
      fullPage: false,
    });

    // Verify Web App Manifest & offline indicator behavior
    const manifestRes = await page.request.get('/manifest.webmanifest');
    expect(manifestRes.status()).toBe(200);
    const manifest = await manifestRes.json();
    expect(manifest.short_name).toBe('Maloxie');
    expect(manifest.display).toBe('standalone');
    expect(Array.isArray(manifest.icons)).toBe(true);
    expect(manifest.icons.length).toBeGreaterThanOrEqual(3);

    await context.setOffline(true);
    await page.evaluate(() => window.dispatchEvent(new Event('offline')));
    await expect(page.getByTestId('offline-indicator')).toBeVisible();
    await context.setOffline(false);
    await page.evaluate(() => window.dispatchEvent(new Event('online')));

    expect(errors).toEqual([]);
  });
});
