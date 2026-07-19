// BUILD FLEET — tracker-driven authors in waves, then verification.
// House pattern: waves ≤5 · abort on full-wave failure · artefact-first agents ·
// disk tracker is the durable state · verify stage gates the output.
// Edit: BRIEF, TRACKER, OUT, the TASKS array, and the verify prompts. Keep the scars.

export const meta = {
  name: 'build-fleet',
  description: 'Author specced artefacts from a TASKS tracker in waves, then verify',
  phases: [
    { title: 'Author', detail: 'wave-based authors, ≤5 concurrent' },
    { title: 'Verify', detail: 'lexicon + consistency gate over produced files' },
  ],
}

// ── Edit these three ─────────────────────────────────────────────────────────
const BRIEF = 'C:\\path\\to\\AUTHORING-BRIEF.md'   // the on-disk brief agents read FIRST
const TRACKER = 'C:\\path\\to\\TASKS.md'            // the status table (flip rows after run)
const OUT = 'C:\\path\\to\\output-dir'              // where artefacts land

const TASKS = [
  // { key: 'unit-name', file: 'unit-name.md', model: 'opus'|'sonnet',
  //   sources: 'repo-relative spec paths', scope: 'exhaustive, self-contained scope text' },
]
// ─────────────────────────────────────────────────────────────────────────────

const AUTHOR_SCHEMA = {
  type: 'object',
  required: ['file', 'summary', 'flags'],
  properties: {
    file: { type: 'string' },
    summary: { type: 'string' },
    flags: { type: 'array', items: { type: 'string' } },
  },
  additionalProperties: false,
}

const makeAuthor = (t) => () =>
  agent(
    `Read the brief FIRST and follow it exactly: ${BRIEF}

YOUR FILE (the only file you may write): ${OUT}\\${t.file}
If it already exists from an interrupted run, Read it, then completely rewrite it.
WRITE YOUR FILE TO DISK BEFORE composing your structured return — the file is the
deliverable; the return is a courtesy copy that may be lost.

SOURCES: ${t.sources}
SCOPE — cover ALL of this: ${t.scope}

Where a spec and code disagree: code is truth for what EXISTS, the spec for what
gets BUILT — record the gap in your flags, never silently resolve it.
Return: file, summary, flags.`,
    { label: `build:${t.key}`, phase: 'Author', schema: AUTHOR_SCHEMA, model: t.model }
  )

phase('Author')
const results = []
let aborted = false
for (let i = 0; i < TASKS.length; i += 5) {
  const wave = TASKS.slice(i, i + 5)
  log(`Wave ${Math.floor(i / 5) + 1}: ${wave.map((t) => t.key).join(', ')}`)
  const waveResults = await parallel(wave.map(makeAuthor))
  results.push(...waveResults)
  const ok = waveResults.filter(Boolean).length
  log(`Wave ${Math.floor(i / 5) + 1}: ${ok}/${wave.length} completed`)
  if (ok === 0) { // full-wave failure = capacity exhausted; stop burning
    log('Entire wave failed — aborting remaining waves; run the tracker inline instead')
    aborted = true
    break
  }
}
const done = results.filter(Boolean)
if (done.length === 0) return { authored: 0, abortedOnCapacity: true }

phase('Verify')
const fileList = done.map((r) => r.file).join('\n')
const VERDICT = {
  type: 'object', required: ['passed', 'issues'],
  properties: { passed: { type: 'boolean' }, issues: { type: 'array', items: { type: 'string' } } },
  additionalProperties: false,
}
const verifiers = await parallel([
  () => agent(
    `Lexicon/standards verifier. Read ${BRIEF} (writing standards = your rubric), then examine:\n${fileList}\n` +
    `Check: banned vocabulary, American spellings, bare currency without TTD, placeholder text, ` +
    `emoji in UI copy, literal colours where tokens are required. FIX unambiguous violations ` +
    `directly with surgical edits; report fixes + anything needing judgement. Touch nothing outside ${OUT}.`,
    { label: 'verify:lexicon', phase: 'Verify', schema: VERDICT, model: 'sonnet' }),
  () => agent(
    `Consistency verifier. Read ${BRIEF} (canonical facts), then examine:\n${fileList}\n` +
    `Verify cross-file consistency on every canonical fact and shared name (pricing, statuses, ` +
    `error codes, event/field names). The more specialised file wins a conflict. FIX unambiguous ` +
    `mismatches; escalate genuine conflicts in your issues. Touch nothing outside ${OUT}.`,
    { label: 'verify:consistency', phase: 'Verify', schema: VERDICT, model: 'opus' }),
])

return {
  authored: done.length,
  aborted,
  files: done.map((r) => ({ file: r.file, summary: r.summary })),
  flags: done.flatMap((r) => (r.flags || []).map((f) => `${r.file}: ${f}`)),
  verification: verifiers.filter(Boolean),
  reminder: `Flip the ✅ rows in ${TRACKER} and harvest flags into the register.`,
}
