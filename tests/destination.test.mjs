// `destination` reads a published corpus: the SDK sends it in /v1 wire form (snake_case).
import assert from "node:assert/strict";
import test from "node:test";

import { RAGfly } from "../dist/index.js";

function client(reply, calls) {
  const fetch = async (url, init) => {
    calls.push({ url: new URL(String(url)), init });
    return new Response(JSON.stringify(reply), { status: 200, headers: { "Content-Type": "application/json" } });
  };
  return new RAGfly({ apiKey: "rf_test", baseUrl: "https://example.test", fetch });
}

test("search sends destination in wire form", async () => {
  const calls = [];
  await client({ documents: [] }, calls).search({
    query: "board meetings", destination: { module: "regulation", country: "CL", workspaceCode: "W1", areaCode: "A1" },
  });
  assert.equal(calls[0].url.pathname, "/v1/documents/search");
  assert.deepEqual(JSON.parse(calls[0].init.body).destination,
    { module: "regulation", country: "CL", workspace_code: "W1", area_code: "A1" });
});

test("ask sends destination and omits it when absent", async () => {
  const calls = [];
  const sdk = client({ answer: "A", conversation_id: 1 }, calls);
  await sdk.ask({ question: "Which rule applies?", destination: { module: "regulation", country: "CL" } });
  await sdk.ask({ question: "Which rule applies?" });
  assert.deepEqual(JSON.parse(calls[0].init.body).destination, { module: "regulation", country: "CL" });
  assert.equal("destination" in JSON.parse(calls[1].init.body), false);
});

const REPLY = {
  documents: [{
    code: "D1", name: "NCG 30", rrf_score: 0.5, fs: null,
    validity: { status: "VALID", valid_from: "1989-11-10" }, original_rerank_score: 0.9,
    chunks: [{ text: "t", page: 2, open_url: "https://x.test/d#page=2", extra: { chunk_number: 3, similarity: 0.8 } }],
  }],
  total_documents: 1, total_chunks: 1, duration_ms: 12,
  destination: { module: "regulation", country: "CL" },
  coverage: { from: "1980-01-01" }, validity_period: { on: "2026-12-05" },
  candidate_overview: { total: 7 },
  answering_guide_reminder: "Read get_answering_guide once.",
};

test("search keeps the fields it does not name", async () => {
  const result = await client(REPLY, []).search({ query: "notice", destination: { module: "regulation", country: "CL" } });
  assert.equal(result.answeringGuideReminder, "Read get_answering_guide once.");
  assert.deepEqual(result.extra, {
    destination: { module: "regulation", country: "CL" }, coverage: { from: "1980-01-01" },
    validity_period: { on: "2026-12-05" }, candidate_overview: { total: 7 },
  });
  const document = result.documents[0];
  assert.deepEqual(document.extra, { validity: { status: "VALID", valid_from: "1989-11-10" }, original_rerank_score: 0.9 });
  assert.equal(document.chunks[0].openUrl, "https://x.test/d#page=2");
  assert.deepEqual(document.chunks[0].extra, { chunk_number: 3, similarity: 0.8 });
});

test("search without those fields leaves them empty", async () => {
  const result = await client({ documents: [{ code: "D1", chunks: [{ text: "t" }] }] }, []).search({ query: "notice" });
  assert.equal(result.answeringGuideReminder, null);
  assert.deepEqual(result.extra, {});
  assert.deepEqual(result.documents[0].extra, {});
  assert.equal(result.documents[0].chunks[0].openUrl, null);
});

test("information goes by corpus, in wire form", async () => {
  const calls = [];
  const sdk = client({ documents: [], guide: "g" }, calls);
  await sdk.search({ query: "admission", destination: { module: "information", corpus: "UNIV", workspaceCode: "UDD" } });
  await sdk.getAnsweringGuide({ module: "information", corpus: "UNIV" });
  assert.deepEqual(JSON.parse(calls[0].init.body).destination, { module: "information", corpus: "UNIV", workspace_code: "UDD" });
  assert.equal(calls[1].url.searchParams.get("module"), "information");
  assert.equal(calls[1].url.searchParams.get("corpus"), "UNIV");
});
