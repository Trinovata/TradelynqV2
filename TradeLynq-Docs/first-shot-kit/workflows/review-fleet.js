// REVIEW FLEET — independent review dimensions, each finding adversarially verified.
// Pipeline (no barrier): a dimension's findings verify while other dimensions still review.
// Findings that survive a refutation attempt are the only ones reported — kills
// plausible-but-wrong noise. Edit: TARGET, the DIMENSIONS array. Keep the verification.

export const meta = {
  name: 'review-fleet',
  description: 'Multi-dimension code/docs review with adversarial verification of findings',
  phases: [
    { title: 'Review', detail: 'independent dimension reviewers' },
    { title: 'Verify', detail: 'refutation attempt per finding' },
  ],
}

// ── Edit these ───────────────────────────────────────────────────────────────
const TARGET = 'the uncommitted diff in C:\\Users\\Gregg\\Dev\\Tradelynq\\Tradelynq (git diff)'
// Or: 'branch X vs main', 'the files in <dir>', a PR number via gh.

const DIMENSIONS = [
  { key: 'guards', prompt: 'API safety: the route sequence (rate limit → auth/role/gate → legal → zod → RLS client), taxonomy-only error codes, service-role misuse, missing idempotency on twice-reachable mutations, RLS on new tables.' },
  { key: 'correctness', prompt: 'Logic bugs: state-machine violations, race conditions, wrong money math (integer TTD, formatTTD), broken invariants, unhandled nulls on real paths.' },
  { key: 'design-system', prompt: 'UI law: literal colours vs tokens, anti-slop covenant violations, missing loading/empty/error states, motion outside M1–M16, touch targets, both-theme correctness.' },
  { key: 'lexicon', prompt: 'Copy: banned vocabulary (service provider/tradespeople/contractor/gig worker), American spellings, bare currency, emoji in UI, copy diverging from the docs/v2/details/copy-*.md decks.' },
]
// ─────────────────────────────────────────────────────────────────────────────

const FINDINGS = {
  type: 'object', required: ['findings'],
  properties: { findings: { type: 'array', items: { type: 'object',
    required: ['file', 'line', 'severity', 'claim', 'evidence'],
    properties: {
      file: { type: 'string' }, line: { type: 'number' },
      severity: { type: 'string', enum: ['BLOCKER', 'HIGH', 'MEDIUM', 'LOW'] },
      claim: { type: 'string' }, evidence: { type: 'string' },
    }, additionalProperties: false } } },
  additionalProperties: false,
}
const VERDICT = {
  type: 'object', required: ['refuted', 'reasoning'],
  properties: { refuted: { type: 'boolean' }, reasoning: { type: 'string' } },
  additionalProperties: false,
}

const results = await pipeline(
  DIMENSIONS,
  (d) => agent(
    `You are a ${d.key} reviewer for TradeLynq. Target: ${TARGET}.\n` +
    `Look ONLY for: ${d.prompt}\n` +
    `Every finding needs file, line, severity, the claim, and the evidence (the actual code you read). ` +
    `A finding you did not verify against the real file does not get reported. Read-only — fix nothing.`,
    { label: `review:${d.key}`, phase: 'Review', schema: FINDINGS, model: 'opus' }),
  (review, d) => review ? parallel(review.findings.map((f) => () =>
    agent(
      `Adversarial verifier. Try to REFUTE this ${d.key} finding about ${TARGET}:\n` +
      `${f.file}:${f.line} [${f.severity}] ${f.claim}\nEvidence offered: ${f.evidence}\n` +
      `Read the actual code. Refute if: the claim misreads the code, the case is unreachable, ` +
      `a guard elsewhere covers it, or it is stylistic preference dressed as a defect. ` +
      `Default to refuted=true when uncertain — only solid findings survive.`,
      { label: `verify:${d.key}:${f.file.split(/[\\/]/).pop()}`, phase: 'Verify', schema: VERDICT, model: 'opus' }
    ).then((v) => ({ ...f, dimension: d.key, verdict: v }))
  )) : [],
)

const confirmed = results.flat().filter(Boolean)
  .filter((f) => f.verdict && !f.verdict.refuted)
  .sort((a, b) => ['BLOCKER', 'HIGH', 'MEDIUM', 'LOW'].indexOf(a.severity)
                - ['BLOCKER', 'HIGH', 'MEDIUM', 'LOW'].indexOf(b.severity))

return {
  confirmed,
  counts: {
    blocker: confirmed.filter((f) => f.severity === 'BLOCKER').length,
    high: confirmed.filter((f) => f.severity === 'HIGH').length,
    total: confirmed.length,
  },
  verdictRule: 'BLOCKER/HIGH = FAIL until fixed (qa-gatekeeper policy); MEDIUM/LOW filed, not blocking.',
}
