import { Page } from '@playwright/test'

const registeredPages = new WeakSet<Page>()

export async function handleCookiePopup(page: Page): Promise<void> {
    if (!registeredPages.has(page)) {
        registeredPages.add(page)

        const cookieDialog = page.locator('#CybotCookiebotDialogModal')
        const allowAllButton = cookieDialog.getByRole('button', {
            name: /Permite toate/i,
        })

        await page.addLocatorHandler(cookieDialog, async () => {
            if (await allowAllButton.isVisible().catch(() => false)) {
                await allowAllButton.click({ force: true }).catch(() => { })
            }
        })
    }
}
