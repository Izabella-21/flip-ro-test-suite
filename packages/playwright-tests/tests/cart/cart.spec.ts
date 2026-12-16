import { test, expect, Page } from '@playwright/test'
import { HomePage } from '../../pages/HomePage'
import { ProductPage } from '../../pages/ProductPage'
import { CartPage } from '../../pages/CartPage'
import { handleCookiePopup } from '../../utils/cookie-helper'

async function addFirstAvailableProduct(page: Page): Promise<string> {
    await handleCookiePopup(page)

    const homePage = new HomePage(page)
    await homePage.goto()
    await homePage.openFirstAvailableProduct()

    const productPage = new ProductPage(page)
    await productPage.productTitle.waitFor({
        state: 'visible',
        timeout: 15000,
    })

    const title = (await productPage.getProductTitle()).trim()
    await productPage.clickAddToCartButton()

    return title
}

async function openCartDrawer(page: Page, cartPage: CartPage): Promise<void> {
    const accessoryModal = page
        .locator('[role="dialog"]')
        .filter({ hasText: /Iti mai recomandam si:/i })
        .first()

    if (await accessoryModal.isVisible().catch(() => false)) {
        await page.keyboard.press('Escape')
        await expect(accessoryModal).not.toBeVisible({ timeout: 5000 })
    }

    if (!(await cartPage.cartDrawer.isVisible())) {
        const cartTrigger = page.locator('[data-cy="navbar-cart"]').first()
        await cartTrigger.scrollIntoViewIfNeeded()
        await cartTrigger.click()
    }

    await cartPage.waitForCartLoad()
}

test.describe('Flip.ro Shopping Cart', () => {
    test('Cart badge and drawer update after adding a product', async ({ page }) => {
        await addFirstAvailableProduct(page)

        const cartTrigger = page.locator('[data-cy="navbar-cart"]').first()
        await cartTrigger.waitFor({ state: 'visible', timeout: 15000 })
        await expect(cartTrigger).toContainText(/1/i)
        await expect(cartTrigger).toContainText(/Cosul meu/i)

        const cartPage = new CartPage(page)
        await openCartDrawer(page, cartPage)

        expect(await cartPage.getItemCount()).toBe(1)
        expect((await cartPage.getItemNames()).length).toBeGreaterThan(0)
        expect(await cartPage.getSubtotal()).toBeGreaterThan(0)
    })

    test('Accessory recommendation dialog appears after add to cart', async ({ page }) => {
        await addFirstAvailableProduct(page)

        const dialog = page
            .locator('[role="dialog"]')
            .filter({ hasText: /Iti mai recomandam si:/i })
            .first()

        await expect(dialog).toBeVisible({ timeout: 10000 })
    })

    test('Item can be removed from cart drawer and drawer can be closed', async ({ page }) => {
        await addFirstAvailableProduct(page)

        const cartPage = new CartPage(page)
        await openCartDrawer(page, cartPage)

        await cartPage.removeItem(0)
        expect(await cartPage.getItemCount()).toBe(0)

        await cartPage.closeCart()
    })
})
