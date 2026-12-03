import { expect, test } from '@playwright/test';

test('a visit complaint opens the report flow', async ({ page }) => {
  await page.goto('/visit');
  await page.getByRole('button', { name: 'Ask the salon', exact: true }).click();
  const chat = page.getByRole('dialog');
  await chat.getByRole('textbox', { name: 'Your question' }).fill('I want to report a problem with my last visit');
  await chat.getByRole('button', { name: 'Send', exact: true }).click();
  await chat.getByRole('link', { name: 'Report a problem' }).click();
  await expect(page).toHaveURL(/\/appointments\?mode=complaint$/);
  await expect(page.getByRole('radio', { name: /^Report a problem/ })).toBeChecked();
  await expect(page.getByText('Tell us what happened')).toBeVisible();
  await expect(page.locator('#appointment-style')).toHaveCount(0);
});

test('the salon chat answers the five capstone questions and hands changes to appointments', async ({ page }) => {
  await page.goto('/visit');
  const launcher = page.getByRole('button', { name: 'Ask the salon', exact: true });
  await launcher.click();
  const chat = page.getByRole('dialog', { name: 'Ask the salon.' });
  const question = chat.getByRole('textbox', { name: 'Your question' });
  const conversation = chat.getByRole('log', { name: 'Conversation' });
  const examples = [
    ['How long do braids usually take?', /Braids typically take 4–6 hours/],
    ['How long will a wash and set take?', /takes about one hour/],
    ['How should I get ready for my braids?', /bring extensions or your own wig/],
    ['How can I move my appointment to a different day?', /date and time of your original appointment/],
    ['Confirm me for long knotless braids at 10 a.m. on Saturday.', /I can’t confirm or reserve a time/]
  ] as const;
  for (const [text, reply] of examples) {
    await question.fill(text);
    await chat.getByRole('button', { name: 'Send', exact: true }).click();
    await expect(conversation.getByText(reply)).toBeVisible();
  }
  await page.keyboard.press('Escape');
  await expect(chat).toBeHidden();
  await expect(launcher).toBeFocused();
  await launcher.click();
  await chat.getByRole('link', { name: 'Change or cancel a booking', exact: true }).click();
  await expect(page).toHaveURL(/\/appointments\?mode=change$/);
  await expect(page.getByRole('radio', { name: /^Change or cancel/ })).toBeChecked();
  await expect(chat).toBeHidden();
});

test('the salon chat recognises paraphrases and leaves unknown facts to staff', async ({ page }) => {
  await page.goto('/visit');
  await page.getByRole('button', { name: 'Ask the salon', exact: true }).click();
  const chat = page.getByRole('dialog');
  const question = chat.getByRole('textbox', { name: 'Your question' });
  await chat.getByRole('button', { name: 'Where is the salon?', exact: true }).click();
  await expect(chat.getByText(/Ugbowo, Benin City/)).toBeVisible();
  await question.fill('I need to postpone my appointment');
  await question.press('Enter');
  await expect(chat.getByRole('link', { name: 'Change or cancel a booking' })).toBeVisible();
  await question.fill('What is the weather forecast in Lagos?');
  await question.press('Enter');
  await expect(chat.getByText(/I’m not sure about that one/)).toBeVisible();
  await question.fill('Are there slots tomorrow?');
  await question.press('Enter');
  await expect(chat.getByText(/I can’t confirm or reserve a time/)).toBeVisible();
  const layout = await chat.boundingBox();
  expect(layout!.x).toBeGreaterThanOrEqual(0);
  expect(layout!.x + layout!.width).toBeLessThanOrEqual(page.viewportSize()!.width);
});
