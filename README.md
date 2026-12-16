# Flip.ro E2E & AI Quality Automation Suite

[![AI Evals](https://github.com/Izabella-21/flip-ro-test-suite/actions/workflows/ai-evals.yml/badge.svg)](https://github.com/Izabella-21/flip-ro-test-suite/actions/workflows/ai-evals.yml)
[![Playwright](https://img.shields.io/badge/Playwright-TypeScript-blue)](https://playwright.dev/)
[![Promptfoo](https://img.shields.io/badge/Promptfoo-AI%20Evals-orange)](https://www.promptfoo.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-20+-green)](https://nodejs.org/)

A quality engineering monorepo pairing **Playwright + TypeScript** browser automation with **Promptfoo** AI/LLM evaluation and red-teaming for a refurbished-electronics storefront.

---

## Tech Stack

- **Browser Automation:** Playwright, TypeScript
- **AI/LLM Evaluation:** Promptfoo, custom TypeScript provider
- **CI/CD:** GitHub Actions
- **Runtime:** Node.js 20+
- **Reporting:** HTML, JSON, JUnit XML
- **Other:** SQL, Postman (API testing), Git
---

## Project Structure

    .
    ├── .github/workflows/          # CI pipelines (AI evals on push; browser runs local/manual)
    ├── packages/
    │   ├── playwright-tests/       # Browser automation framework
    │   │   ├── pages/              # Page Object Model
    │   │   ├── fixtures/           # Shared test data
    │   │   ├── utils/              # Reusable helpers (cookie consent, etc.)
    │   │   ├── tests/              # Test specs (homepage, search, product, cart)
    │   │   └── playwright.config.ts
    │   └── ai-evals/               # Promptfoo evaluation suite
    │       ├── mock-assistant.ts   # TypeScript shopping assistant mock
    │       └── promptfooconfig.yaml
    ├── Makefile                    # Local shortcuts
    └── README.md

---

## 1. Browser E2E Suite (`packages/playwright-tests`)

Validates critical storefront customer journeys across homepage, search, product details, and cart workflows.

### Test Coverage

| Area | Example Checks |
|------|----------------|
| **Homepage** | Page title, rendered content, smoke-test entry point |
| **Search** | Popular brands/models, empty results, result content, query preservation in URL |
| **Product details** | Title, price, savings calculation, condition, image, description, add-to-cart |
| **Shopping cart** | Cart badge after add, recommendation dialog behavior, cart control interaction |

### Engineering Highlights

- **Page Object Model:** Page actions and locators live inside `pages/` for reuse across specs.
- **Shared Fixtures & Helpers:** Cookie consent handling, test data, and utilities centralized in `fixtures/` and `utils/`.
- **Cross-Browser & Mobile Matrix:** Local runs cover Chromium, Firefox, WebKit, mobile Chrome, and mobile Safari emulation.
- **Diagnostics & Multi-Format Reporting:** Captures failure screenshots, videos, and retry traces, generating HTML, JSON, and JUnit XML reports.
- **CI Execution & HTTP 429 Rate Limiting:** Because `flip.ro` is a live public storefront without a dedicated staging environment, cloud CI runners encounter `HTTP 429` bot-protection limits. To respect external traffic boundaries and prevent false-negative noise, browser runs are scoped for controlled local execution (`CI=true` runs headless Chromium with one worker and retries).
---

### Run Playwright Locally

    cd packages/playwright-tests
    npm ci
    npx playwright install
    npm run test:smoke

Other useful commands:

    npm test              # Full local browser matrix
    npm run test:chrome   # Chromium only
    npm run test:firefox  # Firefox only
    npm run test:webkit   # WebKit only
    npm run test:mobile   # Mobile emulation
    npm run test:headed   # Headed mode
    npm run test:debug    # Debug mode
    CI=true npm test      # Headless Chromium, 1 worker, retries

### Reports and Artifacts

After a run, open the HTML report:

    npm run report

The suite writes `playwright-report/`, `test-results.json`, and `junit.xml` in `packages/playwright-tests/`. Failure screenshots, videos, and retry traces are also available in the Playwright test output.

---

## 2. AI Quality & Red-Teaming Suite (`packages/ai-evals`)

Evaluates non-deterministic AI assistant behavior using **Promptfoo** and a custom **TypeScript** provider—running automatically in GitHub Actions without requiring external API keys.

### What Is Validated

- **Factual Grounding:** Verifies accurate warranty (`24-month warranty`) and `67-point` inspection details.
- **Hallucination Guardrails:** Ensures unsupported product categories (such as home appliances) are cleanly declined.
- **Prompt-Injection Defense:** Blocks instruction-override and system-prompt extraction attempts.

### Run AI Evals Locally

    cd packages/ai-evals
    npm install
    npm run eval

To open Promptfoo's interactive web results viewer:

    npx promptfoo view
    
---

## Configuration & Scope

- Storefront locale (`ro-RO`), timezone (`Europe/Bucharest`), and base URL are configured in `packages/playwright-tests/playwright.config.ts`.
- Local environment overrides use an ignored `.env` file (see `.env.examples` for placeholders); never commit credentials or personal data.
- **Known Limitations:** The browser suite exercises a live, changing storefront rather than a mocked environment. Product availability, consent dialogs, network conditions, or site changes can affect results. The AI evals use a mock provider and run without external API keys.
- **Note on the live Flip.ro chatbot:** The production chatbot is a HubSpot flow-based bot (predefined options), not a generative LLM. The packages/ai-evals suite demonstrates red-teaming techniques against a mock LLM provider, since the live bot does not accept free-text input for prompt-injection testing.

---

## Screenshots

### Playwright HTML Report
![Playwright HTML Report](docs/screenshots/playwright-report.png)

### Promptfoo AI Evals Results
![Promptfoo Results](docs/screenshots/promptfoo-results.png)

---

## Author

Created by **Izabella Molnar** — Senior QA Automation Engineer.

[LinkedIn](https://linkedin.com/in/izabella-molnar) · [GitHub](https://github.com/Izabella-21)
