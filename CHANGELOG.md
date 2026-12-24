# Changelog

## 1.3.0 — 2026-12-24

- New `createCollectionFromAnswer({ conversationId, messageId, name, collectionType })`: saves the exact fragments behind an answer that offered a collection, without searching again (`POST /v1/collections/from-answer`). `getAnswer()` returns the `message_id`. Repeating the call returns the same collection with `reused: true`. An answer with no saved selection throws `RAGflyError` (404).
- New `createCollectionFromReferences({ references, name, collectionType })`: saves the documents, and optionally the chunks, you list (`POST /v1/collections/from-references`).
- `readCollection()` accepts `resolution: "references"` and `page`.

## 1.2.0 — 2026-12-20

- `destination` reads public information from INFOfly: `{ module: "information", corpus: "UNIV" }`, with `workspaceCode` to narrow it. Without `corpus`, the only one you can read is used. It requires a subscription to INFOfly with the same account and uses your RAGfly quota. `getAnsweringGuide()` takes `module: "information"` and `corpus`. Requires a RAGfly Cloud that serves it (from 2026-12-20).

## 1.1.0 — 2026-12-06

- `getAnsweringGuide()` accepts `workspaceCode`: the guide of one workspace, yours or of a published corpus. Omitted, it is still your active workspace. Requires a RAGfly Cloud that serves the parameter; an older one ignores it.

## 1.0.1 — 2026-12-05

- `search()` and `searchFiltered()` no longer drop the fields they do not name. `SearchResult.answeringGuideReminder` carries the reminder of a country corpus, and `SearchResult.extra` the rest of the response (`destination`, `coverage`, `validity_period`, `candidate_overview`). `Document.extra` carries the rest of each document, including `validity` (whether it applies on the searched date, e.g. `NOT_VALID` with `not_valid_reason`) and `original_rerank_score`. `Chunk.openUrl` opens the original at that chunk. Nested objects keep the API's snake_case keys.
- The `Destination` type is exported.

## 1.0.0 — 2026-12-05

- First stable release: from here on, a breaking change to the public methods only ships in a new major version.
- New `ingestPublicUrl({ url, idempotencyKey, workspaceCode? })`: downloads and ingests one HTTPS document that anyone can open without credentials (`POST /v1/documents/public-url`). The key travels in the `Idempotency-Key` header; repeating it returns the same ingestion. Not refreshed automatically: send a new key to refresh. Needs document upload permission.
- New `publicUrlIngestionStatus({ processCode })`: status of an earlier ingestion, without fetching again (`GET /v1/documents/public-url/{process_code}`).
- New `saveSearchAsCollection({ query, maxDocuments?, name?, collectionType?, collectionId?, filter?, locationCode? })`: runs a search again and keeps its candidates as a new collection (`POST /v1/collections/from-search`).
- `tests/parity_cases.json` is again an identical copy of the backend baseline.

## 0.8.0 — 2026-12-05

- New `getAnsweringGuide({ module?, country? })`: how to answer from a corpus with your own model after `search` — the rules of the application that owns it, then a check to run on every draft against the results, with a second search when something is missing. Read it once before your first answer. Requires a RAGfly Cloud that serves `GET /v1/answering-guide`. Searches on a country corpus also bring `answering_guide_reminder`.
- `ask()` returns `status`: `COMPLETED`, or `IN_PROGRESS` when the answer takes longer than about 25 seconds (`answer` is then empty). The server finishes it anyway.
- New `getAnswer({ conversationId })`: the answer to the last question of a conversation (`COMPLETED`, `IN_PROGRESS`, `FAILED` or `NO_QUESTION`), without new quota. Requires a RAGfly Cloud that serves `GET /v1/conversations/{id}/answer`.
- `search()` and `ask()` accept `destination` to read a published corpus instead of your own documents, e.g. `destination: { module: "regulation", country: "CL" }` (optional `workspaceCode`, `areaCode`). An `ask` conversation is bound to its destination. Usage stays in your organization. Errors: `PUBLIC_READ_DISABLED` (403), `DESTINATION_NOT_FOUND` (404), `INVALID_DESTINATION` (400), `CONVERSATION_DESTINATION_MISMATCH` (409).
- New `listDestinations()`: published corpora, their regulatory areas, and whether reading them is enabled for your organization. Requires a RAGfly Cloud that serves `GET /v1/destinations`.

