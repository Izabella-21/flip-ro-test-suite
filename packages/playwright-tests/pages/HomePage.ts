import { Page, Locator, expect } from '@playwright/test'

export class HomePage {
    readonly page: Page
    readonly goToStoreButton: Locator
    readonly searchInput: Locator
    readonly navMenu: Locator
    readonly navLinks: Locator
    readonly footer: Locator
    readonly footerLinks: Locator
    readonly availableProductButtons: Locator

    constructor(page: Page) {
        this.page = page
        this.goToStoreButton = page.getByRole('button', { name: /Mergi la flip\.ro/i }).first()
        this.searchInput = page
            .locator('[data-cy="navbar-search-input"], input[type="search"], input[placeholder*="Caut"]')
            .first()
        this.navMenu = page.locator('header nav, nav, [role="radiogroup"]').first()
        this.navLinks = page.locator('header a[href], nav a[href], [role="radio"]')
        this.footer = page.locator('footer, :text("© 2026 Flip.ro")').first()
        this.footerLinks = page.locator('footer a[href], a[href*="cookie"], a[href*="termeni"]')
        // Works on both desktop ("Vezi detalii" text) and mobile (icon-only 40px button)
        this.availableProductButtons = page.locator('button[data-cy="phone-view-pdp"]')
    }

    async goto(): Promise<void> {
        await this.page.goto('/', { waitUntil: 'domcontentloaded' })

        for (let attempt = 0; attempt < 3; attempt++) {
            const title = await this.page.title()
            if (!title.includes('429')) break
            await this.page.waitForTimeout(3000 * (attempt + 1))
            await this.page.reload({ waitUntil: 'domcontentloaded' })
        }
    }

    async openStorefront(): Promise<void> {
        if (await this.goToStoreButton.isVisible().catch(() => false)) {
            await this.goToStoreButton.click()
            await this.page.waitForURL(/\/magazin/, { timeout: 15000 }).catch(async () => {
                await this.page.goto('/magazin/', { waitUntil: 'domcontentloaded' })
            })
        } else if (!this.page.url().includes('/magazin')) {
            await this.page.goto('/magazin/', { waitUntil: 'domcontentloaded' })
        }
    }

    async searchFor(query: string): Promise<void> {
        await this.openStorefront()
        await this.searchInput.waitFor({ state: 'visible', timeout: 15000 })
        await this.searchInput.fill(query)
        await this.searchInput.press('Enter')
    }

    async openFirstAvailableProduct(): Promise<void> {
        await this.openStorefront()

        const productTarget = this.page
            .locator('a[href*="/magazin/"][href*="shape="], button[data-cy="phone-view-pdp"]')
            .first()

        await productTarget.waitFor({ state: 'visible', timeout: 20000 })

        await expect(async () => {
            if (!/\/magazin\/.+\/\d+/.test(this.page.url())) {
                await productTarget.click({ timeout: 5000 })
            }
            await expect(this.page).toHaveURL(/\/magazin\/.+\/\d+/, { timeout: 5000 })
        }).toPass({ timeout: 20000 })
    }

}
