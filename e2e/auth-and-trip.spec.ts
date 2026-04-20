import { expect, test } from '@playwright/test'

const baseUrl = process.env.E2E_BASE_URL ?? 'http://127.0.0.1:4173'
const e2eEmail = process.env.E2E_EMAIL
const e2ePassword = process.env.E2E_PASSWORD
const e2eTripId = process.env.E2E_TRIP_ID

test('login page renders the auth entrypoint', async ({ page }) => {
  await page.goto(`${baseUrl}/login`)

  await expect(page.getByRole('heading', { name: /welcome back/i })).toBeVisible()
  await expect(page.getByLabel('Email')).toBeVisible()
  await expect(page.getByLabel('Password')).toBeVisible()
  await expect(page.getByRole('button', { name: /sign in/i })).toBeVisible()
})

test.skip(
  !e2eEmail || !e2ePassword || !e2eTripId,
  'Requires E2E_EMAIL, E2E_PASSWORD, E2E_TRIP_ID, and a running app with Supabase/API services.',
)

test('user signs in and sees workspace controls', async ({ page }) => {
  await page.goto(`${baseUrl}/login`)

  await page.getByLabel('Email').fill(e2eEmail!)
  await page.getByLabel('Password').fill(e2ePassword!)
  await page.getByRole('button', { name: /sign in/i }).click()

  await page.goto(`${baseUrl}/trips/${e2eTripId}`)

  await expect(page.getByRole('heading', { name: /trip setup/i })).toBeVisible()
  await expect(page.getByRole('heading', { name: /chat/i })).toBeVisible()
})
