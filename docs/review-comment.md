# Review comment template

Every reviewer (including a domain bot) leaves one comment on the pull
request using the skeleton below.

Bots comment with Cristian's GitHub account. On GitHub the comment shows as
`crisesarmiento` "with Cursor", so a check cannot tell reviewers apart by
author. Each reviewer signs the comment with the fixed first line
`**Review · <Bot>**` (for example `**Review · Vector**`). Replace `<Bot>`
with the reviewer's name.

A comment on any commit of the pull request is enough.

The CI check [`.github/workflows/review-comment.yml`](../.github/workflows/review-comment.yml)
looks for an issue comment or a review body with a line `**Review · <Bot>**`
and a line that starts with `Veredicto:` or `**Veredicto:**`. It does not
filter by GitHub author. If no such comment is found, the check fails and
points here. The check only warns: it does not comment, add labels, or
replace Cristian's ok to merge.

When Cristian asks for a re-review, add the `re-review` label to the pull
request. While that label is present, the check requires a matching
comment created after the head commit. Editing an earlier comment is not
enough; leave a new one.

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
