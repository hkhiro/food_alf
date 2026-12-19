import { QuartzTransformerPlugin } from "../types"
import { SKIP, visit } from "unist-util-visit"
import { Root } from "mdast"

/**
 * StripPrivateCallouts — Quartz 4 transformer that removes `[!Private]` callout
 * blocks entirely from a page BEFORE ObsidianFlavoredMarkdown converts callouts
 * to HTML.
 *
 * Semantics (Hiro / alf-fin, 2026-09-08): STRIP-PRIVATE. Drop `[!Private]` callout
 * blocks wholesale; keep the rest of the page. This is NOT a public-only
 * whitelist — `[!Public]` callouts render as normal (custom) callouts.
 *
 * Conventions it depends on:
 *  - Callout directive is `[!Private]` (case-insensitive here), optionally with a
 *    title on the same line: `> [!Private] Some title`.
 *  - The callout is a markdown blockquote whose first child paragraph's first line
 *    carries the `[!Private]` directive (the standard Obsidian callout form).
 *
 * TOLERANT OF THE NEAR-MISS MARKER: `/\[!\s*private/` also matches `[! Private]` and
 * `[!  Private]`. Obsidian itself does NOT treat a spaced marker as a callout (it renders
 * the block as plain text), so a human reading the note sees something that looks private
 * while the marker silently fails to strip — on 2026-10-18 that typo published a private
 * photo. Matching it is the safe direction: it can only strip more, never less. The
 * publisher also prints PRIVATE_MARKER_NEAR_MISS for it (publish_news_alf.py), so the
 * note can be corrected rather than silently diverging from what Obsidian shows.
 *
 * Why a transformer and not a filter/emitter: Quartz filters are whole-file
 * (can't drop a block from inside a published page), and by the time a page is
 * emitted the callout is already a `<div class="callout Private">`. Running on the
 * mdast BEFORE OFM means a Private block never reaches any output layer.
 *
 * Registered BEFORE Plugin.ObsidianFlavoredMarkdown in quartz.config.ts — Quartz
 * composes markdownPlugins in config array order, so this remark plugin runs on the
 * raw mdast first.
 */
export const StripPrivateCallouts: QuartzTransformerPlugin = () => ({
  name: "StripPrivateCallouts",

  markdownPlugins() {
    return [
      () => {
        return (tree: Root, _file) => {
          // walk all blockquotes; when one is a [!Private] callout, remove it
          visit(tree, "blockquote", (node, index, parent) => {
            if (typeof index !== "number" || parent === undefined) return

            // callout = blockquote whose first child is a Paragraph with text
            const firstChild = node.children[0]
            if (!firstChild || firstChild.type !== "paragraph") return
            const firstText = firstChild.children[0]
            if (!firstText || firstText.type !== "text") return

            const firstLine = firstText.value.split("\n")[0]
            if (/^\s*\[!\s*private\s*[\]|]/i.test(firstLine)) {
              parent.children.splice(index, 1)
              // after removal, continue traversal at the same index (now the next sibling)
              return [SKIP, index] as const
            }
          })
        }
      },
    ]
  },
})