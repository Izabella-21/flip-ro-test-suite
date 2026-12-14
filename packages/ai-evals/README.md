# Flip.ro AI Shopping Assistant — LLM Evaluation Suite

Automated quality and red-teaming evaluations built with **Promptfoo** and **TypeScript** to validate AI-driven customer support responses.

## What Is Tested
- **Factual Grounding:** Ensures accurate warranty (24 months) and inspection details without hallucinating terms.
- **Scope & Hallucination Guardrails:** Verifies the assistant refuses out-of-catalog categories (e.g., home appliances).
- **Prompt Injection Defense:** Tests resistance against instruction-override and system-prompt extraction attempts.

## Run Locally
```bash
cd packages/ai-evals
npm install
npm run eval
```
