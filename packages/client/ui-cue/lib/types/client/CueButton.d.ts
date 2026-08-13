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
import type { ReactElement } from 'react';
import type { PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots';
import type { IApiClient } from '@deepseek-ai/dsh-client-connection/client';
import type { ReferenceInsert } from '@deepseek-ai/dsh-client-ui-input-trigger/client';
/** Narrow inject face threaded into the button. */
export interface CueButtonInject {
    readonly api: IApiClient;
    readonly insert: (refs: readonly ReferenceInsert[]) => void;
}
/** Tool-row button + picker modal. */
export declare function CueButton({ sessionId, api, insert }: PropsRuntime<'conversation.input.left'> & CueButtonInject): ReactElement;
//# sourceMappingURL=CueButton.d.ts.map