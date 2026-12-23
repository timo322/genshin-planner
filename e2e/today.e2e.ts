import { expect, test, type Page } from '@playwright/test'

// Tuesday 22 Dec 2026, midday in Europe: what is farmable depends on the day.
const TUESDAY = new Date('2026-12-22T11:00:00Z')

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(TUESDAY)
  // Hermetic: no portraits or icons from third parties (the app falls back).
  await page.route(/enka\.network|gi\.yatta\.moe/, (r) => r.abort())
})

async function openSample(page: Page) {
  await page.goto('/')
  await page.getByRole('button', { name: 'Voir avec des données d’exemple' }).click()
  await expect(page.locator('.card')).toHaveCount(8)
}

test('the sample account shows a card per character', async ({ page }) => {
  await openSample(page)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Bon mardi !')
  await expect(page.locator('.card').first()).not.toHaveClass(/card--later/)
})

test('an invalid UID is refused with a message', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Ton UID Genshin').fill('123')
  await page.getByRole('button', { name: 'Afficher ma journée' }).click()
  await expect(page.getByRole('alert')).toBeVisible()
  await expect(page.locator('.card')).toHaveCount(0)
})

test('+1 adds a book, and the stock survives a reload', async ({ page }) => {
  await openSample(page)
  const card = page.locator('.card').first()
  const id = await card.getAttribute('data-id')
  const count = card.locator('.card__count b')
  await expect(count).toHaveText('0')
  await card.locator('.btn-add').first().click()
  await expect(count).toHaveText('1')
  await page.reload()
  await expect(page.locator(`.card[data-id="${id}"] .card__count b`)).toHaveText('1')
})

test('the stock detail lists books, materials and the weapon', async ({ page }) => {
  await openSample(page)
  const card = page.locator('.card').first()
  await card.getByText('Détail du stock').click()
  await expect(card.locator('.card__section').first()).toHaveText(/Livres de talent/i)
  await expect(card.locator('.card__weapon')).toBeVisible()
  await expect(card.locator('.mat').first()).toBeVisible()
})

test('a goal change applies to the card and persists', async ({ page }) => {
  await openSample(page)
  const card = page.locator('.card[data-id="10000032"]') // Bennett
  await card.locator('.card__goal').click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: /^Max/ }).click()
  await dialog.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(dialog).toBeHidden()
  await expect(card.locator('.card__goal')).toContainText('10/10/10')
  await page.reload()
  await expect(page.locator('.card[data-id="10000032"] .card__goal')).toContainText('10/10/10')
})

test('the app opens offline once visited', async ({ page, context }) => {
  await openSample(page)
  await page.evaluate(() => navigator.serviceWorker.ready)
  await page.reload() // now controlled by the service worker
  await expect(page.locator('.card')).toHaveCount(8)
  await context.setOffline(true)
  await page.reload()
  await expect(page.locator('.card')).toHaveCount(8)
})

test('a resin reminder downloads a calendar event at full resin', async ({ page }) => {
  await openSample(page)
  await page.getByRole('button', { name: 'Saisir ma résine' }).click()
  await page.getByLabel('Résine').fill('120')
  await page.getByLabel('Résine').press('Enter')
  // 80 resin to go at 8 min each: full at 22:40 Paris time (21:40 UTC).
  const remind = page.getByRole('button', { name: /Ajouter un rappel/ })
  await expect(remind).toHaveAccessibleName(/22:40/)
  const download = page.waitForEvent('download')
  await remind.click()
  const file = await download
  expect(file.suggestedFilename()).toBe('resine-pleine.ics')
  const ics = await (await file.createReadStream()).toArray().then((c) => Buffer.concat(c).toString())
  expect(ics).toContain('DTSTART:20261222T214000Z')
})

