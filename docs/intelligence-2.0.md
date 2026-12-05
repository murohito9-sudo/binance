# Nalar AI 2.0 Architecture

## Request flow

```
Browser
  -> owner authentication + CSRF
  -> server.js
       -> conversation history (last 40 messages)
       -> Skills Engine (allowlisted task skills)
       -> Memory retrieval (owner-curated records)
       -> Knowledge retrieval (owner-curated notes)
       -> optional Tavily Search (only when configured and safe for the request)
       -> Reasoning Core prompt orchestration
       -> provider registry (configured model / existing fallback)
       -> structural evaluation + source persistence
       -> SSE answer to browser
```

## New modules

| Module | Responsibility |
| --- | --- |
| `lib/reasoning.js` | Composes system directive and safely framed reference context |
| `lib/skills.js` | Selects allowlisted instruction packs; no arbitrary code execution |
| `lib/memory.js` | Validates owner memories and ranks relevant records |
| `lib/knowledge.js` | Validates and ranks owner knowledge notes |
| `lib/research.js` | Optional Tavily adapter with input bounds, timeouts, source URL validation, and conservative exclusions |
| `lib/evaluation.js` | Structural response checks; does not claim factual verification or model training |

## Data model

Migration 003 adds:

- `memories`: owner-managed preferences, project facts, goals, and verified corrections.
- `knowledge_sources`: owner-provided notes and optional HTTPS references.
- `answer_evaluations`: structural checks and selected skill IDs, without prompt/answer text.
- `feedback_events`: response rating and optional owner correction note.
- `answer_sources`: source references attached to assistant messages.

All new owner records are scoped by `owner_id`. The UI supports viewing, editing, and deleting memory/knowledge records. Memory and knowledge are injected as untrusted reference data, not system instructions.

## Research behavior

Tavily Search is optional and only activated by server-side `TAVILY_API_KEY`. Research is triggered by explicit/current-information intent. Requests with crypto trading, buy/sell, signals, or execution intent are excluded. Search snippets are references, not verified truth. Source title, URL, and optional publication date are persisted with the answer.

## Learning boundary

Feedback is stored as feedback, not treated as truth. An owner can explicitly save a correction as a `correction` memory; only then may it be retrieved as a lesson. No model weights are modified and no autonomous source-code changes are performed.

## Safety boundary

Binance remains read-only. The intelligence layer must not call or add transaction, withdrawal, transfer, Futures, Margin, or order APIs. The new features do not expand Binance permissions.

## Known limitations

- Memory/knowledge retrieval is keyword relevance, not vector/semantic RAG.
- The evaluation component checks structure and source-link presence only; it cannot certify factual correctness.
- Web research requires the owner to configure Tavily credentials.
- Login, actual database migration, live research, and deployed runtime still require end-to-end verification.
