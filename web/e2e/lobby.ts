import { expect, type Page } from '@playwright/test'

export async function openRoom(page: Page, nickname: string, team: 'Rot' | 'Blau') {
  await page.goto('/')
  await page.getByLabel('Spitzname').fill(nickname)
  await page.getByRole('radio', { name: team }).check()
  await page.getByRole('button', { name: 'Raum eröffnen' }).click()
}

export async function followInvitation(page: Page, memberOfRoom: Page) {
  await page.goto((await invitationLink(memberOfRoom).textContent())!)
  await expect(page.getByRole('heading', { name: /^Raum / })).toBeVisible()
}

export async function joinRoom(page: Page, nickname: string, team: 'Rot' | 'Blau') {
  await page.getByLabel('Spitzname').fill(nickname)
  await page.getByRole('radio', { name: team }).check()
  await page.getByRole('button', { name: 'Beitreten' }).click()
}

export function playersIn(page: Page, team: 'Rot' | 'Blau') {
  return page.getByRole('region', { name: `Team ${team}` }).getByTestId('nickname')
}

export function roomCode(page: Page) {
  return page.locator('dt:text-is("Raum-Code") + dd')
}

export function invitationLink(page: Page) {
  return page.locator('dt:text-is("Einladungslink") + dd')
}
