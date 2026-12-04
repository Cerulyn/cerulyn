/* Content for blog and research. Edit here; pages render from this file. */

window.POSTS = [
  {
    slug: 'mainnet-launch',
    title: 'Cerulyn Mainnet is live',
    category: 'Announcements',
    date: '2026-11-18',
    read: 3,
    author: 'Cerulyn Team',
    art: 'rings', seed: 11,
    excerpt: 'Verifiable inference is now open to every developer, with a signed attestation on every response.',
    body: `
<p>Today we are opening Cerulyn Mainnet. Any developer can now run inference inside trusted execution environments and receive a signed attestation with every response, without joining a waitlist.</p>
<p>This post covers what is live, how a request actually moves through the network, and, just as important, what is not finished yet.</p>

<h2>What you can do today</h2>
<ul>
  <li>Call chat, embedding and classic ML models through one API or the Python and TypeScript SDKs.</li>
  <li>Get a TEE quote back with every response, binding the output to a specific model hash and node image.</li>
  <li>Ask for a zkML proof on models that are small enough to prove.</li>
  <li>Look up any past job by its ID and check it again, from your own code or from a contract.</li>
</ul>

<h2>How a request moves through the network</h2>
<p>When you send a request, the SDK encrypts it to the public key of an enclave that has already passed attestation. The gateway never sees the plaintext. It only sees which model you asked for, which tier, and how you are paying.</p>
<p>The scheduler then picks an operator. It looks for three things: the operator supports your tier, it already has the model cached, and it has enough stake to cover a penalty if it misbehaves. Picking a node with the model already loaded matters more than you might think. Loading a large model into enclave memory can take longer than the request itself.</p>
<p>Inside the enclave, the request is decrypted, the model runs, and the enclave signs a quote over the hash of the model, the hash of the node software and the hash of the output. That quote goes back to you with the answer.</p>
<p>Every 30 seconds, commitments for all finished jobs are batched and anchored on the settlement chain. That last step is what lets someone who was never part of the conversation check the result later.</p>

<h2>Operators and staking</h2>
<p>The operator set is open to anyone who passes hardware attestation. Operators stake a bond, and a node that returns a result it cannot prove loses part of it.</p>
<p>We spent a long time on this rule. The obvious design is to punish nodes for being slow or offline, but that mostly punishes bad luck and home internet connections. We chose to punish only the thing that actually breaks the promise: returning an answer without valid evidence. A node that goes offline simply stops getting jobs.</p>

<h2>What is not finished</h2>
<p>We would rather say this plainly than have you discover it.</p>
<ul>
  <li><strong>zkML is limited to small models.</strong> Proving the forward pass of a large language model is still far too slow and expensive. For now, the <code>zk</code> tier covers models under 50M parameters. Larger models get a TEE quote only.</li>
  <li><strong>TEEs are not magic.</strong> An enclave protects you from the operator, not from every possible hardware flaw. We track published attacks and revoke affected hardware, but you should understand the trust you are placing in the chip vendor.</li>
  <li><strong>The portal is in staged rollout.</strong> If you requested access and have not heard back, you are in the queue, not forgotten.</li>
</ul>

<h2>Pricing</h2>
<p>We will publish pricing before paid usage opens. Until then, follow this blog for the details. We want pricing to be boring and predictable, so expect a simple per-token rate per model rather than a page of credits and multipliers.</p>

<h2>Getting started</h2>
<p>Point the SDK at the mainnet endpoint:</p>
<pre><code>client = cerulyn.Client(network="mainnet")</code></pre>
<p>The <a href="docs.html#quickstart">quickstart</a> takes about five minutes. If you only read one other page, make it <a href="docs.html#verify">Verify a result</a>. The whole point of Cerulyn is that you do not have to take our word for anything, and that page shows you how not to.</p>
<p>The full migration notes are in the <a href="docs.html#changelog">changelog</a>. If anything breaks, write to us at hello@cerulyn.dev. We read every message.</p>`
  },
  {
    slug: 'x402-inference',
    title: 'Trustless inference over x402',
    category: 'Infrastructure',
    date: '2026-11-04',
    read: 3,
    author: 'Cerulyn Protocol Team',
    art: 'flow', seed: 4,
    excerpt: 'Agents can now pay per request over HTTP and receive a proof in the same round trip.',
    body: `
<p>x402 revives the long-unused HTTP 402 status code as a payment handshake. We have added native support for it to the Cerulyn gateway, which means an autonomous agent can discover a model, pay for a single call and verify the answer without an account or an API key.</p>
<p>This sounds like a small feature. We think it changes who can use private inference.</p>

<h2>The problem with API keys</h2>
<p>An API key is a long-lived secret with an open-ended budget. That is fine for a backend service that a human set up and monitors. It is a bad fit for an agent.</p>
<p>Agents get copied, forked, run in browsers, run on other people's machines and, sometimes, tricked into printing their own configuration. Every one of those is a way for a key to leak. And once a key leaks, whoever has it can spend until somebody notices.</p>
<p>We kept seeing teams build elaborate key proxies just to stop their own agents from holding real credentials. That is a sign the credential model is wrong.</p>

<h2>How the handshake works</h2>
<p>The client sends a normal request. If it carries no payment, the gateway answers with 402 and a quote. The client signs a payment for that quote and retries. The gateway runs the job and returns the output together with the attestation bundle.</p>
<p>On the wire, the first exchange looks like this:</p>
<pre><code>POST /v1/chat
Content-Type: application/json

HTTP/1.1 402 Payment Required
X-Payment-Quote: model=cerulyn/llama-3.1-8b-tee; max_tokens=512; expires=60</code></pre>
<p>The quote is specific. It names the model, the maximum size of the job and an expiry. The client signs a payment for exactly that quote and sends the same request again with an <code>X-Payment</code> header. If the job ends up smaller than the quote, the difference is never taken.</p>

<h2>Why it matters for agents</h2>
<p>Agents rarely hold long-lived credentials, and they should not. Paying per request removes a class of key-management problems and makes spend easy to cap.</p>
<p>The cap is the part we like most. A wallet that holds a small balance can only ever lose that balance. You can give an agent enough for a day of work and know, with certainty, the worst case if something goes wrong. Compare that with explaining to your finance team why a leaked key ran up a bill over a weekend.</p>
<p>It also means an agent can use a model it discovered five seconds ago. No sign-up, no email confirmation, no dashboard. It sees the price, decides whether the answer is worth it, and pays.</p>

<h2>Payment and proof in one round trip</h2>
<p>The response to a paid request carries both the output and the attestation. So the agent ends the exchange holding two things: evidence of what it paid, and evidence of what it got for the money. If the attestation does not verify, the agent knows immediately and can report the job.</p>

<h2>What can go wrong</h2>
<ul>
  <li><strong>Expired quotes.</strong> Quotes last 60 seconds. A slow client that signs late gets a fresh 402 and has to sign again. This is deliberate, because it stops a stale quote being replayed later.</li>
  <li><strong>Double payment on retry.</strong> If the network drops after you pay but before you get the answer, retrying could pay twice. Send an <code>Idempotency-Key</code> with every request and the gateway will return the original job instead.</li>
  <li><strong>No operator available.</strong> If no node can serve the tier, you get a 503 before any payment is taken.</li>
</ul>

<h2>Try it</h2>
<p>The feature is enabled on all public models. See the <a href="docs.html#reference">API reference</a> for the exact headers. Both SDKs handle the handshake for you if you pass a wallet instead of an API key.</p>`
  },
  {
    slug: 'robotics-verifiable-compute',
    title: 'Verifiable compute for real-world autonomy',
    category: 'Infrastructure',
    date: '2026-10-21',
    read: 3,
    author: 'Cerulyn Research',
    art: 'nodes', seed: 7,
    excerpt: 'When a machine acts in the physical world, being able to prove what it computed becomes a safety property.',
    body: `
<p>Robots, drones and industrial controllers increasingly rely on learned policies. When something goes wrong, the first question is always the same: what did the model actually see, and what did it output?</p>
<p>Today that question is usually answered with logs. We think logs are the wrong tool for it.</p>

<h2>Logs are not evidence</h2>
<p>Ordinary logs can be edited after the fact. A decision record signed inside a TEE and anchored on chain cannot, which turns incident review from a debate into a lookup.</p>
<p>Picture a warehouse robot that clips a shelf. The operator says the vision model misread the scene. The robot vendor says the operator pushed a bad configuration. The insurer wants to know which. Everyone has logs, and everyone's logs support their own story. Nobody is necessarily lying. Logs are simply written by the same systems whose behaviour is in question.</p>
<p>A signed record does not settle who is at fault. It settles what happened, which is the part people usually argue about the longest.</p>

<h2>What goes into a decision record</h2>
<p>We keep the record small on purpose. For each decision the enclave signs:</p>
<ul>
  <li>A hash of the input, such as a camera frame or a sensor bundle.</li>
  <li>The hash of the model that made the decision.</li>
  <li>The hash of the configuration in force at that moment.</li>
  <li>The output, which for most control policies is only a few numbers.</li>
  <li>A timestamp from inside the enclave.</li>
</ul>
<p>The raw inputs stay on the machine, encrypted. Only hashes leave. If an incident needs review, the owner can release the matching inputs and anyone can check they fit the hashes that were committed at the time.</p>

<h2>Latency budget</h2>
<p>Robotics workloads cannot wait for a full zk proof. Our approach signs the inputs and outputs in the enclave in a few milliseconds and generates the heavier proof asynchronously for later audit.</p>
<p>The split is the important design choice. The control loop only waits for the signature, which is cheap. The proof runs in the background on separate hardware and attaches to the record when it is ready. If the machine loses connectivity, records queue up locally and are anchored in order when it comes back.</p>
<p>We considered skipping proofs entirely for this use case and relying on the enclave alone. We kept them because incident reviews happen weeks later, and a proof that anyone can check without trusting the chip vendor is worth the extra compute once the moment has passed.</p>

<h2>What this does not solve</h2>
<p>A verified record proves that the model produced an output from an input. It does not prove the input was a faithful picture of the world. A dirty camera lens produces a perfectly verifiable bad decision. Sensor integrity is a separate problem, and a hard one.</p>
<p>It also does not make a bad model good. It makes a bad model accountable, which is a different thing, though we would argue a necessary first step.</p>

<h2>Next</h2>
<p>We are building reference integrations and will publish them, with measurements, as they are ready. If you build robots or controllers and want to try this on real hardware, <a href="#" data-open="contact">get in touch</a>.</p>`
  },
  {
    slug: 'verifiable-agents',
    title: 'From black boxes to verifiable agents',
    category: 'Research',
    date: '2026-10-02',
    read: 3,
    author: 'Cerulyn Research',
    art: 'grid', seed: 3,
    excerpt: 'Agent frameworks describe what an agent should do. We need an execution layer that proves what it did.',
    body: `
<p>Most agent stacks focus on planning and tool use. Very few say anything about how a third party could check that an agent followed its policy. We think that gap is the main thing holding agents back from handling money and other sensitive actions.</p>

<h2>A small example</h2>
<p>Say you run an agent that manages a treasury. Its policy is simple: keep at least 40% in stablecoins, never move more than a set amount per day, and only trade on two named exchanges. One morning it sells a large position.</p>
<p>Was that within policy? To answer, you need to know which model version it used, what it was told, what data it saw, which tools it called, and in what order. Today, you mostly get the agent's own summary of what it did. That is like asking someone to audit themselves.</p>

<h2>Three properties we want</h2>
<ul>
  <li><strong>Integrity:</strong> every model call is bound to a specific, hashed model version.</li>
  <li><strong>Confidentiality:</strong> prompts and memory stay encrypted outside the enclave.</li>
  <li><strong>Auditability:</strong> a compact trace can be replayed and checked by anyone.</li>
</ul>
<p>The first two are mostly solved by running inference in a TEE. The third is where the work is.</p>

<h2>What we built</h2>
<p>The Cerulyn SDK now records an execution trace for each agent step and links it to the attestation of the underlying inference. The trace is small enough to store on chain for high-value actions.</p>
<p>Each step in the trace holds the hash of the prompt, the model hash, the tool the agent chose, the hashed arguments and the hashed result. Steps are chained, so removing or reordering one breaks every hash after it. A reviewer can walk the chain and see the agent's reasoning path without the raw prompts ever being made public.</p>
<p>For the treasury example, that means you can prove the sale followed a price feed the agent actually received, using a model version you approved, through the exchange the policy allows. Or you can prove that it did not.</p>

<h2>Checking policy, not just execution</h2>
<p>A trace on its own only tells you what happened. The useful part is checking it against rules. We write policies as small, plain checks over the trace: no more than one withdrawal per day, only these tool names, only these model hashes. The checks run inside the enclave before an action is released. If one fails, the action never leaves.</p>
<p>We deliberately kept the policy language boring. Anything clever is hard to audit, and the whole point is that someone who did not write the policy can read it.</p>

<h2>What verification does not catch</h2>
<p>It is easy to oversell this, so here are the limits.</p>
<ul>
  <li><strong>Prompt injection.</strong> If a web page tricks the agent into a bad action that still fits the policy, the trace will faithfully show the agent doing exactly that. Verification makes the attack visible. It does not prevent it.</li>
  <li><strong>Bad policies.</strong> A trace can prove an agent followed its rules. It cannot tell you the rules were wise.</li>
  <li><strong>Data quality.</strong> If the price feed was wrong, the trace proves the agent used a wrong price correctly.</li>
</ul>

<h2>Where this goes next</h2>
<p>We are working on making traces cheaper to verify on chain, and on a shared format so traces from different frameworks can be checked with the same tools. If you maintain an agent framework and want to emit compatible traces, we would like to hear from you.</p>`
  },
  {
    slug: 'memory-design',
    title: 'Designing user-owned AI memory',
    category: 'Research',
    date: '2026-09-12',
    read: 3,
    author: 'Cerulyn Research',
    art: 'rings', seed: 23,
    excerpt: 'What we learned building long-term memory that the user, not the provider, controls.',
    body: `
<p>Memory makes assistants useful and makes privacy much harder. If a provider stores everything you have ever said, the provider becomes the most sensitive part of your life.</p>
<p>Think about what a good assistant learns over a year: your health worries, your money, your arguments, the names of the people you care about. That is more than most of your friends know. Today it typically sits in a database the provider can read, search and hand over.</p>
<p>We wanted to build memory that is as useful as that, without anyone but the user being able to read it.</p>

<h2>Keys stay with the user</h2>
<p>In our design, memory is encrypted with a key derived from the user's wallet. The enclave can decrypt it only for the duration of a request, and only after the user signs a session grant.</p>
<p>A session grant is a short signed message that says, in effect: this enclave may read my memory for the next hour, for this app. It expires on its own. The user can also revoke it early, and the enclave checks for revocation before every request.</p>
<p>The provider stores the encrypted blobs and never holds the key. If our servers were copied tomorrow, the attacker would get a large amount of ciphertext and nothing else.</p>

<h2>Retrieval inside the enclave</h2>
<p>Embedding search happens inside the TEE as well. The provider sees neither the query nor which memories were retrieved.</p>
<p>That second part matters more than it sounds. Even with encrypted memories, a provider who can watch which records you fetch learns a lot. If you ask about a medical topic and five specific records light up, the pattern itself leaks information. So the index is loaded into the enclave and searched there, and from the outside every request looks the same.</p>

<h2>Deleting things for real</h2>
<p>Deletion is where most memory systems quietly fail. Data gets copied into backups, caches and logs, and a delete button only removes one copy.</p>
<p>Because every memory is encrypted under a key the user controls, we can offer something stronger. Each memory has its own data key, wrapped by the user's key. Deleting a memory destroys its data key. Any copy left in a backup becomes unreadable, permanently. Users do not have to trust that we found every copy.</p>

<h2>What we got wrong the first time</h2>
<p>Our first version stored one big encrypted memory file per user. It was simple, and it was a mistake. Every request had to decrypt the whole file, which was slow, and deleting one memory meant rewriting everything. We moved to per-memory encryption after a few weeks of internal use.</p>
<p>We also first asked users to sign a grant for every single request. Nobody tolerated that. The one-hour session grant was a compromise between safety and people actually using the thing.</p>

<h2>Trade-offs</h2>
<p>The trade-off is cost: retrieval inside an enclave is slower than an unprotected index. We think that is acceptable and expect the gap to shrink with newer hardware.</p>
<p>There is a usability cost too. If a user loses their wallet, their memory is gone. We could add recovery, but any recovery path is also a path for someone else to get in. For now we would rather be honest that the key is the memory, and let users back it up the way they back up a wallet.</p>`
  },
  {
    slug: 'amm-risk',
    title: 'Forecasting AMM risk with on-chain ML',
    category: 'Research',
    date: '2026-08-27',
    read: 3,
    author: 'Cerulyn Research',
    art: 'flow', seed: 31,
    excerpt: 'A small, provable volatility model that lets liquidity pools adjust fees before a move, not after.',
    body: `
<p>Automated market makers usually set fees as a fixed parameter. When volatility spikes, liquidity providers lose money to arbitrage until governance catches up.</p>
<p>This post explains why that happens, the model we are building to help, and why we insist on it being provable.</p>

<h2>Why fixed fees leak value</h2>
<p>A pool quotes prices based on its own reserves. When the market moves elsewhere, the pool is briefly wrong, and arbitrageurs trade against it until it catches up. Every one of those trades is a small loss for the people who provided the liquidity.</p>
<p>A higher fee during volatile periods makes those trades less profitable, so fewer happen. A lower fee during calm periods keeps the pool attractive for normal traders. The idea is old. The hard part is knowing, ahead of time, which kind of period you are about to enter.</p>
<p>Governance votes are far too slow for this. By the time a proposal passes, the volatile week is over.</p>

<h2>The model</h2>
<p>The approach uses a compact gradient-boosted model to forecast short-horizon volatility. Keeping it small means each forward pass can be proven with zkML in seconds, not minutes.</p>
<p>The inputs are things a pool can see or cheaply obtain: recent price changes, trade sizes, the gap between the pool price and a reference price, and how quickly that gap has been closing. The output is a single number, the expected volatility over the next short window, which maps to a fee through a simple published curve.</p>
<p>We tried larger models. They were slightly more accurate and far too expensive to prove on every update. For a fee setting, a decent forecast you can check beats an excellent one you have to trust.</p>

<h2>Why it has to be provable</h2>
<p>A model that sets fees controls money. Whoever runs it has an incentive to nudge it. If fees are set by an off-chain service, LPs have to trust that the service ran the published model on honest data and did not, for example, keep fees low for a friendly trading firm.</p>
<p>With a zkML proof attached to each update, the pool contract checks the proof before accepting the new fee. If the proof does not match the published model, the update is rejected. Nobody has to trust the operator, including us.</p>

<h2>How we are testing it</h2>
<p>We are running backtests on major pools and will publish the results together with the data and code, so anyone can reproduce them.</p>
<p>We are being careful about one thing in particular: backtests on fee models are easy to fool yourself with. A higher fee always looks good for LPs in a backtest that assumes the same trades would still happen. In reality, some traders leave. Our evaluation models that lost volume explicitly, and we will report both sides.</p>

<h2>Risks</h2>
<ul>
  <li>The model can be wrong, and a wrong forecast sets a wrong fee. The fee curve has hard upper and lower limits so a bad forecast cannot push it to extremes.</li>
  <li>Inputs can be manipulated. We use inputs that are expensive to fake, but any on-chain signal can be pushed by someone with enough money.</li>
  <li>Markets change. A model trained on past behaviour will slowly go stale and needs retraining, which means a new model hash and a governance step to approve it.</li>
</ul>`
  },
  {
    slug: 'whitepaper',
    title: 'The Cerulyn whitepaper',
    category: 'Research',
    date: '2026-07-15',
    read: 3,
    author: 'Cerulyn Research',
    art: 'grid', seed: 17,
    excerpt: 'A modular architecture for private, verifiable AI execution, from hardware attestation to on-chain settlement.',
    body: `
<p>This paper describes the Cerulyn protocol: how inference jobs are scheduled, how results are proven, and how operators are paid and penalized.</p>
<p>What follows is a plain-language walk through its main ideas, for readers who want the shape of the design before the details.</p>

<h2>The problem</h2>
<p>Using a hosted AI model requires two kinds of trust. You trust the provider not to read or keep your data, and you trust that the answer came from the model they say it did. Neither can be checked today. As models start making decisions that move money or affect people's lives, that is not good enough.</p>
<p>The paper's goal is a system where both can be checked, by anyone, without asking permission.</p>

<h2>Layers</h2>
<ul>
  <li><strong>Execution:</strong> TEE-backed nodes run models from the Model Vault.</li>
  <li><strong>Verification:</strong> TEE quotes for every job, zkML proofs where the model size allows.</li>
  <li><strong>Settlement:</strong> an EVM-compatible chain records commitments and handles payments.</li>
</ul>
<p>Keeping the layers separate was a deliberate choice. Proof systems are improving quickly, and we expect to replace parts of the verification layer several times. Doing so should not require changing how jobs run or how operators are paid.</p>

<h2>Security model</h2>
<p>We assume operators are rational but not honest. The protocol is secure as long as either the enclave hardware or the zk proof system holds, and we discuss the failure modes of each in section 5.</p>
<p>In practice, that gives two levels of assurance. For large models, where proofs are not yet practical, you rely on the hardware. For small models, you get both, and an attacker would need to break the chip and the proof system at the same time.</p>
<p>We also assume the network can see everything except what happens inside enclaves. Anything that leaves an enclave is either encrypted or a hash.</p>

<h2>Economics</h2>
<p>Operators earn fees for jobs they complete. To take jobs, they post a stake. A job returned without valid evidence costs the operator part of that stake, and the evidence needed to prove the fault is already on chain, so anyone can submit it.</p>
<p>The paper argues that this makes cheating unprofitable as long as the stake is larger than what an operator could gain from a single bad result. Choosing stake sizes is therefore a per-model decision: an operator serving a model that moves large amounts of money needs a larger bond.</p>

<h2>Open problems</h2>
<p>The paper is explicit about what it does not solve.</p>
<ul>
  <li>Proving large models remains too slow. We track the research closely and the design is ready to use better provers when they exist.</li>
  <li>Hardware trust is concentrated in a small number of chip vendors. Supporting several vendors reduces, but does not remove, this risk.</li>
  <li>Private inference makes some kinds of abuse harder to detect. The paper discusses where we think the line between privacy and safety should sit, and admits it is a judgement call.</li>
</ul>

<h2>Read and respond</h2>
<p>We would rather the paper be criticised now than after the network depends on it. If you find a flaw in the reasoning, write to us at hello@cerulyn.dev. Substantive corrections will be credited in the next revision.</p>`
  }
];


