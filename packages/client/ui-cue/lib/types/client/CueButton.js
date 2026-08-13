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
import { createElement, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import styles from './CueButton.module.css';
/** Context window width before each selected node. */
const CONTEXT_WIDTH = 3;
function textOf(blocks) {
    return blocks.flatMap(block => block.type === 'text' && typeof block.text === 'string' ? [block.text] : []).join('\n');
}
/** Project raw history events into user/assistant nodes. */
function projectNodes(events) {
    const nodes = [];
    for (const entry of events) {
        const event = entry.event;
        if (event.type === 'user/message') {
            if (event.data.source?.kind !== 'user')
                continue;
            const text = textOf(event.data.content ?? []);
            if (text !== '')
                nodes.push({ seq: event.seq, role: 'user', text });
        }
        else if (event.type === 'assistant/message') {
            const text = textOf(event.data.message?.content ?? []);
            if (text !== '')
                nodes.push({ seq: event.seq, role: 'assistant', text });
        }
    }
    return nodes;
}
/** Readable title for one session summary: title → sessionId fallback. */
function titleOf(item) {
    const values = item.projections?.values;
    return values?.title ?? item.sessionId;
}
/** Fetch every history page of a session and project its nodes. */
async function loadAllNodes(api, sessionId) {
    const pages = [];
    let beforeSeq;
    let failed = false;
    for (;;) {
        const response = await api.sessions.history({
            sessionId,
            ...(beforeSeq === undefined ? {} : { beforeSeq }),
            maxMessages: 200,
        });
        if (!response.result.ok) {
            failed = true;
            break;
        }
        const page = response.result.value.events;
        pages.unshift(page);
        if (!response.result.value.hasMore || page.length === 0)
            break;
        const first = page[0];
        if (first === undefined)
            break;
        beforeSeq = first.event.seq;
    }
    return { nodes: projectNodes(pages.flat()), error: failed };
}
/** Merge selected USER nodes that are adjacent in the list into runs. */
function mergeRuns(userNodes, selected) {
    const runs = [];
    for (const node of userNodes) {
        if (!selected.has(node.seq))
            continue;
        const last = runs[runs.length - 1];
        if (last === undefined)
            runs.push([node]);
        else
            last.push(node);
    }
    return runs;
}
/** Deduped context window (user commands + agent answers) before a run's seqs. */
function buildWindow(nodes, seqs, width) {
    const indexOf = new Map(nodes.map((node, index) => [node.seq, index]));
    const windows = seqs.map(seq => {
        const index = indexOf.get(seq) ?? -1;
        return { lo: Math.max(0, index - width + 1), hi: index };
    }).sort((a, b) => a.lo - b.lo);
    const merged = [];
    for (const window of windows) {
        const last = merged[merged.length - 1];
        if (last !== undefined && window.lo <= last.hi + 1)
            last.hi = Math.max(last.hi, window.hi);
        else
            merged.push({ lo: window.lo, hi: window.hi });
    }
    const out = [];
    for (const range of merged) {
        for (let index = range.lo; index <= range.hi; index += 1) {
            const node = nodes[index];
            if (node !== undefined)
                out.push(node);
        }
    }
    return out;
}
/** Tool-row button + picker modal. */
export function CueButton({ sessionId, api, insert }) {
    const [open, setOpen] = useState(false);
    const [sessions, setSessions] = useState([]);
    const [source, setSource] = useState(null);
    const [nodes, setNodes] = useState([]);
    const [selected, setSelected] = useState(new Set());
    const [marquee, setMarquee] = useState(null);
    const [loadError, setLoadError] = useState(false);
    const nodeRefs = useRef(new Map());
    const userNodes = nodes.filter(node => node.role === 'user');
    useEffect(() => {
        if (!open)
            return;
        void api.sessions.list({}).then(response => {
            if (response.result.ok)
                setSessions(response.result.value.items.filter(item => item.sessionId !== sessionId));
        });
    }, [api, open, sessionId]);
    useEffect(() => {
        if (source === null)
            return;
        setNodes([]);
        setSelected(new Set());
        setLoadError(false);
        void loadAllNodes(api, source.sessionId).then(result => {
            setNodes(result.nodes);
            setLoadError(result.error);
        });
    }, [api, source]);
    const toggle = (seq) => {
        const next = new Set(selected);
        if (next.has(seq))
            next.delete(seq);
        else
            next.add(seq);
        setSelected(next);
    };
    const confirm = () => {
        if (source === null || selected.size === 0)
            return;
        const label = titleOf(source);
        const refs = mergeRuns(userNodes, selected).map(run => {
            const seqs = run.map(node => node.seq);
            const context = buildWindow(nodes, seqs, CONTEXT_WIDTH);
            const payload = JSON.stringify({
                sourceSessionId: source.sessionId,
                label,
                seqs,
                context: context.map(node => ({ seq: node.seq, role: node.role, text: node.text })),
            });
            const chipLabel = run.length === 1
                ? `#${run[0]?.seq ?? ''} ${run[0]?.text ?? ''}`
                : `#${run[0]?.seq ?? ''}–#${run[run.length - 1]?.seq ?? ''} · ${run.length} 个结点`;
            return {
                source: 'cue',
                ref: payload,
                label: chipLabel,
                clipboardText: `@${label} #${seqs.join(',')}`,
            };
        });
        insert(refs);
        setOpen(false);
        setSource(null);
        setSelected(new Set());
    };
    const onListMouseDown = (event) => {
        if (event.target.closest('button') !== null)
            return;
        setMarquee({ x1: event.clientX, y1: event.clientY, x2: event.clientX, y2: event.clientY });
    };
    const onListMouseMove = (event) => {
        if (marquee !== null)
            setMarquee({ ...marquee, x2: event.clientX, y2: event.clientY });
    };
    const onListMouseUp = () => {
        if (marquee === null)
            return;
        const rect = {
            l: Math.min(marquee.x1, marquee.x2), r: Math.max(marquee.x1, marquee.x2),
            t: Math.min(marquee.y1, marquee.y2), b: Math.max(marquee.y1, marquee.y2),
        };
        const hits = new Set();
        nodeRefs.current.forEach((element, seq) => {
            const bounds = element.getBoundingClientRect();
            if (bounds.left < rect.r && bounds.right > rect.l && bounds.top < rect.b && bounds.bottom > rect.t)
                hits.add(seq);
        });
        setMarquee(null);
        if (hits.size > 0)
            setSelected(new Set([...selected, ...hits]));
    };
    const modal = open ? createPortal(createElement('div', { className: styles.backdrop, onClick: () => { setOpen(false); setSource(null); } }, createElement('div', { className: styles.panel, onClick: (event) => event.stopPropagation() }, createElement('div', { className: styles.head }, createElement('button', { type: 'button', onClick: () => { if (source === null)
            setOpen(false);
        else
            setSource(null); } }, source === null ? '取消' : '← 返回'), createElement('span', { className: styles.title }, source === null ? '选择目标对话' : `选择结点 · 已选 ${selected.size}`), source === null ? null : createElement('button', { type: 'button', className: styles.primary, onClick: confirm }, 'cue 这些结点')), source === null
        ? createElement('div', { className: styles.list }, sessions.map(item => createElement('button', { key: item.sessionId, className: styles.opt, type: 'button', onClick: () => setSource(item) }, titleOf(item))))
        : createElement('div', { className: styles.body }, createElement('div', { className: styles.tools }, createElement('button', { type: 'button', onClick: () => setSelected(new Set(userNodes.map(node => node.seq))) }, '全选'), createElement('button', { type: 'button', onClick: () => setSelected(new Set()) }, '清空')), loadError
            ? createElement('div', { className: styles.error }, '历史加载失败：该会话可能是由其它版本的 harness 写入的，无法读取其结点。请选择其它会话。')
            : createElement('div', { className: styles.list, onMouseDown: onListMouseDown, onMouseMove: onListMouseMove, onMouseUp: onListMouseUp }, userNodes.map(node => createElement('button', {
                key: node.seq,
                ref: (element) => { if (element !== null)
                    nodeRefs.current.set(node.seq, element); },
                className: selected.has(node.seq) ? `${styles.node} ${styles.sel}` : styles.node,
                type: 'button',
                onClick: () => toggle(node.seq),
            }, `#${node.seq} ${node.text.slice(0, 40)}`)), marquee === null ? null : createElement('div', {
                className: styles.marquee,
                style: {
                    left: Math.min(marquee.x1, marquee.x2),
                    top: Math.min(marquee.y1, marquee.y2),
                    width: Math.abs(marquee.x2 - marquee.x1),
                    height: Math.abs(marquee.y2 - marquee.y1),
                },
            })), createElement('div', { className: styles.selectedPane }, createElement('div', { className: styles.selectedHead }, `已选 ${selected.size} 个结点`), createElement('div', { className: styles.selectedList }, userNodes.filter(node => selected.has(node.seq)).map(node => createElement('div', { className: styles.selectedRow, key: node.seq }, createElement('span', { className: styles.selectedText }, `#${node.seq} ${node.text}`), createElement('button', { type: 'button', className: styles.xbtn, onClick: () => toggle(node.seq) }, '×')))))))), document.body) : null;
    return createElement('div', { className: styles.root }, createElement('button', { className: styles.trigger, type: 'button', onClick: () => setOpen(true) }, 'cue'), modal);
}
//# sourceMappingURL=CueButton.js.map