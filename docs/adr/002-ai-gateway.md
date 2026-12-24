# ADR 002 — AI Chat Gateway Design

**Date:** 2024-12  
**Status:** Accepted

## Context

The website chat feature must remain functional even when a primary AI provider is unavailable or over budget. We also need to prevent runaway API costs from automated abuse.

## Decision

A **waterfall gateway** with a monthly call counter stored in the `settings` table.

```
Request → check monthly counter
              ↓ under limit
       → try AI_PRIMARY
              ↓ fails / not configured
       → try AI_BACKUP
              ↓ fails / not configured
       → handover message (WhatsApp / phone)
```

**Cost guardrail:** `AI_MONTHLY_CALL_LIMIT` env var (default 3000). Once reached, every request gets the handover message until the counter resets.

**Knowledge grounding:** The system prompt is built from published products and services fetched from the database on each request. The LLM is instructed never to invent facts, prices, or client names.

**LLM output handling:** The raw text reply is returned directly to the browser client. It is rendered via React's default text nodes (`{m.content}`), never as `innerHTML`, so injection into the DOM is not possible.

## Consequences

**Positive:**
- Two independent AI providers means high availability.
- Monthly counter prevents surprise billing spikes.
- Dynamic knowledge means content changes appear in chat without redeployment.

**Negative:**
- Each chat turn re-fetches products and services from the DB. At current scale (< 50 published items) this is fast; a Redis cache would be needed at higher throughput.
- The monthly counter is per-process and not atomic across multiple server instances. At current single-process deployment this is fine. Redis INCR would fix it if we scale.

## Alternatives Considered

| Option | Why rejected |
|---|---|
| Single provider, no fallback | Outage = broken chat with no graceful degradation. |
| Client-side API key | Exposes the key; rejected immediately. |
| Pre-baked static FAQ | Cannot handle freeform questions in Amharic or English. |
