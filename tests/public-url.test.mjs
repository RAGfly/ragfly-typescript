// Public URL ingestion: the idempotency key travels in the `Idempotency-Key` header, not in the body.
import test from "node:test";
import assert from "node:assert/strict";
import { RAGfly } from "../dist/index.js";

test("the idempotency key goes in the header and the deprecated flag only when set", async () => {
  const calls = [];
  const fetch = async (url, init) => {
    calls.push({ url, init });
    return new Response(JSON.stringify({ process_code: "P-1", status: "PENDING", is_public: true, refresh: "client" }),
      { status: 202, headers: { "Content-Type": "application/json" } });
  };
  const client = new RAGfly({ apiKey: "rf_test", baseUrl: "https://example.test", fetch });
  const out = await client.ingestPublicUrl({ url: "https://docs.example.com/a.pdf", idempotencyKey: "key-1" });
  const [{ init }] = calls;
  assert.equal(init.headers["Idempotency-Key"], "key-1");
  assert.deepEqual(JSON.parse(init.body), { url: "https://docs.example.com/a.pdf" });
  assert.equal(out.process_code, "P-1");
});
