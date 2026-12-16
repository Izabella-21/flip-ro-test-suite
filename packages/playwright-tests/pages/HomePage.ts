import { Page, Locator } from '@playwright/test'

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
    }

    async openStorefront(): Promise<void> {
        if (await this.goToStoreButton.isVisible().catch(() => false)) {
            await this.goToStoreButton.click()
            await this.page.waitForLoadState('domcontentloaded')
        }
    }

    async searchFor(query: string): Promise<void> {
        await this.openStorefront()
        await this.searchInput.waitFor({ state: 'visible', timeout: 15000 })
        await this.searchInput.fill(query)
        await this.searchInput.press('Enter')
    }

    async openFirstAvailableProduct(): Promise<void> {
        await this.availableProductButtons.first().waitFor({ state: 'visible', timeout: 15000 })
        await this.availableProductButtons.first().click()
    }
}
