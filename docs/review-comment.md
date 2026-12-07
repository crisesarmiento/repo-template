# Review comment template

Every reviewer (including a domain bot) leaves one comment on the pull
request using the skeleton below.

Bots comment with Cristian's GitHub account. On GitHub the comment shows as
`crisesarmiento` "with Cursor", so a check cannot tell reviewers apart by
author. Each reviewer signs the comment with the line `**Review · <Bot>**`
(for example `**Review · Vector**`). Replace `<Bot>` with the reviewer's
name. The skeleton puts it first by convention, but the check accepts the
line anywhere in the comment, as long as it is on its own line. The same
goes for the `Veredicto:` line.

A comment on any commit of the pull request is enough.

## The check

The workflow [`.github/workflows/review-comment.yml`](../.github/workflows/review-comment.yml)
looks for an issue comment or a review body with a line `**Review · <Bot>**`
and a line that starts with `Veredicto:` or `**Veredicto:**`. It does not
filter by GitHub author.

It publishes a check run named **Review comment** on the PR head commit:

- `success` when a matching comment exists.
- `neutral` when it is missing, with a summary that points here.

The check only warns. It never fails, and it does not comment, add labels,
or replace Cristian's ok to merge.

It runs on pull request events (including when a label is added or
removed), on new or edited comments, and on submitted reviews. GitHub runs
comment and review workflows from the default branch, so every run creates
or updates the **Review comment** check run on the PR head through the
Checks API. That is the only write permission the workflow has
(`checks: write`). To roll it back, remove that permission; the job then
logs a warning instead of publishing the check run. On pull requests from
forks the token is read-only, so the result only shows in the job log.

## Re-review

When Cristian asks for a re-review, add the `re-review` label to the pull
request. While that label is present, the check requires a matching
comment created after the cutoff, which is the later of:

- the last time the `re-review` label was applied, and
- the last push to the head branch (when the branch is in the same
  repository).

The commit's own date is not used, because it can be older than the push.
Editing an earlier comment is not enough; leave a new one.

## Skeleton

```markdown
**Review · <Bot>**

Veredicto: Mergeá / No mergees / Pregunta para Cristian

### Bloqueantes

- `archivo:línea` — <regla citada>

### Menores

-

### Preguntas de diseño

<!-- These go to Cristian. The reviewer does not resolve them. -->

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

— <Bot>
```
