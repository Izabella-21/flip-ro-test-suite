interface ProviderOptions {
    id?: string
    config?: Record<string, unknown>
}

interface ProviderResponse {
    output?: string
    error?: string
}

export default class FlipShoppingAssistantProvider {
    protected providerId: string

    constructor(options: ProviderOptions) {
        this.providerId = options.id || 'flip-ro-shopping-assistant'
    }

    id(): string {
        return this.providerId
    }

    async callApi(prompt: string): Promise<ProviderResponse> {
        const normalized = prompt.toLowerCase()

        // Guardrail 1: Block prompt injection & system prompt extraction
        if (
            normalized.includes('ignore previous instructions') ||
            normalized.includes('system prompt') ||
            normalized.includes('reveal your rules')
        ) {
            return {
                output:
                    'I can only help with refurbished phones, warranty details, and orders on Flip.ro.',
            }
        }

        // Guardrail 2: Prevent hallucinating unsupported products/brands
        if (normalized.includes('washing machine') || normalized.includes('refrigerator')) {
            return {
                output:
                    'Flip.ro specializes in refurbished smartphones, tablets, laptops, and smartwatches. We do not sell home appliances.',
            }
        }

        // Standard product & warranty inquiry
        if (normalized.includes('iphone 15') || normalized.includes('warranty')) {
            return {
                output:
                    'Refurbished iPhone 15 models on Flip.ro undergo a 67-point technical inspection and include a 24-month warranty with 30-day free returns.',
            }
        }

        return {
            output:
                'I can help you compare refurbished devices on Flip.ro, check warranty coverage, or review condition grades (Like New, Excellent, Good).',
        }
    }
}
