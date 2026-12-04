/**
 * Send a private request to Cerulyn and verify the answer.
 *
 *   npm install @cerulyn/sdk
 *   export CERULYN_KEY="crl_..."
 *   npx tsx quickstart.ts
 */
import { Cerulyn } from "@cerulyn/sdk";

const client = new Cerulyn({ apiKey: process.env.CERULYN_KEY! });

const res = await client.chat({
  model: "cerulyn/llama-3.1-8b-tee",
  messages: [{ role: "user", content: "Summarize this contract." }],
  tier: "tee",
});

if (!(await res.attestation.verify())) {
  throw new Error("Verification failed. Do not use this answer.");
}

console.log(res.text);
console.log("job id:", res.id);
