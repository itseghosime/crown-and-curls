import { expect, test } from '@playwright/test';

test('the reviewer route stays disabled without a dedicated password', async ({ page }) => {
  const response = await page.goto('/staff/review');
  expect(response?.headers()['cache-control']).toBe('private, no-store');
  expect(response?.headers()['x-robots-tag']).toBe('noindex, nofollow');
  await expect(page.getByText('Staff sign-in is being configured.')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Requests', exact: true })).toHaveCount(0);

  const action = await page.request.post('/staff/review?/signIn', {
    headers: { origin: new URL(page.url()).origin, accept: 'application/json', 'x-sveltekit-action': 'true' },
    form: { email: 'reviewer@crownandcurls.example', password: 'test-only-unconfigured' }
  });
  expect(await action.json()).toMatchObject({ type: 'failure', status: 503 });
});

test('the signed-out staff route does not expose requests or accept booking actions', async ({ page }) => {
  const response = await page.goto('/staff');
  expect(response?.headers()['cache-control']).toBe('private, no-store');
  expect(response?.headers()['x-robots-tag']).toBe('noindex, nofollow');
  expect(response?.headers()['referrer-policy']).toBe('same-origin');
  await expect(page.getByRole('heading', { name: 'Salon diary.' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Requests', exact: true })).toHaveCount(0);
  await expect
    .poll(() => page.locator('.staff-login-photo img').evaluate((image: HTMLImageElement) => image.naturalWidth))
    .toBeGreaterThan(0);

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

test('staff can resolve a visit report without creating an appointment', async ({ page }) => {
  await page.goto('http://127.0.0.1:4174/staff');
  await page.getByRole('button', { name: 'Open demo diary' }).click();
  await page.getByRole('button', { name: /^Needs attention/ }).click();
  const reports = page.getByRole('list', { name: 'Booking requests' });
  await reports.getByRole('button', { name: /Efe Cole.*Visit report/ }).click();
  const detail = page.getByRole('region', { name: 'Efe Cole' });
  await expect(detail.getByRole('button', { name: 'Confirm booking' })).toHaveCount(0);
  await expect(detail.getByRole('link', { name: 'Draft client email' })).toHaveAttribute('href', /visit%20report/);
  await detail.getByRole('button', { name: 'Mark resolved' }).click();
  await expect(detail.getByRole('status')).toHaveText('Visit report marked resolved.');
  await page.getByRole('button', { name: 'History', exact: true }).click();
  await expect(reports.getByRole('button', { name: /Efe Cole.*Resolved/ })).toBeVisible();
});

test('staff can find the original appointment, browse its day and manage enquiries', async ({ page }) => {
  await page.goto('http://127.0.0.1:4174/staff');
  await page.getByRole('button', { name: 'Open demo diary' }).click();
  await expect(page.getByRole('group', { name: 'Diary overview' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Requests', exact: true })).toBeVisible();

  await page.getByRole('button', { name: /^Change requests/ }).click();
  await expect(page.getByRole('list', { name: 'Booking requests' }).getByRole('button')).toHaveCount(1);
  await page.getByRole('button', { name: 'Find original appointment' }).click();

  const details = page.getByRole('region', { name: 'Ada James' });
  await expect(details.getByText('Confirmed', { exact: true })).toBeVisible();
  await expect(details.getByRole('link', { name: 'Draft client email' })).toHaveAttribute('href', /appointment%20is%20confirmed/);
  const firstDay = (await details.getByLabel('Start', { exact: true }).inputValue()).slice(0, 10);
  await page.getByRole('button', { name: 'Stylist schedule', exact: true }).click();
  const schedule = page.getByRole('region', { name: 'Stylist schedule' });
  await schedule.getByLabel('Date', { exact: true }).fill(firstDay);
  await schedule.getByRole('combobox', { name: 'Stylist', exact: true }).selectOption('Joy');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
  await expect(schedule.getByRole('region', { name: 'Osas schedule' })).toHaveCount(0);
  await expect(schedule.getByRole('button', { name: /Ada James.*Wash & set/ })).toBeVisible();
  await schedule.getByRole('button', { name: 'Next day' }).click();
  await expect(schedule.getByText('No confirmed appointments.')).toBeVisible();
  await schedule.getByRole('button', { name: 'Previous day' }).click();
  await schedule.getByRole('button', { name: /Ada James.*Wash & set/ }).click();
  await expect(details.getByRole('heading', { name: 'Ada James', exact: true })).toBeFocused();
  await details.getByLabel('Start', { exact: true }).fill(firstDay + 'T14:00');
  await details.getByLabel('End', { exact: true }).fill(firstDay + 'T15:00');
  await details.getByRole('button', { name: 'Reschedule' }).click();
  await expect(details.getByRole('status')).toHaveText('Appointment rescheduled.');
  await expect(details.getByRole('link', { name: 'Draft client email' })).toHaveAttribute('href', /14%3A00/);
  await expect(details.getByRole('button', { name: 'Confirm cancellation' })).toBeHidden();
  await details.getByText('Cancel booking', { exact: true }).click();
  await details.getByRole('button', { name: 'Confirm cancellation' }).click();
  await expect(details.getByRole('status')).toHaveText('Appointment cancelled.');

  await page.getByRole('button', { name: /^Awaiting review/ }).click();
  const search = page.getByRole('searchbox', { name: 'Find a request' });
  await search.fill('glueless');
  const queue = page.getByRole('list', { name: 'Booking requests' });
  await expect(queue.getByRole('button')).toHaveCount(1);
  await queue.getByRole('button', { name: /Nosa Williams/ }).click();
  const request = page.getByRole('region', { name: 'Nosa Williams' });
  await expect(request.getByRole('button', { name: 'Confirm decline' })).toBeHidden();
  await request.getByText('Decline request', { exact: true }).click();
  await request.getByRole('button', { name: 'Confirm decline' }).click();
  await expect(request.getByRole('status')).toHaveText('Request declined.');
  await expect(page.getByText('No requests match your search.')).toBeVisible();
  await page.getByRole('button', { name: 'History', exact: true }).click();
  await expect(queue.getByRole('button', { name: /Nosa Williams.*Declined/ })).toBeVisible();
});
