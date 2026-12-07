'use strict'

const test = require('node:test')
const assert = require('node:assert/strict')
const {
  CHECK_NAME,
  isReviewComment,
  isReviewCommentAfter,
  latestLabelAppliedAt,
  reReviewCutoff,
  evaluate,
} = require('./review-comment-match.js')

const fullSkeleton = `**Review · Vector**

Veredicto: Mergeá

### Bloqueantes

- \`archivo:línea\` — regla

### Menores

-

### Preguntas de diseño

-

### Qué verifiqué

- Comando:
- Exit code:
- CI:
- Head SHA:

### Qué no pude verificar

-

### Reglas citadas

-

— Vector
`

const boldVerdict = `**Review · Lead**

**Veredicto:** No mergees

— Lead
`

test('accepts Veredicto: without bold', () => {
  assert.equal(isReviewComment(fullSkeleton), true)
})

test('accepts **Veredicto:** in bold', () => {
  assert.equal(isReviewComment(boldVerdict), true)
})

test('accepts leading whitespace on both lines', () => {
  const body = '  **Review · Tuner**\n\n  Veredicto: Pregunta para Cristian\n'
  assert.equal(isReviewComment(body), true)
})

test('accepts CRLF line endings', () => {
  const body = '**Review · Beacon**\r\n\r\n**Veredicto:** Mergeá\r\n'
  assert.equal(isReviewComment(body), true)
})

test('rejects a body with no signature', () => {
  const body = 'Veredicto: Mergeá\n\nLooks good to me.\n'
  assert.equal(isReviewComment(body), false)
})

test('rejects a signature without a verdict', () => {
  const body = '**Review · Vector**\n\nLooks good, no blockers.\n— Vector\n'
  assert.equal(isReviewComment(body), false)
})

test('rejects a verdict without a signature', () => {
  const body = 'I reviewed this.\n\n**Veredicto:** Mergeá\n'
  assert.equal(isReviewComment(body), false)
})

test('rejects an empty or non-string body', () => {
  assert.equal(isReviewComment(''), false)
  assert.equal(isReviewComment(null), false)
  assert.equal(isReviewComment(undefined), false)
  assert.equal(isReviewComment(42), false)
})

test('rejects a review line that is not the fixed bold form', () => {
  assert.equal(isReviewComment('Review · Vector\n\nVeredicto: Mergeá\n'), false)
  assert.equal(isReviewComment('**Review: Vector**\n\nVeredicto: Mergeá\n'), false)
  assert.equal(isReviewComment('**Review · **\n\nVeredicto: Mergeá\n'), false)
})

test('rejects Veredicto when it is not at the start of a line', () => {
  const body = '**Review · Vector**\n\nMy Veredicto: Mergeá is inline.\n'
  assert.equal(isReviewComment(body), false)
})

test('isReviewCommentAfter accepts a comment created after the cutoff', () => {
  const comment = {
    body: boldVerdict,
    created_at: '2026-11-29T23:50:00Z',
  }
  assert.equal(isReviewCommentAfter(comment, '2026-11-29T23:40:00Z'), true)
})

test('isReviewCommentAfter rejects a comment created before the cutoff', () => {
  const comment = {
    body: fullSkeleton,
    created_at: '2026-11-29T23:40:00Z',
  }
  assert.equal(isReviewCommentAfter(comment, '2026-11-29T23:50:00Z'), false)
})

test('isReviewCommentAfter rejects a comment created at the cutoff', () => {
  const comment = {
    body: boldVerdict,
    created_at: '2026-11-29T23:50:00Z',
  }
  assert.equal(isReviewCommentAfter(comment, '2026-11-29T23:50:00Z'), false)
})

test('isReviewCommentAfter still requires a valid review body', () => {
  const comment = {
    body: '**Review · Vector**\n\nno verdict here\n',
    created_at: '2026-11-29T23:50:00Z',
  }
  assert.equal(isReviewCommentAfter(comment, '2026-11-29T23:40:00Z'), false)
})

test('without re-review, a comment created before the last push still matches', () => {
  const body = fullSkeleton
  assert.equal(isReviewComment(body), true)
})

