---
title: Kagami
year: "2025 – now"
period: "2025 – now"
summary: AI companion with long-term memory.
role: Solo Developer
team: Solo
stack: TypeScript, Elysia.js, PostgreSQL (Neon), Pinecone, RabbitMQ, Gemini and OpenAI APIs, Docker. Now Go and SQLite.
tags: backend, devops, ai, solo
order: 2
links:
  - label: Docker Hub (version 1)
    href: https://hub.docker.com/r/hansfigo/kagami-llm
problem: In 2025, AI chat apps forgot who I was in every new chat, and they agreed with everything I said. I wanted a companion that remembers me long term and gives honest, critical feedback.
did: |-
  A Telegram bot that talks to an **Elysia.js API**. The API calls the LLM and keeps long-term memory in **PostgreSQL on Neon** and the **Pinecone** vector database.

  Chat requests started timing out because chunking text for Pinecone was slow, so the API now hands that work to **RabbitMQ** and a **separate worker** writes it to Postgres and Pinecone. Every service is containerized with **Docker**, with images on Docker Hub.

  It was overengineered for one user, so I rebuilt it as a simpler service in **Go** and **SQLite**, adding patterns only when a real bottleneck shows up.
results:
  - Working Telegram bot with long-term memory
  - Docker images on Docker Hub (hansfigo/kagami-llm)
  - Kagami v2 (Go and SQLite) is in use as of Dec 2026
journey:
  - date: "2025"
    title: v1 on Elysia.js
    detail: Telegram bot, Elysia.js API, PostgreSQL on Neon, Pinecone for memory.
  - date: "2025"
    title: RabbitMQ worker
    detail: Chunking and embedding moved to a background worker after chat requests timed out.
  - date: "2025"
    title: Docker
    detail: All services containerized, images on Docker Hub.
    evidence: hub.docker.com/r/hansfigo/kagami-llm
  - date: By Dec 2026
    title: v2 in Go and SQLite
    detail: Simpler rebuild, now the version in use.
images:
  - image: /src/assets/projects/kagami-architecture.webp
    alt: "Diagram of Kagami's setup: Telegram bot, an Elysia API, the LLM, Postgres on Neon, RabbitMQ, a worker and Pinecone."
  - image: /src/assets/projects/kagami-faces.jpg
    alt: Four drawings of Kagami, a girl with long black hair, with different grumpy faces.
  - image: /src/assets/projects/kagami-chat.jpg
    alt: Telegram chat in Indonesian where Kagami gives feedback on the light and shadow in a drawing.
  - image: /src/assets/projects/kagami-persona.webp
    alt: Black and white sketch of Kagami, a girl in a short jacket and tall boots, pointing to the side.
  - image: /src/assets/projects/kagami-api.webp
    alt: API collection for Kagami with chat, similarity search and vector database requests.
---