test('a name opens the profile card, and back returns to Today', async ({ page }) => {
  await openSample(page)
  await page.getByRole('link', { name: 'Profil de Bennett' }).click()
  await expect(page).toHaveURL(/\/perso\/10000032$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Bennett')
  await expect(page.locator('.tcg')).toHaveClass(/tcg--r4/)
  // The portrait stands in until the splash art (up to 2 MB) arrives.
  await expect(page.locator('.tcg__ph')).toBeAttached()
  await page.getByRole('link', { name: 'Retour à la page précédente' }).click()
  await expect(page).toHaveURL(/\/$/)
  await expect(page.locator('.card')).toHaveCount(8)
})

test('a profile deep link opens directly, gold frame for 5 stars', async ({ page }) => {
  await openSample(page)
  await page.goto('/perso/10000073')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Nahida')
  await expect(page.locator('.tcg')).toHaveClass(/tcg--r5/)
  await page.goBack()
  await expect(page.locator('.card')).toHaveCount(8)
})

test('a character outside the showcase still has a profile and guide', async ({ page }) => {
  await openSample(page)
  await page.goto('/perso/10000023')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Xiangling')
  await expect(page.locator('.profile__note')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Équipes' })).toBeVisible()
})

test('the roster lists every character, filters, and opens profiles without a UID', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('navigation', { name: 'Navigation' }).getByRole('link', { name: 'Persos' }).click()
  await expect(page).toHaveURL(/\/persos$/)
  const tiles = page.locator('.roster__grid a')
  const total = await tiles.count()
  expect(total).toBeGreaterThan(100)
  await page.getByRole('button', { name: 'Cryo' }).click()
  await page.getByRole('searchbox', { name: 'Chercher un perso' }).fill('ayaka')
  await expect(tiles).toHaveCount(1)
  await tiles.first().click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Kamisato Ayaka')
  await expect(page.getByRole('heading', { name: 'Équipes' })).toBeVisible()
  await page.getByRole('link', { name: 'Retour à la page précédente' }).click()
  await expect(page).toHaveURL(/\/persos$/)
})

test('the roster marquee shows four rows and opens a profile', async ({ page }) => {
  await page.goto('/persos')
  await page.getByRole('button', { name: 'Carrousel' }).click()
  await expect(page.locator('.marquee__row')).toHaveCount(4)
  // Rows never stop: tap the card under the middle of the first row, as a visitor would.
  const box = (await page.locator('.marquee__row').first().boundingBox())!
  const x = box.x + box.width / 2, y = box.y + box.height / 2
  await page.mouse.move(x, y) // pauses the row where there is a mouse
  // The row is paused: aim at the centre of the card nearest the middle (slanted cards leave gaps).
  const target = await page.evaluate(([px, py]) => {
    const row = document.elementFromPoint(px, py)?.closest('.marquee__row')
    const cards = [...(row?.querySelectorAll('a') ?? [])].map((a) => ({ a, r: a.getBoundingClientRect() })).filter(({ r }) => r.left >= 0 && r.right <= innerWidth)
    cards.sort((p, q) => Math.abs(p.r.left + p.r.width / 2 - px) - Math.abs(q.r.left + q.r.width / 2 - px))
    const c = cards[0]
    return c ? { x: c.r.left + c.r.width / 2, y: c.r.top + c.r.height / 2, name: c.a.querySelector('b')?.textContent?.trim() ?? '' } : null
  }, [x, y])
  const name = target!.name
  await page.mouse.click(target!.x, target!.y)
  await expect(page).toHaveURL(/\/perso\/\d+/)
  await expect(page.getByRole('heading', { level: 1, name })).toBeVisible()
})

test('a profile recommends artifact sets and shows the ones a showcase character wears', async ({ page }) => {
  await openSample(page)
  await page.goto('/perso/10000073')
  const section = page.locator('.guide__section', { has: page.getByRole('heading', { name: 'Artefacts' }) })
  await expect(section.locator('.relic')).toHaveCount(5)
  // The review: right set and main stats; the sample's CRIT rolls make it an A.
  await expect(section.locator('.review__grade b')).toHaveText('A')
  await expect(section.locator('.review__lines')).toContainText('Souvenir de forêt')
  await expect(section.locator('.review__mains [data-ok="false"]')).toHaveCount(0)
  await expect(section.locator('.worn__set')).toHaveText(/Souvenir de forêt\s*4 p\./)
  await expect(section.locator('.apick').first()).toContainText('Souvenir de forêt')
  await expect(section.locator('.apick').first()).toContainText('4 pièces')
})

test('a character outside the showcase can be followed by hand and joins Today', async ({ page }) => {
  await openSample(page)
  await page.goto('/perso/10000078') // Alhaitham: not in the sample showcase
  await page.getByRole('button', { name: 'Suivre ce perso' }).click()
  await page.getByLabel('Niveau').selectOption({ label: '80 (élevé)' })
  await page.getByLabel('Compétence').selectOption('8')
  await page.getByRole('button', { name: 'Suivre ce perso' }).click()
  await expect(page.getByText('Suivi à la main : niveau 80, aptitudes 1 / 8 / 1.')).toBeVisible()
  await page.goto('/')
  const card = page.locator('.card', { hasText: 'Alhaitham' })
  await expect(card).toBeVisible()
  await expect(card.locator('.card__manual')).toHaveText('Suivi à la main')
  // Stop following: the card leaves Today.
  await page.goto('/perso/10000078')
  await page.getByRole('button', { name: 'Ne plus suivre' }).click()
  await page.goto('/')
  await expect(page.locator('.card', { hasText: 'Alhaitham' })).toHaveCount(0)
})

test('the team calculator mixes a showcase character and a hand build', async ({ page }) => {
  await openSample(page)
  await page.goto('/perso/10000073')
  await page.getByRole('link', { name: 'Calculer ses dégâts dans une équipe →' }).click()
  await expect(page).toHaveURL(/\/calcul$/)
  const nahida = page.locator('.mem').first()
  await expect(nahida.getByRole('heading', { name: 'Nahida' })).toBeVisible()
  await expect(nahida.getByRole('button', { name: 'Vitrine', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Nombre de coups' }).click()
  await nahida.getByLabel('Nombre de « DGT appui simple » par rotation').fill('2')
  await page.locator('.calc__any select').selectOption({ label: 'Bennett' })
  const bennett = page.locator('.mem').nth(1)
  await expect(bennett.getByRole('button', { name: 'Build', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await bennett.getByLabel('Nombre de « DGT compétence » par rotation').fill('1')
  const result = page.locator('.calc__result')
  await expect(result.locator('.calc__bars li')).toHaveCount(2)
  await expect(result).toContainText('DPS de l’équipe')
  await expect(result.locator('b').first()).not.toHaveText('0')
})

test('the week page plans 7 days of domain runs', async ({ page }) => {
  await openSample(page)
  await page.getByRole('link', { name: 'Semaine' }).click()
  await expect(page).toHaveURL(/\/semaine$/)
  await expect(page.getByRole('heading', { name: 'Ta semaine de farm' })).toBeVisible()
  await expect(page.locator('.wday')).toHaveCount(7)
  await expect(page.locator('.wday').first()).toContainText('Aujourd’hui')
  await expect(page.locator('.wrun').first()).toBeVisible()
})

test('the banners page gives advice per featured 5★ and wish odds', async ({ page }) => {
  // The live calendar is external: serve a fixed phase instead.
  await page.route('**/api/banners', (route) => route.fulfill({
    json: { banners: [
      { kind: 'character', version: '7.3', start: Date.now() / 1000 - 86400, end: Date.now() / 1000 + 10 * 86400, five: [10000073], four: [10000032] },
      { kind: 'weapon', version: '7.3', start: Date.now() / 1000 - 86400, end: Date.now() / 1000 + 10 * 86400, five: [14511], four: [] },
    ] },
  }))
  await openSample(page)
  await page.getByRole('link', { name: 'Bannières' }).click()
  await expect(page).toHaveURL(/\/bannieres$/)
  const cards = page.locator('.banner')
  await expect(cards).toHaveCount(2)
  // Sample Nahida is C0 with a guide: advice talks about her C1.
  await expect(cards.first().locator('.feat__advice')).toContainText('C1')
  // A Thousand Floating Dreams is Nahida's signature, and the sample owns her.
  await expect(cards.nth(1).locator('.feat__advice')).toContainText('Nahida')
  await page.locator('.pity input').nth(1).fill('16000')
  await expect(page.locator('.pity__result')).toContainText('Avec 100 vœux')
})

test('a written combo is computed with each character’s effects', async ({ page }) => {
  await page.goto('/calcul')
  for (const name of ['Yae Miko', 'Odette', 'Valeriy', 'Mitya']) await page.locator('.calc__any select').selectOption({ label: name })
  await expect(page.locator('.mem')).toHaveCount(4)
  await page.getByLabel('Ton combo').fill('yae compétence x3 > odette compétence1 + compétence2 > valeriy compétence + attaque chargée + ultime > mitya compétence chargée + attaque chargée x5 + ultime')
  await expect(page.locator('.calc__errors')).toHaveCount(0)
  await expect(page.locator('.calc__steps li')).toHaveCount(9)
  // Two rotations by default: the first is the set-up, so the second deals more.
  await expect(page.locator('.calc__rots li')).toHaveCount(2)
  await expect(page.locator('.calc__rots li').first()).toContainText('mise en place')
  await expect(page.locator('.calc__bars li')).toHaveCount(4)
  // Yae's kit lists her passive; switching it off lowers the total.
  const total = page.locator('.calc__result b').nth(1)
  const before = await total.innerText()
  await page.locator('.mem').first().getByLabel(/Passif : DGT des sakuras/).uncheck()
  await expect(total).not.toHaveText(before)
})

test('a hand build starts from the guide’s build at level 90', async ({ page }) => {
  await page.goto('/calcul')
  await page.locator('.calc__any select').selectOption({ label: 'Yae Miko' })
  const yae = page.locator('.mem').first()
  const selects = yae.locator('.mem__build select')
  await expect(selects.nth(0)).toHaveValue('13') // level 90 (ascended)
  await expect(yae.locator('.mem__build label', { hasText: 'Arme (niveau 90)' }).locator('select')).not.toHaveValue('')
  await expect(yae.locator('.mem__build label', { hasText: 'Set d’artefacts' }).locator('select')).not.toHaveValue('')
})

test('quick search opens a profile, and arrows move to the next character', async ({ page, isMobile }) => {
  await page.goto('/persos')
  await page.getByRole('button', { name: /Recherche rapide|Quick search/ }).click()
  await page.getByRole('combobox').fill('furina')
  await page.getByRole('combobox').press('Enter')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Furina')
  if (!isMobile) {
    await page.keyboard.press('ArrowRight')
    await expect(page.getByRole('heading', { level: 1 })).not.toHaveText('Furina')
  }
  await page.goto('/persos')
  await expect(page.getByRole('navigation', { name: 'Consultés récemment' }).getByRole('link')).not.toHaveCount(0)
})

test('a shared team link loads the team in the calculator', async ({ page }) => {
  const team = { members: [{ key: '10000089', source: 'custom', build: { levelStep: 13, weaponId: null, setA: null, setB: null, sands: 'ATTACK_PERCENT', goblet: 'WATER_ADD_HURT', circlet: 'CRITICAL', rolls: {} }, talents: [10, 10, 10], buff: { atkPct: 0, atkFlat: 0, dmgPct: 0 }, reaction: 'none', infusion: false, counts: {} }, null, null, null], duration: 20, enemy: { level: 100, res: 10 }, resonances: {} }
  const code = Buffer.from(JSON.stringify(team)).toString('base64url')
  await page.goto(`/calcul?equipe=${code}`)
  await expect(page.getByText('Équipe chargée depuis le lien.')).toBeVisible()
  await expect(page.locator('.mem').first()).toContainText('Furina')
  await expect(page).toHaveURL(/\/calcul$/)
})
