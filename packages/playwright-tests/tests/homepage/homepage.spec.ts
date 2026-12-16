import { test, expect } from '@playwright/test'
import { HomePage } from '../../pages/HomePage'
import { handleCookiePopup } from '../../utils/cookie-helper'

test.describe('Flip.ro Homepage', () => {
    let homePage: HomePage

    test.beforeEach(async ({ page }) => {
        await handleCookiePopup(page)
        homePage = new HomePage(page)
        await homePage.goto()
    })

    test('@smoke - Homepage loads successfully', async ({ page }) => {
        await expect(page).toHaveTitle(/Flip/)
        await expect(page.locator('body')).toBeVisible()
    })

    test('Search input is visible and interactive', async () => {
        await homePage.openStorefront()
        await expect(homePage.searchInput).toBeVisible({ timeout: 15000 })
        await expect(homePage.searchInput).toBeEditable()

        await expect(async () => {
            await homePage.searchInput.fill('iPhone')
            await expect(homePage.searchInput).toHaveValue('iPhone', { timeout: 1000 })
        }).toPass({ timeout: 10000 })
    })

    test('Main navigation menu is present', async () => {
        await expect(homePage.navMenu).toBeVisible()
        expect(await homePage.navLinks.count()).toBeGreaterThan(0)
    })

    test('Footer contains important links', async () => {
        await homePage.openStorefront()
        await homePage.footer.scrollIntoViewIfNeeded()
        await expect(homePage.footer).toBeVisible()
        expect(await homePage.footerLinks.count()).toBeGreaterThan(2)
    })

})
