import { createUserMessage } from "@deepseek-ai/dsh-llm";
//#region src/index.ts
const name = "dsh-cue";
const inject = [];
/** Joined text of every text block in a content array. */
function textOf(content) {
	return content.flatMap((block) => block.type === "text" ? [block.text] : []).join("\n");
}
/** Match `@[label](dsh-cue:<encoded-payload>)` mentions in one prompt string. */
const MENTION_PATTERN = /(?:@\[([^\]\n]+)\]\()?dsh-cue:([A-Za-z0-9%._~-]+)\)?/g;
/** Decode one prompt string into structured cue mentions. */
function parseMentions(text) {
	const mentions = [];
	for (const match of text.matchAll(MENTION_PATTERN)) {
		const label = match[1];
		const token = match[2];
		if (token === void 0) continue;
		try {
			const parsed = JSON.parse(decodeURIComponent(token));
			if (typeof parsed.sourceSessionId !== "string" || parsed.sourceSessionId === "") continue;
			if (!Array.isArray(parsed.seqs) || parsed.seqs.length === 0) continue;
			if (!Array.isArray(parsed.context)) continue;
			const context = parsed.context.filter((entry) => {
				if (typeof entry !== "object" || entry === null) return false;
				const candidate = entry;
				return Number.isSafeInteger(candidate.seq) && (candidate.role === "user" || candidate.role === "assistant") && typeof candidate.text === "string";
			});
			if (context.length === 0) continue;
			mentions.push({
				sourceSessionId: parsed.sourceSessionId,
				label: typeof parsed.label === "string" && parsed.label !== "" ? parsed.label : label ?? parsed.sourceSessionId,
				seqs: parsed.seqs.filter(Number.isSafeInteger),
				context
			});
		} catch {}
	}
	return mentions;
}
/**
* Rewrite machine-readable mentions into an explicit reference marker so the
* model knows a cue happened: `@[label](dsh-cue:…)` → `[cue 引用：@label #1 #2]`.
* @param text - one prompt text block.
* @returns the rewritten text.
*/
function rewriteMentions(text) {
	return text.replace(MENTION_PATTERN, (_full, label, token) => {
		let labelText = label ?? "cue";
		let seqs = [];
		try {
			const parsed = JSON.parse(decodeURIComponent(token));
			labelText = parsed.label ?? labelText;
			seqs = parsed.seqs ?? [];
		} catch {}
		return seqs.length === 0 ? `[cue 引用：@${labelText}]` : `[cue 引用：@${labelText} #${seqs.join(" #")}]`;
	});
}
/** Register the pre-step listener. */
function apply(ctx) {
	ctx.on("agent/pre-step", async ({ agent, messages, signal }, next) => {
		const decision = await next();
		if (decision.kind === "reject" || signal.aborted) return decision;
		const mentions = [];
		for (const message of messages) mentions.push(...parseMentions(textOf(message.content)));
		if (mentions.length === 0) return decision;
		const grouped = /* @__PURE__ */ new Map();
		for (const mention of mentions) {
			const entry = grouped.get(mention.sourceSessionId);
			if (entry === void 0) grouped.set(mention.sourceSessionId, {
				label: mention.label,
				seqs: [...mention.seqs],
				context: [...mention.context]
			});
			else {
				entry.seqs.push(...mention.seqs);
				entry.context.push(...mention.context);
			}
		}
		const additional = [];
		for (const [sourceId, group] of grouped) {
			if (sourceId === agent.session.id) continue;
			[...new Set(group.seqs)].sort((a, b) => a - b);
			const contextById = /* @__PURE__ */ new Map();
			for (const entry of group.context) if (!contextById.has(entry.seq)) contextById.set(entry.seq, entry);
			const context = [...contextById.values()].sort((a, b) => a.seq - b.seq);
			if (context.length === 0) continue;
			const detailed = context.map((entry) => `${entry.role === "user" ? "用户" : "agent"} #${entry.seq}: ${entry.text}`).join("\n");
			additional.push(createUserMessage({
				content: [{
					type: "text",
					text: `## Cued nodes from ${group.label}\n\n用户 cue 引用了以下结点，请把它们作为跨会话参考上下文阅读：\n\n${detailed}`
				}],
				source: {
					kind: "session-reference",
					form: "recall",
					references: [{
						label: group.label,
						retainedMessages: context.length,
						omittedMessages: 0,
						truncated: false
					}]
				}
			}));
		}
		if (additional.length === 0) return decision;
		const rewritten = decision.messages.map((message) => ({
			...message,
			content: message.content.map((block) => block.type === "text" ? {
				...block,
				text: rewriteMentions(block.text)
			} : block)
		}));
		return {
			kind: "enter",
			messages: [...additional, ...rewritten]
		};
	}, { prepend: true });
}
//#endregion
export { apply, inject, name };
