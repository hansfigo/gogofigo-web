---
title: Seimbang.in
year: "2024 – 2025"
period: Oct 2024 – Dec 2025
summary: AI-powered money app for students and Gen Z.
role: Backend Lead
team: Team of 5 with Rama Syailana Dewa (project lead), Shandika David Ardiansyah and Muhammad Khosyi Nawwari (Flutter), Muhammad Fawwaz Humam (design)
stack: TypeScript, Express, Bun, MySQL, Drizzle ORM, Redis, RabbitMQ, tsyringe, Turborepo, SvelteKit, Docker, GitHub Actions, Google Cloud, OpenAI API, Vitest
tags: backend, devops, architecture, team, bangkit, competition
order: 3
links:
  - label: App repo
    href: https://github.com/bmd-team/seimbangin-app
  - label: First solo backend
    href: https://github.com/hansfigo/seimbangin-api
problem: Financial literacy in Indonesia is low. Only 49.68% of Indonesians are financially literate (OJK, 2022) and 56.6% of Gen Z rarely or never save (Katadata, 2021). Most money apps are too complex or not built around the daily habits of young people. Seimbang.in lets students log income and spending, scan receipts, and get advice based on their own habits.
did: |-
  I built the first backend alone in two weeks (29 Oct – 10 Nov 2024) with **Express, TypeScript, Drizzle and MySQL**: JWT auth, profile photos on Google Cloud Storage, a financial profile and paginated transactions, deployed on Vercel.

  During the Bangkit sprint (Dec 2024) I owned most backend features. I revamped transactions with line items, shipped **mock APIs** so the app team was not blocked, then integrated our **OCR**, **item classification** and **advisor** ML services. I also built an admin dashboard in Svelte.

  For the competitions (Mar – May 2025) I extended the product with richer user profiles, articles with admin auth, transaction categories and monthly income and outcome statistics. The advisor moved to the **OpenAI API**.

  In June 2025 I rebuilt the backend in about two weeks: **Redis** JWT revocation, **GitHub Actions** deploys to a VPS, a **RabbitMQ** worker for emails, a **Turborepo** monorepo (API, worker, SvelteKit admin, shared DB package), a **controller / service / repository** structure and **dependency injection with tsyringe**. **Docker** and **Bun** followed in July.

  In Dec 2025 I started a refactor for my thesis: Redis and RabbitMQ connections that retry when they drop, cache and message broker behind interfaces, and the first **Vitest** unit tests with mocks.
teamwork: |-
  **Rama Syailana Dewa**: project lead. Google OAuth, OCR through GPT, chatbot, analytics, and the advisor and chatbot modules in the new architecture.

  **Shandika David Ardiansyah**: Docker and Cloud Build deploy to Google Cloud (Dec 2024), and the Flutter app, still developed in 2026.

  **Muhammad Khosyi Nawwari**: Flutter app. **Muhammad Fawwaz Humam**: design.
results:
  - Top 50 out of 644 capstone products, Bangkit Academy 2024 Batch 2
  - 1st Place, Software Development, GENETIC 2025 (USM Semarang)
  - 3rd Place, ITFest Paramadina Vol. 5 (2025)
  - "3rd Runner-up, Software Development, UNITY UNY #13 (2025)"
  - v1.0.0 "Release MVP Stable" tagged on 11 Jun 2025
  - About 156 of 228 backend commits and 19 of 50 PRs are mine
journey:
  - date: 29 Oct 2024
    title: Solo Express API
    detail: Express, TypeScript, Drizzle and MySQL on Vercel. 35 commits in two weeks.
    evidence: github.com/hansfigo/seimbangin-api
  - date: 25 Nov 2024
    title: Moved to the team org
    detail: The API moved into the team's GitHub organization.
  - date: 1 – 11 Dec 2024
    title: Bangkit sprint
    detail: Transaction revamp, mock APIs, OCR, item classification and advisor integration, a landing page.
  - date: 12 – 13 Dec 2024
    title: Admin dashboard
    detail: Admin dashboard in Svelte, 14 commits, solo.
  - date: Mar – May 2025
    title: Competition features
    detail: Profiles, articles, categories, monthly statistics. Advisor on OpenAI.
  - date: "2025"
    title: Vercel timeout, moved to DOM Cloud
    detail: Receipt scan hit the 10 second Vercel function limit during demos. I traced it and moved the API to a DOM Cloud VPS that night.
  - date: 3 Jun 2025
    title: Redis
    detail: JWT revocation with the token jti and a TTL.
  - date: 5 Jun 2025
    title: CI/CD and RabbitMQ
    detail: GitHub Actions deploy over SSH to a VPS. First RabbitMQ email queue.
  - date: 6 Jun 2025
    title: Turborepo
    detail: apps/api, apps/admin (SvelteKit) and packages/db.
  - date: 7 Jun 2025
    title: Repository pattern
    detail: Transactions split into controller, service and repository, with a DB transaction for balance updates.
  - date: 11 Jun 2025
    title: MVP release
    detail: v1.0.0 "Release MVP Stable".
  - date: 18 – 19 Jun 2025
    title: DI and a worker
    detail: tsyringe container. A worker app with an email verification consumer and Resend.
  - date: 8 – 9 Jul 2025
    title: Docker and Bun
    detail: Docker for the API and the worker, runtime moved to Bun.
  - date: 9 Dec 2025
    title: Thesis refactor
    detail: Retrying Redis and RabbitMQ connections, interfaces, an infrastructure loader, Vitest unit tests.
images:
  - image: /src/assets/projects/seimbangin-home.jpg
    alt: Seimbang.in home screen with a balance, income and spending, and advice from the AI advisor.
  - image: /src/assets/projects/seimbangin-scan.jpg
    alt: Seimbang.in camera screen scanning a shopping receipt.
  - image: /src/assets/projects/seimbangin-result.jpg
    alt: Seimbang.in screen listing the items read from a receipt.
---