## 0.7.0 — 2026-10-23

- New `unsetActiveWorkspace()`: releases the workspace focus of a flexible key (`DELETE /v1/session/active-workspace`), the same as `setActiveWorkspace({ workspaceCode: null })`. A fixed-workspace key cannot release its workspace. Requires a RAGfly Cloud that serves that route.

## 0.6.1 — 2026-10-13

- Published from GitHub Actions with npm Trusted Publishing (OIDC) and signed provenance; no API changes.

## 0.6.0 — 2026-10-12

Vocabulary update: the credential's entity is now a **workspace** and a working space is now a **collection**. There are no aliases: the old names are removed.

- Renamed: `setActiveEntity` -> `setActiveWorkspace({ workspaceCode })`; `listSpaces` -> `listCollections`; `getSpace` -> `getCollection`; `refreshSpace` -> `refreshCollection`; `promoteSpace` -> `saveCollection`; `composeSpaces` -> `composeCollections`; `readSpace` -> `readCollection`.
- Renamed options: `entityCode` -> `workspaceCode`; `spaceId` -> `collectionId` (also on `search`, `searchFiltered`, `runSkill`); `spaceIdA` / `spaceIdB` -> `collectionIdA` / `collectionIdB`; `spaceType` -> `collectionType` (`TEMPORARY` by default, `SAVED` for a saved collection; formerly `AREA` / `SPACE`); `entityDescription` / `entitySystemPrompt` -> `workspaceDescription` / `workspaceSystemPrompt`.
- REST routes called: `POST /v1/session/active-workspace`, `/v1/collections`, `/v1/collections/{id}`, `/v1/collections/compose`, `/v1/collections/{id}/read`, `/v1/collections/{id}/refresh` and `/v1/collections/{id}/save`.
- Responses keep the server's field names: `active_workspace`, `available_workspaces`, `collections[]`, `collection_id`, `scope` `WORKSPACE`.
- Requires a RAGfly Cloud that serves the new `/v1` vocabulary.

## 0.5.0 — 2026-10-08

- New `setActiveArea({ areaCode })` (pass `null` to release the area focus and keep the entity), `listAreas()` and `listLocations()` with `entityCode`, `parentCode`, `query`, `limit` and `cursor` paging.
- `locationCode` narrows `listDocuments`, `search`, `searchFiltered` and `ask` to one visible folder subtree, for that request only.

## 0.4.0 — 2026-10-07

- `ask({ mode: "help" })` answers questions about RAGfly itself (how to use or integrate it), without links to web screens. `mode` is only sent when given.
- `search({ spaceId })` limits a search to one working space.
- New `searchFiltered`, `listDocumentTypes` and `listCharacteristics` for the structured `filter` of `/v1/documents/search`.

## 0.3.0

- Talks only to the English REST `/v1` contract. An API key no longer reaches internal routes, so 0.2.0 stops working with API keys.
- One method per `/v1` route, plus `listOperations`, `getOperation` and `runOperation` for every operation of the RAGfly application. Every method takes one options object.
- English models: `Document { code, name, summary, maxSimilarity, … }`, `Chunk { text, page, extra }`, `SearchResult { totalDocuments, … }`, `AskResponse { answer, conversationId, extra }`.
- `RAGflyError` carries the public `code` and `details`.
- Removed: `ask({ stream: true })` / `askStream` (`/v1/ask` returns the full answer) and the client-side code translator.
- Every request sends `X-RAGfly-Client: sdk-typescript`.
