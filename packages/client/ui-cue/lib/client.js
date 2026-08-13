window.__ModuleLoader__.load({
	id: "@deepseek-ai/dsh-client-ui-cue",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react = require("react");
		let react_dom = require("react-dom");
		//#region \0dsh-css:D:\DeepSeek\deepseek-harness\packages\client\ui-cue\src\client\CueButton.module.css.mjs
		const css = ".SfZvAG_root{position:relative}.SfZvAG_trigger{color:#e6edf3;cursor:pointer;background:#21262d;border:1px solid #30363d;border-radius:8px;padding:5px 12px;font-size:12.5px}.SfZvAG_trigger:hover{border-color:#4d6bfe}.SfZvAG_backdrop{z-index:1000;background:#0104098c;justify-content:center;align-items:center;display:flex;position:fixed;inset:0}.SfZvAG_panel{background:#161b22;border:1px solid #30363d;border-radius:12px;flex-direction:column;width:480px;max-width:92vw;max-height:72vh;display:flex;overflow:hidden;box-shadow:0 12px 40px #00000080}.SfZvAG_head{border-bottom:1px solid #30363d;align-items:center;gap:10px;padding:12px 14px;display:flex}.SfZvAG_head button{color:#e6edf3;cursor:pointer;background:#21262d;border:1px solid #30363d;border-radius:7px;padding:5px 11px;font-size:12px}.SfZvAG_head button:hover{border-color:#4d6bfe}.SfZvAG_head .SfZvAG_primary{color:#fff;background:#4d6bfe;border-color:#4d6bfe}.SfZvAG_head .SfZvAG_title{color:#e6edf3;flex:1;font-size:13px}.SfZvAG_body{flex-direction:column;flex:1;min-height:0;display:flex}.SfZvAG_tools{border-bottom:1px solid #30363d;gap:8px;padding:8px 14px;display:flex}.SfZvAG_tools button{color:#8b949e;cursor:pointer;background:#21262d;border:1px solid #30363d;border-radius:7px;padding:4px 10px;font-size:11.5px}.SfZvAG_tools button:hover{color:#e6edf3;border-color:#4d6bfe}.SfZvAG_list{user-select:none;border-bottom:1px solid #30363d;flex-direction:column;flex:none;gap:6px;height:300px;padding:10px 14px;display:flex;overflow-y:auto}.SfZvAG_opt,.SfZvAG_node{text-align:left;color:#e6edf3;cursor:pointer;background:#0d1117;border:1px solid #30363d;border-radius:8px;padding:9px 11px;font-size:12.5px;line-height:1.45}.SfZvAG_opt:hover,.SfZvAG_node:hover{border-color:#4d6bfe}.SfZvAG_node.SfZvAG_sel{background:#4d6bfe1f;border-color:#4d6bfe}.SfZvAG_marquee{pointer-events:none;z-index:1100;background:#3fb9501f;border:1px solid #3fb950;position:fixed}.SfZvAG_selectedPane{flex:none;padding:8px 14px 10px}.SfZvAG_selectedHead{color:#8b949e;margin-bottom:6px;font-size:12px}.SfZvAG_selectedList{flex-direction:column;gap:4px;max-height:110px;display:flex;overflow-y:auto}.SfZvAG_selectedRow{color:#e6edf3;background:#0d1117;border:1px solid #30363d;border-radius:6px;justify-content:space-between;align-items:center;gap:8px;padding:5px 8px;font-size:12px;display:flex}.SfZvAG_selectedText{text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.SfZvAG_xbtn{color:#8b949e;cursor:pointer;background:0 0;border:none;padding:0 4px;font-size:14px;line-height:1}.SfZvAG_xbtn:hover{color:#e6edf3}.SfZvAG_error{color:#f85149;border-bottom:1px solid #30363d;padding:14px;font-size:12.5px;line-height:1.6}";
		const tagId = "@deepseek-ai/dsh-client-ui-cue/CueButton.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "@deepseek-ai/dsh-client-ui-cue";
			tag.dataset.pluginCss = tagId;
			tag.textContent = css;
			document.head.appendChild(tag);
		}
		var CueButton_module_css_default = {
			"sel": "SfZvAG_sel",
			"primary": "SfZvAG_primary",
			"root": "SfZvAG_root",
			"head": "SfZvAG_head",
			"selectedList": "SfZvAG_selectedList",
			"marquee": "SfZvAG_marquee",
			"title": "SfZvAG_title",
			"tools": "SfZvAG_tools",
			"backdrop": "SfZvAG_backdrop",
			"xbtn": "SfZvAG_xbtn",
			"selectedHead": "SfZvAG_selectedHead",
			"selectedText": "SfZvAG_selectedText",
			"list": "SfZvAG_list",
			"opt": "SfZvAG_opt",
			"selectedRow": "SfZvAG_selectedRow",
			"error": "SfZvAG_error",
			"selectedPane": "SfZvAG_selectedPane",
			"body": "SfZvAG_body",
			"trigger": "SfZvAG_trigger",
			"panel": "SfZvAG_panel",
			"node": "SfZvAG_node"
		};
		//#endregion
		//#region src/client/CueButton.tsx
		/**
		* Composer tool-row trigger plus the two-level node picker. The button lives
		* in `conversation.input.left`; clicking it opens a bounded modal (portaled to
		* body) that lists sessions by title, then their USER nodes (click to toggle,
		* drag to box-select, 全选/清空 for batch), and confirms by inserting one
		* wrapped `dsh-cue:` chip per consecutive run — the context snapshot is
		* captured right here at cue time and shipped inside the chip payload, so the
		* host never re-reads the source session and the model never searches for the
		* content itself.
		*/
		/** Context window width before each selected node. */
		const CONTEXT_WIDTH = 3;
		function textOf(blocks) {
			return blocks.flatMap((block) => block.type === "text" && typeof block.text === "string" ? [block.text] : []).join("\n");
		}
		/** Project raw history events into user/assistant nodes. */
		function projectNodes(events) {
			const nodes = [];
			for (const entry of events) {
				const event = entry.event;
				if (event.type === "user/message") {
					if (event.data.source?.kind !== "user") continue;
					const text = textOf(event.data.content ?? []);
					if (text !== "") nodes.push({
						seq: event.seq,
						role: "user",
						text
					});
				} else if (event.type === "assistant/message") {
					const text = textOf(event.data.message?.content ?? []);
					if (text !== "") nodes.push({
						seq: event.seq,
						role: "assistant",
						text
					});
				}
			}
			return nodes;
		}
		/** Readable title for one session summary: title → sessionId fallback. */
		function titleOf(item) {
			return (item.projections?.values)?.title ?? item.sessionId;
		}
		/** Fetch every history page of a session and project its nodes. */
		async function loadAllNodes(api, sessionId) {
			const pages = [];
			let beforeSeq;
			let failed = false;
			for (;;) {
				const response = await api.sessions.history({
					sessionId,
					...beforeSeq === void 0 ? {} : { beforeSeq },
					maxMessages: 200
				});
				if (!response.result.ok) {
					failed = true;
					break;
				}
				const page = response.result.value.events;
				pages.unshift(page);
				if (!response.result.value.hasMore || page.length === 0) break;
				const first = page[0];
				if (first === void 0) break;
				beforeSeq = first.event.seq;
			}
			return {
				nodes: projectNodes(pages.flat()),
				error: failed
			};
		}
		/** Merge selected USER nodes that are adjacent in the list into runs. */
		function mergeRuns(userNodes, selected) {
			const runs = [];
			for (const node of userNodes) {
				if (!selected.has(node.seq)) continue;
				const last = runs[runs.length - 1];
				if (last === void 0) runs.push([node]);
				else last.push(node);
			}
			return runs;
		}
		/** Deduped context window (user commands + agent answers) before a run's seqs. */
		function buildWindow(nodes, seqs, width) {
			const indexOf = new Map(nodes.map((node, index) => [node.seq, index]));
			const windows = seqs.map((seq) => {
				const index = indexOf.get(seq) ?? -1;
				return {
					lo: Math.max(0, index - width + 1),
					hi: index
				};
			}).sort((a, b) => a.lo - b.lo);
			const merged = [];
			for (const window of windows) {
				const last = merged[merged.length - 1];
				if (last !== void 0 && window.lo <= last.hi + 1) last.hi = Math.max(last.hi, window.hi);
				else merged.push({
					lo: window.lo,
					hi: window.hi
				});
			}
			const out = [];
			for (const range of merged) for (let index = range.lo; index <= range.hi; index += 1) {
				const node = nodes[index];
				if (node !== void 0) out.push(node);
			}
			return out;
		}
		/** Tool-row button + picker modal. */
		function CueButton({ sessionId, api, insert }) {
			const [open, setOpen] = (0, react.useState)(false);
			const [sessions, setSessions] = (0, react.useState)([]);
			const [source, setSource] = (0, react.useState)(null);
			const [nodes, setNodes] = (0, react.useState)([]);
			const [selected, setSelected] = (0, react.useState)(/* @__PURE__ */ new Set());
			const [marquee, setMarquee] = (0, react.useState)(null);
			const [loadError, setLoadError] = (0, react.useState)(false);
			const nodeRefs = (0, react.useRef)(/* @__PURE__ */ new Map());
			const userNodes = nodes.filter((node) => node.role === "user");
			(0, react.useEffect)(() => {
				if (!open) return;
				api.sessions.list({}).then((response) => {
					if (response.result.ok) setSessions(response.result.value.items.filter((item) => item.sessionId !== sessionId));
				});
			}, [
				api,
				open,
				sessionId
			]);
			(0, react.useEffect)(() => {
				if (source === null) return;
				setNodes([]);
				setSelected(/* @__PURE__ */ new Set());
				setLoadError(false);
				loadAllNodes(api, source.sessionId).then((result) => {
					setNodes(result.nodes);
					setLoadError(result.error);
				});
			}, [api, source]);
			const toggle = (seq) => {
				const next = new Set(selected);
				if (next.has(seq)) next.delete(seq);
				else next.add(seq);
				setSelected(next);
			};
			const confirm = () => {
				if (source === null || selected.size === 0) return;
				const label = titleOf(source);
				insert(mergeRuns(userNodes, selected).map((run) => {
					const seqs = run.map((node) => node.seq);
					const context = buildWindow(nodes, seqs, CONTEXT_WIDTH);
					return {
						source: "cue",
						ref: JSON.stringify({
							sourceSessionId: source.sessionId,
							label,
							seqs,
							context: context.map((node) => ({
								seq: node.seq,
								role: node.role,
								text: node.text
							}))
						}),
						label: run.length === 1 ? `#${run[0]?.seq ?? ""} ${run[0]?.text ?? ""}` : `#${run[0]?.seq ?? ""}–#${run[run.length - 1]?.seq ?? ""} · ${run.length} 个结点`,
						clipboardText: `@${label} #${seqs.join(",")}`
					};
				}));
				setOpen(false);
				setSource(null);
				setSelected(/* @__PURE__ */ new Set());
			};
			const onListMouseDown = (event) => {
				if (event.target.closest("button") !== null) return;
				setMarquee({
					x1: event.clientX,
					y1: event.clientY,
					x2: event.clientX,
					y2: event.clientY
				});
			};
			const onListMouseMove = (event) => {
				if (marquee !== null) setMarquee({
					...marquee,
					x2: event.clientX,
					y2: event.clientY
				});
			};
			const onListMouseUp = () => {
				if (marquee === null) return;
				const rect = {
					l: Math.min(marquee.x1, marquee.x2),
					r: Math.max(marquee.x1, marquee.x2),
					t: Math.min(marquee.y1, marquee.y2),
					b: Math.max(marquee.y1, marquee.y2)
				};
				const hits = /* @__PURE__ */ new Set();
				nodeRefs.current.forEach((element, seq) => {
					const bounds = element.getBoundingClientRect();
					if (bounds.left < rect.r && bounds.right > rect.l && bounds.top < rect.b && bounds.bottom > rect.t) hits.add(seq);
				});
				setMarquee(null);
				if (hits.size > 0) setSelected(new Set([...selected, ...hits]));
			};
			const modal = open ? (0, react_dom.createPortal)((0, react.createElement)("div", {
				className: CueButton_module_css_default.backdrop,
				onClick: () => {
					setOpen(false);
					setSource(null);
				}
			}, (0, react.createElement)("div", {
				className: CueButton_module_css_default.panel,
				onClick: (event) => event.stopPropagation()
			}, (0, react.createElement)("div", { className: CueButton_module_css_default.head }, (0, react.createElement)("button", {
				type: "button",
				onClick: () => {
					if (source === null) setOpen(false);
					else setSource(null);
				}
			}, source === null ? "取消" : "← 返回"), (0, react.createElement)("span", { className: CueButton_module_css_default.title }, source === null ? "选择目标对话" : `选择结点 · 已选 ${selected.size}`), source === null ? null : (0, react.createElement)("button", {
				type: "button",
				className: CueButton_module_css_default.primary,
				onClick: confirm
			}, "cue 这些结点")), source === null ? (0, react.createElement)("div", { className: CueButton_module_css_default.list }, sessions.map((item) => (0, react.createElement)("button", {
				key: item.sessionId,
				className: CueButton_module_css_default.opt,
				type: "button",
				onClick: () => setSource(item)
			}, titleOf(item)))) : (0, react.createElement)("div", { className: CueButton_module_css_default.body }, (0, react.createElement)("div", { className: CueButton_module_css_default.tools }, (0, react.createElement)("button", {
				type: "button",
				onClick: () => setSelected(new Set(userNodes.map((node) => node.seq)))
			}, "全选"), (0, react.createElement)("button", {
				type: "button",
				onClick: () => setSelected(/* @__PURE__ */ new Set())
			}, "清空")), loadError ? (0, react.createElement)("div", { className: CueButton_module_css_default.error }, "历史加载失败：该会话可能是由其它版本的 harness 写入的，无法读取其结点。请选择其它会话。") : (0, react.createElement)("div", {
				className: CueButton_module_css_default.list,
				onMouseDown: onListMouseDown,
				onMouseMove: onListMouseMove,
				onMouseUp: onListMouseUp
			}, userNodes.map((node) => (0, react.createElement)("button", {
				key: node.seq,
				ref: (element) => {
					if (element !== null) nodeRefs.current.set(node.seq, element);
				},
				className: selected.has(node.seq) ? `${CueButton_module_css_default.node} ${CueButton_module_css_default.sel}` : CueButton_module_css_default.node,
				type: "button",
				onClick: () => toggle(node.seq)
			}, `#${node.seq} ${node.text.slice(0, 40)}`)), marquee === null ? null : (0, react.createElement)("div", {
				className: CueButton_module_css_default.marquee,
				style: {
					left: Math.min(marquee.x1, marquee.x2),
					top: Math.min(marquee.y1, marquee.y2),
					width: Math.abs(marquee.x2 - marquee.x1),
					height: Math.abs(marquee.y2 - marquee.y1)
				}
			})), (0, react.createElement)("div", { className: CueButton_module_css_default.selectedPane }, (0, react.createElement)("div", { className: CueButton_module_css_default.selectedHead }, `已选 ${selected.size} 个结点`), (0, react.createElement)("div", { className: CueButton_module_css_default.selectedList }, userNodes.filter((node) => selected.has(node.seq)).map((node) => (0, react.createElement)("div", {
				className: CueButton_module_css_default.selectedRow,
				key: node.seq
			}, (0, react.createElement)("span", { className: CueButton_module_css_default.selectedText }, `#${node.seq} ${node.text}`), (0, react.createElement)("button", {
				type: "button",
				className: CueButton_module_css_default.xbtn,
				onClick: () => toggle(node.seq)
			}, "×")))))))), document.body) : null;
			return (0, react.createElement)("div", { className: CueButton_module_css_default.root }, (0, react.createElement)("button", {
				className: CueButton_module_css_default.trigger,
				type: "button",
				onClick: () => setOpen(true)
			}, "cue"), modal);
		}
		//#endregion
		//#region src/client/CueReferenceNode.tsx
		/**
		* Collapsed cue-reference card. For the first pass it renders the durable
		* summary plus the selected node seq chips; the expand-to-context walk lands
		* with the picker's re-read in a follow-up.
		*/
		/** Render one `cue/reference` chat node as a compact card. */
		function CueReferenceNodeView({ node }) {
			const { label, seqs, summary } = node.data;
			return (0, react.createElement)("div", { className: "cue-ref-card" }, (0, react.createElement)("div", { className: "cue-ref-head" }, `🔗 @${label} · cue ${seqs.length} 个结点`), (0, react.createElement)("div", { className: "cue-ref-chips" }, seqs.map((seq) => (0, react.createElement)("span", {
				key: seq,
				className: "cue-ref-chip"
			}, `#${seq}`))), (0, react.createElement)("div", { className: "cue-ref-summary" }, summary));
		}
		//#endregion
		//#region src/client/cue-node.ts
		/** Match one `cue/reference` event as the single start of its own context. */
		const cueReferenceDefinition = {
			kind: "cue-reference",
			target: "chat",
			match: (event) => {
				if (event.type === "cue/reference") return {
					id: String(event.seq),
					role: "start"
				};
				return null;
			},
			start: (_context, match) => {
				return {
					data: match.event.data,
					seq: match.event.seq
				};
			},
			update: (context) => context.state,
			buildViewNode: (context) => {
				const state = context.state;
				if (state === void 0) return null;
				return {
					key: context.key,
					kind: "cue-reference",
					id: context.id,
					target: "chat",
					anchorSeq: state.seq,
					location: context.start?.location ?? context.matches[0]?.location ?? { kind: "unresolved" },
					visibility: "visible",
					data: state.data
				};
			}
		};
		//#endregion
		//#region src/client/index.ts
		const inject = [
			"connection",
			"conversationEvents",
			"slots",
			"inputTriggers",
			"sessions"
		];
		/**
		* The '@' cue source: registered for its codec (chip serialization on
		* submit). The menu itself advertises no candidates — cue is button-driven.
		*/
		const cueSource = {
			trigger: "@",
			name: "cue",
			order: 10,
			async candidates() {
				return [];
			},
			onPick() {},
			codec: {
				clipboardText(ref) {
					try {
						const parsed = JSON.parse(ref);
						return `@${parsed.label ?? "cue"} #${(parsed.seqs ?? []).join(",")}`;
					} catch {
						return ref;
					}
				},
				async serialize(ref) {
					let label = "cue";
					try {
						label = JSON.parse(ref).label ?? "cue";
					} catch {}
					return `@[${label}](dsh-cue:${encodeURIComponent(ref)})`;
				}
			}
		};
		/** Insert one chip per reference at the end of the composer draft. */
		function insertReferences(ctx, sessionId, refs) {
			const actx = ctx.get("sessions").scope(sessionId);
			if (actx === void 0) {
				console.error("[cue] insert: no session scope for", String(sessionId));
				return;
			}
			const input = ctx.get("conversation")?.input.for(actx);
			if (input === void 0) {
				console.error("[cue] insert: no input facade for", String(sessionId));
				return;
			}
			for (const reference of refs) {
				const state = input.state.getSnapshot();
				if (!input.insertReference(reference, {
					start: state.draft.length,
					end: state.draft.length,
					draftRev: state.draftRev
				})) console.error("[cue] insertReference not applied:", reference.label);
			}
		}
		/** Inject face for the trigger button: the shared api client plus chip insert. */
		function cueInject(ctx, sessionId) {
			return {
				api: ctx.get("connection").api,
				insert: (refs) => insertReferences(ctx, sessionId, refs)
			};
		}
		/** Client plugin body: source, definition, card renderer, and composer trigger. */
		function apply(ctx) {
			const inputTriggers = ctx.get("inputTriggers");
			ctx.effect(() => inputTriggers.registerSource(cueSource), "ui-cue: source");
			ctx.conversationEvents.register(cueReferenceDefinition);
			ctx.slots.inject("conversation.chat.node", () => ctx.slots.register({
				name: "conversation.chat.node",
				key: "cue-reference",
				locale: "conversation"
			}, CueReferenceNodeView));
			ctx.slots.inject("conversation.input.left", () => ctx.slots.register({
				name: "conversation.input.left",
				id: "cue",
				inject: (sessionId) => cueInject(ctx, sessionId)
			}, CueButton));
		}
		//#endregion
		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});

//# sourceMappingURL=client.js.map