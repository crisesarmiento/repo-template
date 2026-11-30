'use strict'

const assert = require('node:assert/strict')
const { isReviewComment, isReviewCommentAfter } = require('./review-comment-match.js')

let passed = 0
let failed = 0

function test(name, fn) {
  try {
    fn()
    passed += 1
    console.log(`ok  ${name}`)
  } catch (err) {
    failed += 1
    console.error(`not ok  ${name}`)
    console.error(err)
  }
}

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

test('isReviewCommentAfter accepts a comment created after the head commit', () => {
  const comment = {
    body: boldVerdict,
    created_at: '2026-11-29T23:50:00Z',
  }
  assert.equal(isReviewCommentAfter(comment, '2026-11-29T23:40:00Z'), true)
})

test('isReviewCommentAfter rejects a comment created before the head commit', () => {
  const comment = {
    body: fullSkeleton,
    created_at: '2026-11-29T23:40:00Z',
  }
  assert.equal(isReviewCommentAfter(comment, '2026-11-29T23:50:00Z'), false)
})

test('isReviewCommentAfter rejects a comment created at the same time as the head commit', () => {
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

test('without re-review, a comment created before the head commit still matches', () => {
  const body = fullSkeleton
  assert.equal(isReviewComment(body), true)
})

console.log(`${passed} passed, ${failed} failed`)
process.exit(failed === 0 ? 0 : 1)
