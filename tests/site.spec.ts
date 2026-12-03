import { expect, test, type Page } from '@playwright/test';

const routes = ['/', '/styles', '/styles/braids', '/styles/braids/knotless-braids', '/gallery', '/appointments', '/visit'];

/** Waits for the intro curtain (full page loads only) so it does not cover what the test clicks. */
async function open(page: Page, path: string) {
  await page.goto(path);
  await expect(page.locator('.leader')).toHaveCount(0, { timeout: 10_000 });
}

for (const path of routes) {
  test(`${path} renders without errors or sideways scrolling`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => message.type() === 'error' && errors.push(message.text()));
    await open(page, path);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page).toHaveTitle(/Crown & Curls/);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });
}

test('the hero film has no visitor controls', async ({ page }) => {
  await open(page, '/');
  await expect(page.locator('.hero video')).toHaveAttribute('muted', '');
  await expect(page.locator('.hero button')).toHaveCount(0);
});

test('the chat launcher leaves the hero film disclosure readable', async ({ page }) => {
  await open(page, '/');
  const credit = await page.locator('.hero-credit').boundingBox();
  const crown = await page.getByRole('button', { name: 'Ask the salon' }).boundingBox();
  expect(credit).not.toBeNull();
  expect(crown).not.toBeNull();
  expect(credit!.x + credit!.width).toBeLessThan(crown!.x);
});

test('a new page opens at the top even after scrolling far down', async ({ page }) => {
  await open(page, '/');
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight * 0.7));
  await page.locator('footer a', { hasText: 'All styles' }).click();
  await expect(page).toHaveURL(/\/styles$/);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

test('a look booked from a style page arrives preselected and can be changed', async ({ page }) => {
  await open(page, '/appointments?service=wigs%2Fglueless-wig-installation');
  const select = page.locator('#appointment-style');
  await expect(select).toHaveValue('wigs/glueless-wig-installation');
  await expect(page.locator('.book-chosen strong')).toHaveText('Glueless wig installation');
  await select.selectOption('braids/box-braids');
  await expect(page.locator('.book-chosen strong')).toHaveText('Box braids');
});

test('the gallery filters and opens a keyboard-friendly viewer', async ({ page }) => {
  await open(page, '/gallery');
  // The chip shows how many photos its shelf holds; the wall should show exactly that many.
  const chip = page.getByRole('button', { name: /^Updos & bridal/ });
  const count = Number(await chip.locator('small').textContent());
  await chip.click();
  await expect(page.locator('.gal-item')).toHaveCount(count);
  const total = String(count).padStart(2, '0');
  const first = page.locator('.gal-item').first();
  await first.click();
  const viewer = page.locator('dialog.gal-box');
  await expect(viewer).toBeVisible();
  await expect(viewer.locator('.gal-count')).toHaveText(`01 / ${total}`);
  await page.keyboard.press('ArrowRight');
  await expect(viewer.locator('.gal-count')).toHaveText(`02 / ${total}`);
  await page.keyboard.press('Escape');
  await expect(viewer).toBeHidden();
  await expect(first).toBeFocused();
});

test('the before-and-after offers four looks and a draggable divider', async ({ page }) => {
  await open(page, '/');
  const section = page.locator('.transform');
  await expect(section.locator('.transform-looks button')).toHaveCount(4);
  const slider = section.locator('input[type="range"]');
  await slider.scrollIntoViewIfNeeded();
  await slider.fill('20');
  await expect(slider).toHaveValue('20');
});

test.describe('reduced motion', () => {
  test.skip(({ reducedMotion }) => reducedMotion !== 'reduce', 'Only for the reduced-motion project');

  test('scenes are not pinned and content shows without animation', async ({ page }) => {
    await open(page, '/');
    await expect(page.locator('.signature')).not.toHaveClass(/signature-live/);
    await expect(page.locator('.ritual')).not.toHaveClass(/ritual-live/);
    await expect(page.locator('.transform')).not.toHaveClass(/transform-live/);
    expect(await page.locator('.hero video').evaluate(video => (video as HTMLVideoElement).paused)).toBe(true);
    await expect(page.locator('.reveal-pending')).toHaveCount(0);
  });
});
