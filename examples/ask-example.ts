import { RAGfly } from "@ragfly/sdk";

const client = new RAGfly({ apiKey: process.env.RAGFLY_API_KEY ?? "rf_..." });

// RAG end to end. A long answer returns IN_PROGRESS; the server keeps generating it and
// reading it again with getAnswer costs no quota.
const resp = await client.ask({ question: "What are the Q1 sales figures?" });
let answer = resp.answer;
while (resp.status === "IN_PROGRESS" && !answer) {
  await new Promise((done) => setTimeout(done, 10_000));
  const later = await client.getAnswer({ conversationId: resp.conversationId! });
  if (later.status !== "IN_PROGRESS") {
    answer = (later.answer as string) || `[${later.status}]`;
    break;
  }
}
console.log(answer);

// Retrieval only
const results = await client.search({ query: "maintenance contracts", limit: 5 });
for (const doc of results.documents) {
  console.log(doc.name, doc.maxSimilarity);
}

// Operations of the RAGfly application
const { operations } = await client.listOperations();
console.log(operations.slice(0, 5).map((op) => `${op.code} (${op.kind})`));
