'use strict'

// Matching rules for the review-comment CI check.
// Keep this in sync with docs/review-comment.md.

const CHECK_NAME = 'Review comment'
const RE_REVIEW_LABEL = 're-review'

// The signature line may appear anywhere in the comment body.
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

function isReviewCommentAfter(comment, cutoff) {
  if (!comment || !isReviewComment(comment.body)) {
    return false
  }
  const created = Date.parse(comment.created_at)
  const limit = Date.parse(cutoff)
  if (Number.isNaN(created) || Number.isNaN(limit)) {
    return false
  }
  return created > limit
}

// Latest time the label was applied, from issue events
// (GET /repos/{owner}/{repo}/issues/{n}/events). Returns an ISO string or null.
function latestLabelAppliedAt(events, labelName = RE_REVIEW_LABEL) {
  let latest = null
  for (const event of events || []) {
    if (!event || event.event !== 'labeled') continue
    if (!event.label || event.label.name !== labelName) continue
    const time = Date.parse(event.created_at)
    if (Number.isNaN(time)) continue
    if (latest === null || time > latest) latest = time
  }
  return latest === null ? null : new Date(latest).toISOString()
}

// The re-review cutoff is the later of: when the `re-review` label was last
// applied, and the last push to the head branch. Either may be null.
// The commit's own committer date is never used: it can be old or rewritten.
function reReviewCutoff(labelAppliedAt, lastPushAt) {
  const times = [labelAppliedAt, lastPushAt]
    .map((value) => (value ? Date.parse(value) : NaN))
    .filter((value) => !Number.isNaN(value))
  if (times.length === 0) return null
  return new Date(Math.max(...times)).toISOString()
}

// Decide the check run result. Warning-only: never "failure".
// candidates: [{ body, created_at }]
function evaluate({ candidates, reReview, cutoff }) {
  const list = candidates || []
  const formatHelp =
    'Leave a comment that follows docs/review-comment.md: a line `**Review · <Bot>**` ' +
    '(anywhere in the comment) and a line that starts with `Veredicto:` or `**Veredicto:**`. ' +
    'The check does not filter by author; bots comment with the maintainer account.'
  const warningOnly =
    'This check only warns. It never fails and does not replace the maintainer ok to merge.'

  if (reReview) {
    if (!cutoff) {
      return {
        conclusion: 'neutral',
        title: 'Re-review requested, cutoff unknown',
        summary: `The \`${RE_REVIEW_LABEL}\` label is present but neither the label time nor the last push time could be read. Leave a new review comment. ${warningOnly}`,
      }
    }
    const matched = list.find((comment) => isReviewCommentAfter(comment, cutoff))
    if (matched) {
      return {
        conclusion: 'success',
        title: 'Re-review comment found',
        summary: `Found a review comment created after ${cutoff} (the later of the \`${RE_REVIEW_LABEL}\` label and the last push).`,
      }
    }
    return {
      conclusion: 'neutral',
      title: 'Missing re-review comment',
      summary: `The pull request has the \`${RE_REVIEW_LABEL}\` label, so a matching comment must be created after ${cutoff} (the later of the label and the last push). Editing an earlier comment is not enough. ${formatHelp} ${warningOnly}`,
    }
  }

  const matched = list.find((comment) => isReviewComment(comment.body))
  if (matched) {
    return {
      conclusion: 'success',
      title: 'Review comment found',
      summary: 'Found a review comment in the expected format.',
    }
  }
  return {
    conclusion: 'neutral',
    title: 'Missing review comment',
    summary: `No reviewer comment found in the expected format. A matching comment on any commit of this pull request is enough. ${formatHelp} ${warningOnly}`,
  }
}

module.exports = {
  CHECK_NAME,
  RE_REVIEW_LABEL,
  REVIEW_LINE,
  VERDICT_LINE,
  isReviewComment,
  isReviewCommentAfter,
  latestLabelAppliedAt,
  reReviewCutoff,
  evaluate,
}