test('accepts the Review line anywhere in the comment, not only first', () => {
  const body = 'Some context first.\n\nVeredicto: Mergeá\n\nMore notes.\n\n**Review · Tuner**\n'
  assert.equal(isReviewComment(body), true)
})

test('latestLabelAppliedAt returns the most recent re-review labeled event', () => {
  const events = [
    { event: 'labeled', label: { name: 're-review' }, created_at: '2026-11-29T10:00:00Z' },
    { event: 'labeled', label: { name: 'type:ci' }, created_at: '2026-11-29T12:00:00Z' },
    { event: 'unlabeled', label: { name: 're-review' }, created_at: '2026-11-29T11:00:00Z' },
    { event: 'labeled', label: { name: 're-review' }, created_at: '2026-11-29T11:30:00Z' },
    { event: 'commented', created_at: '2026-11-29T13:00:00Z' },
  ]
  assert.equal(latestLabelAppliedAt(events), '2026-11-29T11:30:00.000Z')
})

test('latestLabelAppliedAt returns null when the label was never applied', () => {
  assert.equal(latestLabelAppliedAt([]), null)
  assert.equal(latestLabelAppliedAt(undefined), null)
  assert.equal(
    latestLabelAppliedAt([{ event: 'labeled', label: { name: 'other' }, created_at: '2026-11-29T10:00:00Z' }]),
    null
  )
})

test('reReviewCutoff uses the later of label time and last push', () => {
  assert.equal(
    reReviewCutoff('2026-11-29T10:00:00Z', '2026-11-29T12:00:00Z'),
    '2026-11-29T12:00:00.000Z'
  )
  assert.equal(
    reReviewCutoff('2026-11-29T14:00:00Z', '2026-11-29T12:00:00Z'),
    '2026-11-29T14:00:00.000Z'
  )
})

test('reReviewCutoff falls back to whichever time is known', () => {
  assert.equal(reReviewCutoff('2026-11-29T10:00:00Z', null), '2026-11-29T10:00:00.000Z')
  assert.equal(reReviewCutoff(null, '2026-11-29T12:00:00Z'), '2026-11-29T12:00:00.000Z')
  assert.equal(reReviewCutoff(null, null), null)
  assert.equal(reReviewCutoff('not a date', undefined), null)
})

test('evaluate: success when a matching comment exists', () => {
  const result = evaluate({
    candidates: [{ body: boldVerdict, created_at: '2026-11-29T10:00:00Z' }],
    reReview: false,
    cutoff: null,
  })
  assert.equal(result.conclusion, 'success')
})

test('evaluate: neutral, never failure, when the comment is missing', () => {
  const result = evaluate({
    candidates: [{ body: 'LGTM', created_at: '2026-11-29T10:00:00Z' }],
    reReview: false,
    cutoff: null,
  })
  assert.equal(result.conclusion, 'neutral')
  assert.match(result.summary, /docs\/review-comment\.md/)
})

test('evaluate: neutral with no candidates at all', () => {
  assert.equal(evaluate({ candidates: [], reReview: false }).conclusion, 'neutral')
  assert.equal(evaluate({}).conclusion, 'neutral')
})

test('evaluate with re-review: an old comment is not enough', () => {
  const result = evaluate({
    candidates: [{ body: boldVerdict, created_at: '2026-11-29T10:00:00Z' }],
    reReview: true,
    cutoff: '2026-11-29T11:00:00Z',
  })
  assert.equal(result.conclusion, 'neutral')
})

test('evaluate with re-review: a comment after the cutoff succeeds', () => {
  const result = evaluate({
    candidates: [
      { body: boldVerdict, created_at: '2026-11-29T10:00:00Z' },
      { body: fullSkeleton, created_at: '2026-11-29T12:00:00Z' },
    ],
    reReview: true,
    cutoff: '2026-11-29T11:00:00Z',
  })
  assert.equal(result.conclusion, 'success')
})

test('evaluate with re-review and unknown cutoff stays neutral', () => {
  const result = evaluate({
    candidates: [{ body: boldVerdict, created_at: '2026-11-29T12:00:00Z' }],
    reReview: true,
    cutoff: null,
  })
  assert.equal(result.conclusion, 'neutral')
})

test('check run name is "Review comment"', () => {
  assert.equal(CHECK_NAME, 'Review comment')
})
