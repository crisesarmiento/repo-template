# Review comment template

Every reviewer (including a domain bot) leaves one comment on the pull
request using the skeleton below.

Bots comment with Cristian's GitHub account. On GitHub the comment shows as
`crisesarmiento` "with Cursor", so a check cannot tell reviewers apart by
author. Each reviewer signs the comment with the fixed first line
`**Review · <Bot>**` (for example `**Review · Vector**`). Replace `<Bot>`
with the reviewer's name.

A comment on any commit of the pull request is enough. A comment on the
head commit is required only when Cristian asked for a re-review.

The CI check that looks for this comment is added in a later change. It
will match the `**Review · <Bot>**` line plus a line that starts with
`Veredicto:`, not the GitHub author. Bold is accepted too: `**Veredicto:**` matches the same as `Veredicto:`. The check warns; it does not replace
Cristian's ok to merge.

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
