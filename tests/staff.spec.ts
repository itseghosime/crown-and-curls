import { expect, test } from '@playwright/test';

test('the signed-out staff route does not expose requests or accept booking actions', async ({ page }) => {
  const response = await page.goto('/staff');
  expect(response?.headers()['cache-control']).toBe('private, no-store');
  expect(response?.headers()['x-robots-tag']).toBe('noindex, nofollow');
  expect(response?.headers()['referrer-policy']).toBe('same-origin');
  await expect(page.getByRole('heading', { name: 'Salon diary.' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Requests', exact: true })).toHaveCount(0);

  const action = await page.request.post('/staff?/booking', {
    headers: { origin: new URL(page.url()).origin, accept: 'application/json', 'x-sveltekit-action': 'true' },
    form: { action: 'confirm' }
  });
  const result = await action.json();
  expect(result).toMatchObject({ type: 'failure', status: 401 });
  expect(result.data).toContain('Sign in to update the diary.');
});

test('a native staff form passes the same-origin check', async ({ page }) => {
  await page.goto('/staff');
  const response = page.waitForResponse(request => request.request().method() === 'POST' && request.url().endsWith('/staff?/signOut'));
  await page.evaluate(() => {
    const form = document.createElement('form');
    form.method = 'post';
    form.action = '?/signOut';
    document.body.append(form);
    form.submit();
  });
  expect((await response).status()).toBe(303);
});
