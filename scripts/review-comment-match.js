'use strict'

// Matching rules for the review-comment CI check.
// Keep this in sync with docs/review-comment.md.

const REVIEW_LINE = /^\s*\*\*Review · .+\*\*\s*$/
const VERDICT_LINE = /^\s*(?:\*\*Veredicto:\*\*|Veredicto:)/

function isReviewComment(body) {
  if (typeof body !== 'string' || body.length === 0) {
    return false
  }
  const lines = body.split(/\r?\n/)
  const hasReview = lines.some((line) => REVIEW_LINE.test(line))
  const hasVerdict = lines.some((line) => VERDICT_LINE.test(line))
  return hasReview && hasVerdict
}

function isReviewCommentAfter(comment, headCommitDate) {
  if (!comment || !isReviewComment(comment.body)) {
    return false
  }
  const created = Date.parse(comment.created_at)
  const head = Date.parse(headCommitDate)
  if (Number.isNaN(created) || Number.isNaN(head)) {
    return false
  }
  return created > head
}

module.exports = {
  REVIEW_LINE,
  VERDICT_LINE,
  isReviewComment,
  isReviewCommentAfter,
}
