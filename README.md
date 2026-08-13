# dsh-cue-plugin

Cross-session node reference ("cue") for DeepSeek Harness. In conversation A,
pick user nodes from conversation B and inject their captured context into A
for the model — without the model having to search for anything itself.

Install:

```sh
dsh plugin add github:unnnnoooo/dsh-cue-plugin
```

(Local checkout works too: `dsh plugin add ./path/to/dsh-cue-plugin`.)

## Usage

1. In the composer's tool row, click the **cue** button.
2. Pick a target session by title, then select its user nodes — click to
   toggle, drag to box-select, or 全选/清空 for batch. Agent replies are shown
   collapsed and are never selectable; only user messages become nodes.
3. Confirm (**cue 这些结点**): the selection becomes chips in the composer,
   captured **at cue time** — the context snapshot is built the moment you
   confirm and shipped inside each chip. Consecutive nodes merge into one
   chip automatically.
4. Send the message. On the host, an `agent/pre-step` listener parses the
   `dsh-cue:` mentions, rewrites them to a readable marker
   (`[cue 引用：@标题 #seq…]`) so the model knows a reference happened, and
   prepends a wrapped `session-reference` recall message:

   ```text
   ## Cued nodes from <title>

   用户 cue 引用了以下结点，请把它们作为跨会话参考上下文阅读：
   ...
   ```

   The recall message rides the harness's first-class cross-session form
   (`source.kind: 'session-reference'` + `form: 'recall'`), so the transcript
   renders a persistent "Session recall" node with the source label and
   retained/omitted counts — the model and the user can both tell referenced
   context apart from the native conversation.

## Design notes

- **Capture at cue, not at send.** The browser reads the source session the
  moment the user confirms; the host never re-reads a source session and the
  model never performs the extraction.
- **Dedup.** Each selected node ships with a small context window (itself plus
  the preceding user/agent turns, width 3); windows of adjacent selections are
  merged so consecutive nodes' context is never repeated.
- **One bundle, two halves.** `lib/index.js` is the host half (pre-step hook);
  `lib/client.js` is the browser half (composer trigger, picker, chips),
  registered through the `dsh.client` manifest and
  `window.__ModuleLoader__.load`.

## Known limitations

- No custom cue card beyond the harness-native "Session recall" context row.
  Standalone bundles cannot append custom session events (the log whitelist
  is harness-core, and log-only events cannot be marked `ignorable` through
  the public append API), so the recall row is the durable presentation.
- Reading sessions written by a different harness version may fail (log
  format is not cross-version); the picker shows a friendly error instead.
- The `@cue` trigger registers a codec only; the picker itself is
  button-driven, not menu-driven.

## Building

```sh
pnpm install
pnpm build   # tsc --noEmit typecheck + tsdown → lib/index.js, lib/client.js
```

`lib/` is committed, so git installs use the prebuilt bundle directly (no
`prepare`/build step runs on the installing machine).
