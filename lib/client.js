window.__ModuleLoader__.load({
	id: "dsh-cue-plugin",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react = require("react");
		let react_dom = require("react-dom");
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
		*
		* Standalone bundle: styles are inline (no CSS module build step).
		*/
		/** Context window width before each selected node. */
		const CONTEXT_WIDTH = 3;
		/** Inline styles for the picker (local coordinates, no design tokens). */
		const styles = {
			root: {
				position: "relative",
				display: "inline-flex"
			},
			trigger: {
				border: "1px solid rgba(127, 127, 127, .35)",
				borderRadius: 6,
				background: "transparent",
				color: "inherit",
				padding: "4px 12px",
				cursor: "pointer",
				fontSize: 13
			},
			backdrop: {
				position: "fixed",
				inset: 0,
				background: "rgba(0, 0, 0, .35)",
				display: "flex",
				alignItems: "center",
				justifyContent: "center",
				zIndex: 1e3
			},
			panel: {
				background: "#fff",
				color: "#111",
				borderRadius: 10,
				width: 520,
				maxWidth: "92vw",
				maxHeight: "72vh",
				display: "flex",
				flexDirection: "column",
				overflow: "hidden",
				boxShadow: "0 12px 40px rgba(0, 0, 0, .25)"
			},
			head: {
				display: "flex",
				alignItems: "center",
				gap: 8,
				padding: "10px 12px",
				borderBottom: "1px solid #e5e5e5"
			},
			title: {
				flex: 1,
				fontWeight: 600,
				fontSize: 14,
				textAlign: "center"
			},
			headBtn: {
				border: "1px solid rgba(127, 127, 127, .35)",
				borderRadius: 6,
				background: "transparent",
				color: "#111",
				padding: "4px 10px",
				cursor: "pointer",
				fontSize: 13
			},
			primary: {
				border: "1px solid transparent",
				borderRadius: 6,
				background: "#3b82f6",
				color: "#fff",
				padding: "4px 12px",
				cursor: "pointer",
				fontSize: 13
			},
			list: {
				flex: 1,
				overflowY: "auto",
				padding: 8,
				display: "flex",
				flexDirection: "column",
				gap: 4,
				userSelect: "none"
			},
			opt: {
				textAlign: "left",
				border: "none",
				background: "transparent",
				color: "#111",
				borderRadius: 6,
				padding: "8px 10px",
				cursor: "pointer",
				fontSize: 13
			},
			optHover: { background: "#f2f4f7" },
			body: {
				display: "flex",
				flexDirection: "column",
				minHeight: 0,
				flex: 1
			},
			tools: {
				display: "flex",
				gap: 8,
				padding: "8px 12px 0"
			},
			toolBtn: {
				border: "1px solid rgba(127, 127, 127, .35)",
				borderRadius: 6,
				background: "transparent",
				color: "#111",
				padding: "4px 10px",
				cursor: "pointer",
				fontSize: 13
			},
			error: {
				padding: 16,
				fontSize: 13,
				color: "#b91c1c"
			},
			node: {
				textAlign: "left",
				border: "none",
				background: "transparent",
				color: "#111",
				borderRadius: 6,
				padding: "6px 8px",
				cursor: "pointer",
				fontSize: 13,
				overflow: "hidden",
				textOverflow: "ellipsis",
				whiteSpace: "nowrap"
			},
			nodeSel: {
				background: "#dbeafe",
				color: "#1d4ed8"
			},
			marquee: {
				position: "fixed",
				border: "1px dashed #3b82f6",
				background: "rgba(59, 130, 246, .08)",
				pointerEvents: "none",
				zIndex: 1001
			},
			selectedPane: {
				borderTop: "1px solid #e5e5e5",
				maxHeight: 160,
				display: "flex",
				flexDirection: "column",
				minHeight: 0
			},
			selectedHead: {
				padding: "6px 12px",
				fontSize: 12,
				color: "#666"
			},
			selectedList: {
				overflowY: "auto",
				padding: "0 12px 8px",
				display: "flex",
				flexDirection: "column",
				gap: 2
			},
			selectedRow: {
				display: "flex",
				alignItems: "center",
				gap: 8,
				fontSize: 13,
				padding: "2px 0"
			},
			selectedText: {
				flex: 1,
				overflow: "hidden",
				textOverflow: "ellipsis",
				whiteSpace: "nowrap"
			},
			xbtn: {
				border: "none",
				background: "transparent",
				color: "#666",
				cursor: "pointer",
				fontSize: 14,
				padding: "0 4px"
			}
		};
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
				if (hits.size > 0) setSelected(/* @__PURE__ */ new Set([...selected, ...hits]));
			};
			const modal = open ? (0, react_dom.createPortal)((0, react.createElement)("div", {
				style: styles.backdrop,
				onClick: () => {
					setOpen(false);
					setSource(null);
				}
			}, (0, react.createElement)("div", {
				style: styles.panel,
				onClick: (event) => event.stopPropagation()
			}, (0, react.createElement)("div", { style: styles.head }, (0, react.createElement)("button", {
				type: "button",
				style: styles.headBtn,
				onClick: () => {
					if (source === null) setOpen(false);
					else setSource(null);
				}
			}, source === null ? "取消" : "← 返回"), (0, react.createElement)("span", { style: styles.title }, source === null ? "选择目标对话" : `选择结点 · 已选 ${selected.size}`), source === null ? null : (0, react.createElement)("button", {
				type: "button",
				style: styles.primary,
				onClick: confirm
			}, "cue 这些结点")), source === null ? (0, react.createElement)("div", { style: styles.list }, sessions.map((item) => (0, react.createElement)("button", {
				key: item.sessionId,
				style: styles.opt,
				type: "button",
				onClick: () => setSource(item)
			}, titleOf(item)))) : (0, react.createElement)("div", { style: styles.body }, (0, react.createElement)("div", { style: styles.tools }, (0, react.createElement)("button", {
				type: "button",
				style: styles.toolBtn,
				onClick: () => setSelected(new Set(userNodes.map((node) => node.seq)))
			}, "全选"), (0, react.createElement)("button", {
				type: "button",
				style: styles.toolBtn,
				onClick: () => setSelected(/* @__PURE__ */ new Set())
			}, "清空")), loadError ? (0, react.createElement)("div", { style: styles.error }, "历史加载失败：该会话可能是由其它版本的 harness 写入的，无法读取其结点。请选择其它会话。") : (0, react.createElement)("div", {
				style: styles.list,
				onMouseDown: onListMouseDown,
				onMouseMove: onListMouseMove,
				onMouseUp: onListMouseUp
			}, userNodes.map((node) => (0, react.createElement)("button", {
				key: node.seq,
				ref: (element) => {
					if (element !== null) nodeRefs.current.set(node.seq, element);
				},
				style: selected.has(node.seq) ? {
					...styles.node,
					...styles.nodeSel
				} : styles.node,
				type: "button",
				onClick: () => toggle(node.seq)
			}, `#${node.seq} ${node.text.slice(0, 40)}`)), marquee === null ? null : (0, react.createElement)("div", { style: {
				...styles.marquee,
				left: Math.min(marquee.x1, marquee.x2),
				top: Math.min(marquee.y1, marquee.y2),
				width: Math.abs(marquee.x2 - marquee.x1),
				height: Math.abs(marquee.y2 - marquee.y1)
			} })), (0, react.createElement)("div", { style: styles.selectedPane }, (0, react.createElement)("div", { style: styles.selectedHead }, `已选 ${selected.size} 个结点`), (0, react.createElement)("div", { style: styles.selectedList }, userNodes.filter((node) => selected.has(node.seq)).map((node) => (0, react.createElement)("div", {
				style: styles.selectedRow,
				key: node.seq
			}, (0, react.createElement)("span", { style: styles.selectedText }, `#${node.seq} ${node.text}`), (0, react.createElement)("button", {
				type: "button",
				style: styles.xbtn,
				onClick: () => toggle(node.seq)
			}, "×")))))))), document.body) : null;
			return (0, react.createElement)("div", { style: styles.root }, (0, react.createElement)("button", {
				style: styles.trigger,
				type: "button",
				onClick: () => setOpen(true)
			}, "cue"), modal);
		}
		//#endregion
		//#region src/client/index.ts
		const inject = [
			"connection",
			"slots",
			"inputTriggers",
			"sessions"
		];
		/**
		* URI-escape one mention payload for embedding into the serialized marker.
		* encodeURIComponent leaves `()` `'` `!` `*` unescaped; the host token
		* scanner stops at a literal `(`, so escape them here.
		*/
		function escapeToken(ref) {
			return encodeURIComponent(ref).replace(/[()'!*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
		}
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
				async serialize(ref, _signal) {
					let label = "cue";
					try {
						label = JSON.parse(ref).label ?? "cue";
					} catch {}
					const seqs = (() => {
						try {
							const parsed = JSON.parse(ref);
							return Array.isArray(parsed.seqs) ? parsed.seqs : [];
						} catch {
							return [];
						}
					})();
					return `[cue 引用：${seqs.length === 0 ? `@${label}` : `@${label} #${seqs.join(" #")}`}](dsh-cue:${escapeToken(ref)})`;
				}
			}
		};
		/** Insert one chip per reference at the end of the composer draft. */
		function insertReferences(ctx, sessionId, refs) {
			const sessions = ctx.get("sessions");
			if (sessions === void 0) {
				console.error("[cue] insert: no sessions service");
				return;
			}
			const actx = sessions.scope(sessionId);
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
			const handle = ctx.get("connection");
			if (handle === void 0) throw new Error("[cue] connection service unavailable");
			return {
				api: handle.api,
				insert: (refs) => insertReferences(ctx, sessionId, refs)
			};
		}
		/** Client plugin body: source and composer trigger. */
		function apply(ctx) {
			const inputTriggers = ctx.get("inputTriggers");
			ctx.effect(() => {
				if (inputTriggers === void 0) {
					console.error("[cue] inputTriggers service unavailable");
					return () => {};
				}
				return inputTriggers.registerSource(cueSource);
			}, "dsh-cue: source");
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