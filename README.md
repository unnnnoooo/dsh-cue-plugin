# dsh-cue-plugin

给 DeepSeek Harness Web UI 添加「**cue 跨会话引用**」功能的插件：在对话 A 里点选对话 B 的若干**用户结点**，输入框生成带 × 的小胶囊（chip）；发送后，被选结点的**上下文快照**以「跨会话引用」的形式注入给模型，对话里留下 chip 和引用卡片。

## 功能要点

- **触发**：输入框工具行（输入框内侧左端）的 `cue` 按钮。
- **选择器**：弹层里选目标会话（显示标题）→ 选用户结点——点选 / 橡皮筋圈选 / 全选 / 清空，右侧「已选」小窗口逐个 × 删除；**连续的结点自动合并成一个 chip**。
- **capture-at-cue**：点「cue 这些结点」的**瞬间**，客户端用固定代码把每个所选结点的前序上下文（用户命令 + agent 完成的事，默认往前 3 个结点，重叠区间去重）**打包进 chip 的 payload**。发送时 host **直接用预捕获快照，不再读源会话**；模型永远不需要自己去读文件。
- **包裹 prompt**：host 在 `agent/pre-step` 把机器链接重写为显式标记 `[cue 引用：@标题 #序号]`，并注入 `plugin/snapshot` 包裹的上下文（开头注明「用户 cue 引用了以下结点，请作为跨会话参考上下文阅读」），模型能识别这是引用而非原生对话。
- **转录 chip**：对话记录里的引用渲染为 chip（`@标题 #序号`），不是乱码。
- **持久化卡片**：每次 cue 落一条 `cue/reference` 会话事件（log-only），渲染为 `🔗 @标题 · cue N 个结点` 卡片，可回放。

## 架构（双半边插件）

| 包 | 位置 | 角色 |
| --- | --- | --- |
| `@deepseek-ai/dsh-cue` | `packages/context/cue` | host 半边：`agent/pre-step` 钩子，解析 `dsh-cue:` 提及 → 重写标记 → 注入包裹快照 → 写 `cue/reference` 事件 |
| `@deepseek-ai/dsh-client-ui-cue` | `packages/client/ui-cue` | browser 半边：工具条按钮、选择器、chip 插入（`ReferenceInsert` + codec）、cue 卡片渲染 |

**数据流**：

```
cue 按钮 → 选会话 → 选结点 → 确认
   │ 客户端此时固化提取上下文（用户+agent 结点，去重窗口）
   ▼
输入框 chip（payload = {sourceSessionId, label, seqs, context}）
   ▼ 发送
codec 序列化 → @[标题](dsh-cue:<urlencoded-json>)
   ▼ host agent/pre-step
解析 payload → 重写为 [cue 引用：@标题 #N] → 注入包裹快照 → 写卡片事件
   ▼ 模型视角
包裹快照（plugin/snapshot）+ 标记 + 用户原话
```

## 文件结构

```
packages/context/cue/        host 插件（src 源码 + lib 构建产物）
packages/client/ui-cue/      client 插件（src 源码 + lib 构建产物，含 CSS）
INTEGRATION.md               集成进 deepseek-harness 的完整步骤
```

## 集成与构建

见 [INTEGRATION.md](./INTEGRATION.md)。简版：

1. 把 `packages/` 两个包拷进 `deepseek-harness/packages/`（保持目录结构）；
2. 按 INTEGRATION.md 完成 6 处核心接线（tsconfig 聚合引用 ×2、web-app bundle 注册 ×2、事件白名单生成 ×1、转录 chip 渲染 ×1）；
3. `pnpm install && pnpm run build`；
4. `pnpm dsh web --port 3081` 运行，按下方「验证」测试。

## 验证

1. 在 3081 新建两个会话、各发几条消息；
2. 会话 A 里点 `cue` → 选会话 B → 选若干结点 → 「cue 这些结点」；
3. 输入框出现 chip（连续结点是一个 chip，可 × 删除）；
4. 发送后：转录里是 chip + 引用卡片，模型回复基于被 cue 的内容（而不是自己去读文件）。

## 已知限制

- **会话历史读取**：选择器通过 `session.history` 分页拉全量历史。由**不同版本 harness** 写入的会话（尤其正在被写入的当前会话）可能报 `corrupt session log` / `unknown event type`，picker 会显示友好提示并跳过。
- **宽度固定**：上下文窗口目前固定往前 3 个结点（`CONTEXT_WIDTH`），尚未做成可选配置。
- **chip 视觉宽度**：composer chip 的固定最大宽度由 `ui-conversation` 的 CSS 控制，未随标题长度自适应（已计划向 kernel 提需求）。
- **待补**：单元测试、Agent Note、双语文档（进正式库前需要）。

## 来源

- 官方教程：https://deepseek-harness.github.io/deepseek-harness/develop/basic/
- 本地教程存档：`D:\DeepSeek\deepseek-harness-tutorial\`（`basic/教程合集.md`）
- 交互原型：`D:\DeepSeek\dsh-cue-demos\`（http://127.0.0.1:8321/）