/* Generative cover art: deterministic, brand-coloured SVG for each post. */
window.coverArt = function (kind, seed) {
  let s = seed * 9301 + 49297;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const W = 400, H = 240;
  let g = '';
  if (kind === 'rings') {
    const cx = 120 + rnd() * 160, cy = 60 + rnd() * 120;
    for (let i = 1; i < 22; i++) g += `<circle cx="${cx}" cy="${cy}" r="${i * 14}" fill="none" stroke="rgba(151,222,237,${0.55 - i * 0.022})" stroke-width="1"/>`;
    g += `<circle cx="${cx}" cy="${cy}" r="10" fill="#5fd8f0"/>`;
  } else if (kind === 'flow') {
    for (let i = 0; i < 18; i++) {
      const y = 20 + i * 12, a = 10 + rnd() * 30, f = 0.01 + rnd() * 0.012, p = rnd() * 6;
      let d = `M0 ${y}`;
      for (let x = 0; x <= W; x += 10) d += ` L${x} ${(y + Math.sin(x * f + p) * a).toFixed(1)}`;
      g += `<path d="${d}" fill="none" stroke="rgba(151,222,237,${0.15 + i * 0.025})" stroke-width="1.2"/>`;
    }
  } else if (kind === 'grid') {
    const w = rnd() * 6;
    for (let x = 12; x < W; x += 16) for (let y = 12; y < H; y += 16) {
      const v = (Math.sin(x * 0.02 + w) + Math.cos(y * 0.03 - w)) * 0.25 + 0.5;
      g += `<circle cx="${x}" cy="${y}" r="${(0.6 + v * 2.4).toFixed(2)}" fill="rgba(151,222,237,${(0.2 + v * 0.7).toFixed(2)})"/>`;
    }
  } else {
    const pts = Array.from({ length: 14 }, () => [30 + rnd() * 340, 25 + rnd() * 190]);
    pts.forEach((a, i) => pts.slice(i + 1).forEach(b => {
      const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (d < 130) g += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="rgba(151,222,237,${(0.5 - d / 300).toFixed(2)})"/>`;
    }));
    pts.forEach(p => g += `<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="#5fd8f0"/>`);
  }
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="bg${seed}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0e4b5b"/><stop offset="1" stop-color="#0a3340"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#bg${seed})"/>${g}</svg>`;
};

window.fmtDate = d => new Date(d + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
