import type { Page } from '@playwright/test'

export async function openRoom(page: Page, nickname: string, team: 'Rot' | 'Blau') {
  await page.goto('/')
  await page.getByLabel('Spitzname').fill(nickname)
  await page.getByRole('radio', { name: team }).check()
  await page.getByRole('button', { name: 'Raum eröffnen' }).click()
}

export function roomCode(page: Page) {
  return page.locator('dt:text-is("Raum-Code") + dd')
}

export function invitationLink(page: Page) {
  return page.locator('dt:text-is("Einladungslink") + dd')
}
