import { Page, Locator } from '@playwright/test'

export class ProductPage {
    readonly page: Page

    // Product information
    readonly productTitle: Locator
    readonly productPrice: Locator
    readonly newPrice: Locator
    readonly savings: Locator
    readonly condition: Locator

    // Product details
    readonly description: Locator
    readonly specifications: Locator
    readonly specificationsTab: Locator

    // Actions
    readonly addToCartButton: Locator

    // Images
    readonly mainImage: Locator
    readonly thumbnailImages: Locator

    constructor(page: Page) {
        this.page = page

        this.productTitle = page.locator('#pdp-title')
        this.productPrice = page.locator('#pdp-price-value').first()
        this.newPrice = page.locator('#pdp-price-new-value').first()
        this.savings = page.locator('#pdp-price-save-value').first()
        this.condition = page.getByText(/^Aspect:\s*.+/i).first()

        this.description = page.locator('#pdp-description')
        this.specifications = page.locator('#pdp-specs')
        this.specificationsTab = page.locator('button').filter({ hasText: /Vezi toate specificațiile/ })

        this.addToCartButton = page.getByRole('button', { name: /Adauga in cos/i }).first()

        this.mainImage = page.locator('img.cursor-zoom-in').first()
        this.thumbnailImages = page.locator('.relative.flex.gap-x-2 img')
    }

    async waitForPageLoad(): Promise<void> {
        await this.productTitle.waitFor({
            state: 'visible',
            timeout: process.env.CI ? 45000 : 20000
        })
        await this.page.waitForLoadState('domcontentloaded')
        await this.page.waitForTimeout(1000)
    }

    /**
     * Get product title
     */
    async getProductTitle(): Promise<string> {
        return await this.productTitle.textContent() || ''
    }

    /**
     * Internal helper to extract integer + optional <sup> cents from Flip.ro price elements
     * Example: "1.429<sup>99</sup> LEI" → 1429.99, "1.500 LEI" → 1500
     */
    private async extractFlipPrice(priceLocator: Locator): Promise<number> {
        const text = (await priceLocator.textContent()) || ''
        if (!text) return 0

        const supLocator = priceLocator.locator('sup').first()
        const hasSup = (await supLocator.count()) > 0

        if (hasSup) {
            const supText = ((await supLocator.textContent()) || '').replace(/\D/g, '')
            const mainText = text.replace(supText, '').replace(/\D/g, '')
            return supText ? parseFloat(`${mainText}.${supText}`) : Number(mainText)
        }

        // Fallback if formatted with comma/dot or whole number without <sup>
        const match = text.match(/[\d.,]+/)
        if (!match) return 0

        if (match[0].includes(',')) {
            return parseFloat(match[0].replace(/\./g, '').replace(',', '.'))
        }

        return Number(match[0].replace(/\./g, ''))
    }

    /**
     * Get current product price
     */
    async getProductPrice(): Promise<number> {
        return this.extractFlipPrice(this.productPrice)
    }

    /**
     * Get new product price (original price)
     */
    async getNewPrice(): Promise<number> {
        return this.extractFlipPrice(this.newPrice)
    }

    /**
     * Get savings amount
     */
    async getSavings(): Promise<number> {
        const savingsText = await this.savings.textContent() || ''
        const match = savingsText.match(/([\d.,]+)/)
        return match ? parseFloat(match[1].replace(/\./g, '').replace(',', '.')) : 0
    }

    /**
     * Get product condition
     */
    async getProductCondition(): Promise<string> {
        const rawText = (await this.condition.textContent()) || ''
        return rawText.replace(/^Aspect:\s*/i, '').trim()
    }

    /**
     * Get product description
     */
    async getProductDescription(): Promise<string> {
        return await this.description.textContent() || ''
    }

    /**
     * Get product specifications
     */
    async getProductSpecifications(): Promise<string> {
        return await this.specifications.textContent() || ''
    }

    /**
     * Click on specifications tab
     */
    async clickSpecificationsTab(): Promise<void> {
        await this.specificationsTab.click()
        await this.page.locator('.spec-row, .specification-item').first().waitFor({ state: 'visible' })
    }

    /**
     * Click on add to cart button
     */
    async clickAddToCartButton(): Promise<void> {
        await this.addToCartButton.waitFor({ state: 'visible', timeout: 5000 })

        // Scroll button into view and ensure viewport positioning
        await this.addToCartButton.scrollIntoViewIfNeeded()
        await this.page.waitForTimeout(800)

        // Click using evaluate to ensure it works even if partially obscured
        await this.addToCartButton.evaluate((element) => {
            ; (element as HTMLElement).click()
        })

        await this.page.waitForTimeout(500)
    }

    /**
     * Get main product image URL
     */
    async getMainImageUrl(): Promise<string> {
        return await this.mainImage.getAttribute('src') || ''
    }

    /**
     * Get all thumbnail image URLs
     */
    async getThumbnailImageUrls(): Promise<string[]> {
        const urls: string[] = []
        const count = await this.thumbnailImages.count()
        for (let i = 0; i < count; i++) {
            const url = await this.thumbnailImages.nth(i).getAttribute('src')
            if (url) urls.push(url)
        }
        return urls
    }

    /**
     * Verify product name matches expected
     */
    async verifyProductName(expectedName: string): Promise<boolean> {
        const actualName = await this.getProductTitle()
        return actualName.toLowerCase().includes(expectedName.toLowerCase())
    }
}
