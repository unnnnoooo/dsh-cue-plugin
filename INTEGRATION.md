# 集成进 deepseek-harness

本插件是双半边插件 + 6 处核心接线。以下步骤基于 `deepseek-harness` 源码检出（`master`，根版本 `0.1.0-rc.5`）。

## 0. 前置

```powershell
git clone https://github.com/deepseek-ai/deepseek-harness.git
cd deepseek-harness
pnpm install
```

## 1. 拷贝两个包

把本仓库的 `packages/context/cue` 与 `packages/client/ui-cue` 原样拷进 `deepseek-harness/packages/` 的对应目录（保持路径结构）。

## 2. tsconfig 聚合引用（2 处）

**`tsconfig.host.json`** —— 在 `{ "path": "./packages/context/session-reference" },` 之后加：

```json
    { "path": "./packages/context/cue" },
```

**`tsconfig.client.json`** —— 在 `{ "path": "./packages/client/ui-goal" },` 之后加：

```json
    { "path": "./packages/client/ui-cue" },
```

## 3. web-app bundle 注册（2 处）

**`packages/bundle/web-app/cordis.patch.yml`**：

在 host 段（`session-stats` 行之后）加：

```yaml
    # Cross-session node reference: the /cue command the browser picker
    # dispatches to commit a cue/reference event and inject its context.
    - id: cue
      name: '@deepseek-ai/dsh-cue'
```

在浏览器 roster 段（`ui-goal` 行之后）加：

```yaml
    # Cross-session cue: the composer tool-row trigger, node picker, and the
    # cue/reference card renderer.
    - id: ui-cue
      name: '@deepseek-ai/dsh-client-ui-cue'
```

**`packages/bundle/web-app/package.json`** —— `dependencies` 里加两项：

```json
    "@deepseek-ai/dsh-client-ui-cue": "workspace:^",
    "@deepseek-ai/dsh-cue": "workspace:^",
```

## 4. 会话事件白名单（生成器）

`cue/reference` 事件必须进入运行时事件白名单，否则持久化层会拒绝读取包含该事件的日志。运行生成器：

```powershell
pnpm run gen-persistence-catalog
```

它会扫描所有 `SessionEventMap` 声明，更新：

- `packages/core/session/src/known-event-types.ts`（加入 `'cue/reference'`）
- `docs/persistence-catalog.md`

> ⚠️ 注意：日志事件（SessionEventMap 成员）的 JSDoc **不能带 `@mode`**（它不是 cordis 总线事件，是走 `session/event` 的），需保留 `@param data - …`。生成器会校验这一点。

## 5. 转录 chip 渲染（1 处核心文件）

**`packages/client/ui-conversation/src/client/chat/MessageItem.tsx`** —— 把 `projectUserText` 函数替换为（新增 cue 标记/提及的 chip 分支）：

```tsx
function projectUserText(text: string): ReactNode {
  const parts: ReactNode[] = []
  let cursor = 0
  // Cue markers (`[cue 引用：…]`) and raw mentions both render as one chip each.
  const cueRe = /\[cue 引用：([^\]]+)\]|@\[([^\]]+)\]\(dsh-cue:([^)\s]+)\)/g
  let cueMatch: RegExpExecArray | null
  while ((cueMatch = cueRe.exec(text)) !== null) {
    const start = cueMatch.index
    const marker = cueMatch[1]
    const mentionLabel = cueMatch[2]
    const label = marker ?? `@${mentionLabel ?? 'cue'}`
    if (start > cursor) parts.push(<MessageText key={`t${cursor}`} text={text.slice(cursor, start)} />)
    parts.push(
      <span key={`c${start}`} className={css.refChip} data-ref-chip="cue">
        {label}
      </span>,
    )
    cursor = start + cueMatch[0].length
  }
  const re = /(^|\s)([/@][\w-]+)(?=\s|$)/g
  let m: RegExpExecArray | null
  while ((m = re.exec(text)) !== null) {
    const tokenStart = m.index + (m[1]?.length ?? 0)
    if (tokenStart < cursor) continue
    const label = m[2] ?? ''
    if (tokenStart > cursor) parts.push(<MessageText key={`t${cursor}`} text={text.slice(cursor, tokenStart)} />)
    parts.push(
      <span key={tokenStart} className={css.refChip} data-ref-chip={label.startsWith('@') ? 'subagent' : 'skill'}>
        {label}
      </span>,
    )
    cursor = tokenStart + label.length
  }
  if (parts.length === 0) return <MessageText text={text} />
  if (cursor < text.length) parts.push(<MessageText key={`t${cursor}`} text={text.slice(cursor)} />)
  return <>{parts}</>
}
```

## 6. 安装 + 构建 + 运行

```powershell
pnpm install
pnpm run build          # 或：pnpm run build:lib:host + pnpm run build:lib:client + pnpm run build:web
pnpm dsh web --port 3081
```

浏览器打开 http://127.0.0.1:3081 ，按 README 的「验证」一节测试。

## 备注

- 两个包的自有清单（`package.json`、`tsconfig.json`、`tsdown.config.ts`、`src/`、`invariant`）已在本仓库 `packages/` 下，无需手写。
- `pnpm-workspace.yaml` 的 `packages/*/*` glob 自动覆盖新包，无需改。
- 若以后新增会话事件类型，记得重复步骤 4 的生成器。
