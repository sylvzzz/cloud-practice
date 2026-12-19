# [AWS Cloud Practice](https://cloud-train.vercel.app)

A local, frontend-only learning platform to train for the AWS Cloud Particioner certification. React, TypeScript, Vite, Tailwind, Lucide and Recharts.

## Getting started

```bash
npm install
npm run dev
npm run validate
npm test
npm run build
```

Open the URL Vite prints. All learning content is stored in local JSON. Progress stays in browser LocalStorage and can be exported/imported through Settings.

English is the default language. Settings changes the language of the entire application, including questions, answer explanations, lessons, flashcards and diagrams. Portuguese content is stored in `src/data/pt-content.json`, UI strings and fixed technical terminology in `src/utils/pt.json`. AWS service names and exam-specific technical terms retain their English wording in both languages. `npm run validate` checks that all study strings have a Portuguese entry and that translated questions and answer choices remain distinct.

## Vercel

Use the Vite preset, install command `npm install`, build command `npm run build`, output directory `dist`. No environment variables are needed. The included vercel.json rewrites routes to the frontend.

## Content

Source materials are original summaries aligned with the [CLF-C02 guide](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02.html) and [in-scope services list](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-02-in-scope-services.html). The question bank is generated from curated concept and service definitions in scripts/*.tsv. It uses assessment variants, not leaked exam material. Run `python3 scripts/generate.py` to regenerate the JSON. Individual service references, GCP mappings, pricing descriptions and question wording require editorial verification before relying on them as a definitive study resource. Pricing and support terms change over time.

The readiness target of 85% is educational; AWS uses scaled scores with a passing score of 700. No direct percentage conversion is asserted.

## Current content inventory

- 534 questions (507 single-choice and 27 multiple-response), including 96 individually authored scenarios. The remaining questions are generated assessment variants.
- 180 concepts, including 121 service records, each with a local interactive walkthrough.
- 15 architecture flows, 21 service/concept comparisons, and 180 flashcards.
- 180 expanded lessons in `src/data/learning-details.json`, with explanations, scenarios, common confusion, exam cues and source links.

Structural validation and automated tests cover the study engine, language settings and localized learning content. The similarity report uses a lexical threshold; it cannot establish that two questions test genuinely distinct reasoning. The application still needs an individual technical and pedagogical review of generated variants, service references, and approximate GCP comparisons. Chromium smoke tests cover desktop and mobile layouts, navigation, lesson playback, simulation controls, and starting practice. A complete technical editorial review and broader browser test suite remain pending.
