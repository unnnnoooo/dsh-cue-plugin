# @deepseek-ai/dsh-cue

Human-facing `/cue` command for cross-session node references. The browser half
(`@deepseek-ai/dsh-client-ui-cue`) builds a JSON payload from the user's node
selection and dispatches it as a `/cue` line; this command reads the source
session's current surface, commits a log-only `cue/reference` event for the
card, and appends the deduped node context as a model-visible `user/message`.

## Command

- `/cue <json>` — `sourceSessionId`, `label`, `seqs` (ascending node seqs),
  `width` (preceding-node window per selection).

## Model Experience

### Cued node context

#### What the model sees

A `user/message` whose text is a `## Cued nodes from <label>` header followed by
one line per node in the deduped merged window, each prefixed with its role and
seq and a `▶` marker on selected nodes.

#### Token effect

Append-only; the injected message is replayed in later steps until compaction
shadows it.

#### KV Cache effect

Append-only; the injected message follows a cacheable prefix and does not
invalidate earlier reuse.

## Known Limitations and Deferred Work

- **Whole-surface read** — the command reads the complete folded surface and
  projects it in memory; a bounded node-page read would keep large sessions
  cheaper.
- **User-message injection** — the detailed context lands as an ordinary
  user-sourced message rather than a dedicated untrusted-context envelope.
