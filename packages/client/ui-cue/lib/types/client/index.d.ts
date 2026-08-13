/**
 * Browser half of the cue plugin: registers the `cue/reference` conversation
 * node and its card renderer, the composer tool-row trigger, and the '@' cue
 * reference source whose codec serializes chips to `dsh-cue:` mentions.
 */
import type { ClientContext } from '@deepseek-ai/dsh-client-runtime/client';
export declare const inject: string[];
/** Client plugin body: source, definition, card renderer, and composer trigger. */
export declare function apply(ctx: ClientContext): void;
//# sourceMappingURL=index.d.ts.map